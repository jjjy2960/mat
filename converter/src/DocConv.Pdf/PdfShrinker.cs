using DocConv.Core;
using DocConv.Pdf.Coding;

namespace DocConv.Pdf;

/// <summary>
/// 글자와 선은 그대로 두고 PDF 안의 이미지만 다시 압축한다.
/// 확실히 아는 이미지만 바꾸고, 바꾼 뒤 모든 쪽을 그려 원본과 견준다.
/// 모습이 달라진 쪽이 있으면 그 쪽의 이미지는 빼고 한 번 더 하고, 그래도 어긋나면 원본을 그대로 복사한다.
/// </summary>
internal sealed class PdfShrinker(IImageService images, ConvertOptions options, CancellationToken ct)
{
    const double WorthIt = 0.95;
    const long MaxDecodedBytes = 1_000_000_000;

    public IReadOnlyList<Issue> Shrink(string input, string output) => OutputFile.Create(output, temporary =>
    {
        var issues = new List<Issue>();
        if (options.Color != ColorMode.Color) issues.Add(new(IssueLevel.Info, "color-kept", "PDF 줄이기에서는 색을 바꾸지 않습니다."));
        if (TryShrink(input, temporary) is { } reason)
        {
            ct.ThrowIfCancellationRequested();
            File.Copy(input, temporary, overwrite: true);
            issues.Add(reason);
        }
        if (options.StripMetadata) RemoveHiddenInfo(temporary, issues);
        var length = new FileInfo(temporary).Length;
        if (SizeLimit.Check(length, options) is { } over) issues.Add(over);
        return issues;
    });

    void RemoveHiddenInfo(string temporary, List<Issue> issues)
    {
        var cleaned = temporary + ".clean";
        try
        {
            if (!HiddenInfo.TryRemove(temporary, cleaned, issues, ct)) return;
            File.Move(cleaned, temporary, overwrite: true);
            issues.RemoveAll(i => i.Code == "no-gain"); // 이제 원본 그대로가 아니다.
        }
        finally { File.Delete(cleaned); }
    }

    /// <summary>줄였으면 null, 원본을 써야 하면 그 이유.</summary>
    Issue? TryShrink(string input, string temporary)
    {
        PdfiumDocument original;
        try { original = PdfiumDocument.Open(input); }
        catch (PdfException e) when (e.Code == "pdf-password") { return Keep(IssueLevel.Warning, "encrypted", "여는 암호가 걸린 PDF라 줄이지 않고 그대로 두었습니다."); }
        using (original)
        {
            if (original.PageCount == 0) throw PdfException.NoPages();
            if (original.HasSecurity) return Keep(IssueLevel.Warning, "restricted", "편집이 제한된 PDF라 줄이지 않고 그대로 두었습니다.");
            if (original.IsSigned) return Keep(IssueLevel.Warning, "signed", "전자서명이 있는 PDF라 줄이지 않고 그대로 두었습니다. 고치면 서명이 깨집니다.");
            try
            {
                var result = Attempt(original, input, temporary, [], out var changed);
                return changed.Count == 0 ? result : Attempt(original, input, temporary, changed, out _);
            }
            catch (Exception e) when (e is FormatException or PdfException) { return Keep(IssueLevel.Warning, "shrink-failed", "이 PDF의 구조를 안전하게 고칠 수 없어 원본을 그대로 두었습니다."); }
        }
    }

    /// <param name="skip">이미지를 건드리지 않을 쪽</param>
    /// <param name="changed">모습이 달라진 쪽. 이 쪽을 빼고 다시 해 볼 수 있다.</param>
    Issue? Attempt(PdfiumDocument original, string input, string temporary, List<int> skip, out List<int> changed)
    {
        changed = [];
        var replaced = Rewrite(input, temporary, skip);
        if (replaced < 0) return Keep(IssueLevel.Warning, "signed", "전자서명이 있는 PDF라 줄이지 않고 그대로 두었습니다. 고치면 서명이 깨집니다.");
        if (replaced == 0 || new FileInfo(temporary).Length > new FileInfo(input).Length * WorthIt)
            return skip.Count > 0 ? Mismatch() : Keep(IssueLevel.Info, "no-gain", "더 줄일 이미지가 없어 원본을 그대로 두었습니다.");
        using var result = PdfiumDocument.Open(temporary);
        if (PdfComparer.ChangedPages(original, result, ct) is not { } pages) return Mismatch();
        changed = pages;
        return pages.Count == 0 ? null : Mismatch();
    }

