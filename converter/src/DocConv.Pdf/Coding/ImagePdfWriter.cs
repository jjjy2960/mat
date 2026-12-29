using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using DocConv.Core;

namespace DocConv.Pdf.Coding;

/// <summary>
/// 이미지 쪽만 있는 PDF를 처음부터 쓴다. 쪽마다 바로 파일에 내보내고, 제목·날짜·프로그램 이름 같은 메타데이터는 넣지 않는다.
/// </summary>
internal sealed class ImagePdfWriter : IDisposable
{
    /// <summary>PDF 한 쪽의 최대 길이(200인치). 넘으면 UserUnit으로 배율을 준다.</summary>
    const double MaxPoints = 14400;

    readonly Stream output;
    readonly List<long> offsets = [0, 0, 0]; // 1번 목록, 2번 쪽 나무는 마지막에 쓴다
    readonly List<int> pages = [];
    long position;
    bool usesUserUnit;

    public ImagePdfWriter(Stream output)
    {
        this.output = output;
        Put("%PDF-1.5\n%");
        Put([0xE2, 0xE3, 0xCF, 0xD3, (byte)'\n']);
    }

    public int PageCount => pages.Count;

    /// <param name="orientation">EXIF 방향. 화소를 건드리지 않고 놓는 방향만 바꾼다.</param>
    /// <param name="icc">sRGB가 아닌 색 프로필. 없으면 null</param>
    public void AddPage(EncodedImage image, SizeMm size, int orientation = 1, byte[]? icc = null, bool invertedCmyk = false)
    {
        double w = size.Width * 72 / 25.4, h = size.Height * 72 / 25.4;
        if (!(w > 0 && h > 0) || double.IsInfinity(w) || double.IsInfinity(h)) throw new ArgumentOutOfRangeException(nameof(size));
        var unit = Math.Max(1, Math.Ceiling(Math.Max(w, h) / MaxPoints));
        w /= unit; h /= unit;
        usesUserUnit |= unit > 1;

        var color = ColorSpace(image, icc);
        var xobject = Begin();
        Put($"<</Type/XObject/Subtype/Image/Width {image.Width}/Height {image.Height}/BitsPerComponent {image.Bits}/ColorSpace {color}{Filter(image)}{(invertedCmyk ? "/Decode[1 0 1 0 1 0 1 0]" : "")}/Length {image.Data.Length}>>stream\n");
        Put(image.Data);
        Put("\nendstream\nendobj\n");

        var content = $"q {Matrix(orientation, w, h)} cm /I Do Q";
        var contents = Begin();
        Put($"<</Length {content.Length}>>stream\n{content}\nendstream\nendobj\n");
        pages.Add(Begin());
        Put($"<</Type/Page/Parent 2 0 R/MediaBox[0 0 {N(w)} {N(h)}]{(unit > 1 ? $"/UserUnit {N(unit)}" : "")}/Resources<</XObject<</I {xobject} 0 R>>>>/Contents {contents} 0 R>>\nendobj\n");
    }

    string ColorSpace(EncodedImage image, byte[]? icc)
    {
        var device = image.Channels switch { 1 => "/DeviceGray", 4 => "/DeviceCMYK", _ => "/DeviceRGB" };
        if (icc != null)
        {
            var profile = Begin();
            Put($"<</N {image.Channels}/Alternate{device}/Length {icc.Length}>>stream\n");
            Put(icc);
            Put("\nendstream\nendobj\n");
            device = $"[/ICCBased {profile} 0 R]";
        }
        return image.Palette is { } palette ? $"[/Indexed{(icc == null ? "" : " ")}{device} {palette.Length / image.Channels - 1}<{Convert.ToHexString(palette)}>]" : device;
    }

    static string Filter(EncodedImage image) => image.Coding switch
    {
        Coding.Jpeg => "/Filter/DCTDecode",
        Coding.G4 => $"/Filter/CCITTFaxDecode/DecodeParms<</K -1/Columns {image.Width}/Rows {image.Height}>>",
        _ when image.Predictor => $"/Filter/FlateDecode/DecodeParms<</Predictor 15/Colors {image.Channels}/Columns {image.Width}>>",
        _ => "/Filter/FlateDecode",
    };

    /// <summary>1×1 이미지를 쪽에 놓는 행렬. EXIF 방향대로 돌리거나 뒤집는다.</summary>
    static string Matrix(int orientation, double w, double h)
    {
        double[] m = orientation switch
        {
            2 => [-w, 0, 0, h, w, 0],
            3 => [-w, 0, 0, -h, w, h],
            4 => [w, 0, 0, -h, 0, h],
            5 => [0, -h, -w, 0, w, h],
            6 => [0, -h, w, 0, 0, h],
            7 => [0, h, w, 0, 0, 0],
            8 => [0, h, -w, 0, w, 0],
            _ => [w, 0, 0, h, 0, 0],
        };
        return string.Join(' ', m.Select(N));
    }

    public void Finish()
    {
        if (pages.Count == 0) throw PdfException.NoPages();
        offsets[2] = position;
        Put($"2 0 obj\n<</Type/Pages/Count {pages.Count}/Kids[{string.Join(' ', pages.Select(p => $"{p} 0 R"))}]>>\nendobj\n");
        offsets[1] = position;
        Put($"1 0 obj\n<</Type/Catalog/Pages 2 0 R{(usesUserUnit ? "/Version/1.6" : "")}>>\nendobj\n");
        var start = position;
        Put($"xref\n0 {offsets.Count}\n0000000000 65535 f \n");
        foreach (var offset in offsets.Skip(1)) Put($"{offset:D10} 00000 n \n");
        var id = Convert.ToHexString(RandomNumberGenerator.GetBytes(16));
        Put($"trailer\n<</Size {offsets.Count}/Root 1 0 R/ID[<{id}><{id}>]>>\nstartxref\n{start}\n%%EOF\n");
        output.Flush();
    }

    int Begin()
    {
        offsets.Add(position);
        Put($"{offsets.Count - 1} 0 obj\n");
        return offsets.Count - 1;
    }

    static string N(double v) => Math.Round(v, 4).ToString("0.####", CultureInfo.InvariantCulture);
    void Put(string s) => Put(Encoding.ASCII.GetBytes(s));
    void Put(ReadOnlySpan<byte> bytes) { output.Write(bytes); position += bytes.Length; }

    public void Dispose() => output.Dispose();
}