    static Issue Mismatch() => Keep(IssueLevel.Warning, "shrink-mismatch", "줄인 결과가 원본과 달라 보여 원본을 그대로 두었습니다.");
    static Issue Keep(IssueLevel level, string code, string message) => new(level, code, message);

    /// <summary>바꾼 이미지 수. 서명 흔적이 있으면 -1.</summary>
    int Rewrite(string input, string temporary, List<int> skip)
    {
        using var document = QpdfDocument.Open(input);
        var root = document.Root;
        if (root["/Perms"].Keys.Count > 0) return -1;
        document.PushInherited();
        var encoder = new ImageEncoder(images, Path.GetDirectoryName(temporary)!);
        var replaced = 0;
        foreach (var (id, place) in ImageUsage.Find(document, ct))
        {
            ct.ThrowIfCancellationRequested();
            if (place.Pages.Overlaps(skip)) continue;
            using var _ = document.Scope();
            if (Replace(document, document.ById(id.Number, id.Generation), place, encoder)) replaced++;
        }
        if (replaced > 0) document.Write(temporary, objectStreams: !IsArchive(document, root));
        return replaced;
    }

    /// <summary>PDF/A-1은 객체 묶음(압축 구조)을 허용하지 않으므로 원래 방식을 지킨다.</summary>
    internal static bool IsArchive(QpdfDocument document, QObj root) =>
        root["/Metadata"] is { IsStream: true } xmp && document.StreamData(xmp, true) is { } data && data.AsSpan().IndexOf("pdfaid"u8) >= 0;

    bool Replace(QpdfDocument document, QObj image, ImageUsage.Place inches, ImageEncoder encoder)
    {
        if (!IsSafe(image, out var channels) || !(inches.Width > 0 && inches.Height > 0)) return false;
        int w = (int)image["/Width"].Integer, h = (int)image["/Height"].Integer;
        var raw = document.StreamData(image, decode: false);
        if (raw == null || raw.Length < 4096) return false;
        var pixels = document.StreamData(image, decode: true);
        // 크기가 딱 맞지 않으면 적힌 채널 수를 믿을 수 없다.
        if (pixels == null || pixels.LongLength != (long)w * h * channels) return false;

        var raster = Raster.Scale(ToBgr(pixels, w, h, channels), PageSizing.ScaleTo(Math.Min(w / inches.Width, h / inches.Height), PageSizing.TargetDpi(options.Quality)));
        var encoded = encoder.Encode(raster, options with { Color = channels == 1 ? ColorMode.Gray : ColorMode.Color },
            // CalRGB 위의 팔레트는 뷰어(PDFium)가 이미지와 다른 식으로 색을 바꿔 색이 달라진다.
            palette: image["/ColorSpace"] is not { IsArray: true } space || space[0].Name != "/CalRGB");
        if (encoded.Data.Length > raw.Length * WorthIt) return false;
        Put(document, image, encoded, channels);
        return true;
    }

    static bool IsSafe(QObj image, out int channels)
    {
        channels = 0;
        if (!image.IsStream || image["/BitsPerComponent"].Integer != 8 || image["/ImageMask"].IsTrue) return false;
        long w = image["/Width"].Integer, h = image["/Height"].Integer;
        if (w is <= 0 or > int.MaxValue || h is <= 0 or > int.MaxValue) return false;
        if (image.Has("/Alternates") || image.Has("/SMaskInData") || image.Has("/OPI") || image.Has("/F")) return false;
        if (image["/Mask"].IsArray) return false; // 색으로 뚫는 투명: 압축하면 색이 달라져 구멍이 바뀐다.
        if (image["/SMask"].Has("/Matte")) return false; // 투명 마스크와 크기가 같아야 한다.
        if (!FiltersKnown(image["/Filter"]) || Parameters(image).Any(p => p.Has("/ColorTransform"))) return false;
        channels = Channels(image["/ColorSpace"]);
        return channels > 0 && w * h * channels <= MaxDecodedBytes && DecodeIsPlain(image["/Decode"], channels);
    }

    static bool FiltersKnown(QObj filter)
    {
        static bool Known(string? name) => name is "/DCTDecode" or "/DCT" or "/FlateDecode" or "/Fl" or "/LZWDecode" or "/LZW" or "/RunLengthDecode" or "/RL" or "/ASCII85Decode" or "/A85" or "/ASCIIHexDecode" or "/AHx";
        return filter.IsNull || Known(filter.Name) || filter.IsArray && filter.Items.All(f => Known(f.Name));
    }

    static IEnumerable<QObj> Parameters(QObj image) => image["/DecodeParms"] is var p && p.IsArray ? p.Items : [p];

    /// <summary>회색 1, RGB 3. 인덱스·CMYK·별색처럼 확실하지 않은 색은 0.</summary>
    static int Channels(QObj space)
    {
        if (space.Name is { } name) return name switch { "/DeviceGray" or "/G" => 1, "/DeviceRGB" or "/RGB" => 3, _ => 0 };
        if (!space.IsArray || space.Count < 1) return 0;
        return space[0].Name switch
        {
            "/ICCBased" => space[1]["/N"].Integer switch { 1 => 1, 3 => 3, _ => 0 },
            "/CalGray" => 1,
            "/CalRGB" => 3,
            "/DeviceGray" => 1,
            "/DeviceRGB" => 3,
            _ => 0,
        };
    }

    static bool DecodeIsPlain(QObj decode, int channels)
    {
        if (decode.IsNull) return true;
        if (decode.Count != channels * 2) return false;
        for (var i = 0; i < channels * 2; i++) if (decode[i].Number != i % 2) return false;
        return true;
    }

    static RasterImage ToBgr(byte[] s, int w, int h, int channels)
    {
        var o = GC.AllocateUninitializedArray<byte>(checked(w * h * 3));
        if (channels == 1) for (int i = 0, k = 0; k < o.Length; i++, k += 3) o[k] = o[k + 1] = o[k + 2] = s[i];
        else for (var i = 0; i < o.Length; i += 3) { o[i] = s[i + 2]; o[i + 1] = s[i + 1]; o[i + 2] = s[i]; }
        return new RasterImage(w, h, o);
    }

    static void Put(QpdfDocument document, QObj image, EncodedImage e, int channels)
    {
        var parameters = document.NewNull();
        if (e.Coding == Coding.Coding.G4 || e.Predictor)
        {
            parameters = document.NewDictionary();
            if (e.Coding == Coding.Coding.G4) { parameters.Set("/K", document.NewInt(-1)); parameters.Set("/Rows", document.NewInt(e.Height)); }
            else { parameters.Set("/Predictor", document.NewInt(15)); parameters.Set("/Colors", document.NewInt(e.Channels)); }
            parameters.Set("/Columns", document.NewInt(e.Width));
        }
        var filter = document.NewName(e.Coding switch { Coding.Coding.Jpeg => "/DCTDecode", Coding.Coding.G4 => "/CCITTFaxDecode", _ => "/FlateDecode" });
        document.ReplaceStream(image, e.Data, filter, parameters);
        image.Set("/Width", document.NewInt(e.Width));
        image.Set("/Height", document.NewInt(e.Height));
        image.Set("/BitsPerComponent", document.NewInt(e.Bits));
        // 새 자료의 채널 수가 원래와 다르면 ColorSpace도 맞춘다. 안 맞추면 회색 쪽이 하얗게 사라진다.
        var space = e.Channels == channels ? image["/ColorSpace"] : document.NewName(e.Channels == 1 ? "/DeviceGray" : "/DeviceRGB");
        if (e.Palette is { } palette)
            space = document.NewArray(document.NewName("/Indexed"), space, document.NewInt(palette.Length / e.Channels - 1), document.NewBytes(palette));
        image.Set("/ColorSpace", space);
        image.Remove("/Decode", "/Metadata", "/DL", "/Interpolate");
    }
}
