using System.Buffers.Binary;
using System.IO.Compression;
using System.Text;

namespace DocConv.Documents.HwpText;

internal readonly record struct HwpRecord(int Tag, int Level, ReadOnlyMemory<byte> Data);

/// <summary>한컴이 공개한 HWP 5.0 형식에서 글자와 쪽 설정을 읽는다.</summary>
internal sealed class Hwp5File
{
    private const int TagDocData = 0x10 + 11, TagParaText = 0x10 + 51, TagCtrlHeader = 0x10 + 55, TagPageDef = 0x10 + 57, TagMemoList = 0x10 + 77;
    private const uint HiddenComment = 0x74636D74; // 'tcmt' 숨은 설명
    private const uint PrintMethodKey = 0x0006_4006;
    private const int MaxInflated = 512 * 1024 * 1024;

    private readonly CompoundFile _file;
    private readonly bool _compressed;

    public Hwp5File(CompoundFile file)
    {
        _file = file;
        var header = file.Read("FileHeader");
        if (header is null || header.Length < 40 || !header.AsSpan(0, 17).SequenceEqual("HWP Document File"u8))
            throw new InvalidDataException("HWP 5 파일이 아닙니다.");
        var flags = BinaryPrimitives.ReadUInt32LittleEndian(header.AsSpan(36));
        _compressed = (flags & 1) != 0;
        Encrypted = (flags & 2) != 0;
        Distribution = (flags & 4) != 0;
    }

    public bool Encrypted { get; }
    public bool Distribution { get; }
    private bool Readable => !Encrypted && !Distribution;

    public string? ExtractText()
    {
        if (!Readable) return null;
        var text = new StringBuilder();
        foreach (var section in Sections()) AppendSection(text, Records(section));
        return text.ToString();
    }

    public bool HasLandscapePage() => Readable && Sections().SelectMany(Records)
        .Any(r => r.Tag == TagPageDef && r.Data.Length >= 40 && (BinaryPrimitives.ReadUInt32LittleEndian(r.Data.Span[36..]) & 1) != 0);

    /// <summary>인쇄 방식. 4부터 모아찍기, 없으면 0.</summary>
    public int PrintMethod()
    {
        if (!Readable || Inflate("DocInfo") is not { } info) return 0;
        foreach (var record in Records(info).Where(r => r.Tag == TagDocData))
            for (var at = 0; at + 8 <= record.Data.Length; at += 8)
                if (BinaryPrimitives.ReadUInt32LittleEndian(record.Data.Span[at..]) == PrintMethodKey)
                    return BinaryPrimitives.ReadInt32LittleEndian(record.Data.Span[(at + 4)..]);
        return 0;
    }

    /// <summary>문서에 넣은 스크립트. 없으면 빈 글자.</summary>
    public string Script()
    {
        if (!Readable || Inflate("Scripts/DefaultJScript") is not { } raw) return "";
        // 길이+글자 네 묶음(머리, 본문, 앞, 뒤). 길이는 글자 수.
        var script = new StringBuilder();
        for (var at = 0; at + 4 <= raw.Length;)
        {
            var chars = BinaryPrimitives.ReadUInt32LittleEndian(raw.AsSpan(at));
            at += 4;
            if (chars > (uint)(raw.Length - at) / 2) break;
            script.Append(Encoding.Unicode.GetString(raw, at, (int)chars * 2)).Append('\n');
            at += (int)chars * 2;
        }
        return script.ToString();
    }

    private IEnumerable<byte[]> Sections()
    {
        for (var i = 0; Inflate($"BodyText/Section{i}") is { } section; i++) yield return section;
    }

    private byte[]? Inflate(string name)
    {
        if (_file.Read(name) is not { } raw) return null;
        if (!_compressed) return raw;
        using var inflate = new DeflateStream(new MemoryStream(raw), CompressionMode.Decompress);
        using var result = new MemoryStream();
        var buffer = new byte[81920];
        for (int read; (read = inflate.Read(buffer)) > 0;)
        {
            if (result.Length + read > MaxInflated) throw new InvalidDataException("압축을 푼 크기가 너무 큽니다.");
            result.Write(buffer, 0, read);
        }
        return result.ToArray();
    }

    internal static IEnumerable<HwpRecord> Records(byte[] stream)
    {
        for (var at = 0; at + 4 <= stream.Length;)
        {
            var head = BinaryPrimitives.ReadUInt32LittleEndian(stream.AsSpan(at));
            at += 4;
            long size = head >> 20;
            if (size == 0xFFF)
            {
                if (at + 4 > stream.Length) yield break;
                size = BinaryPrimitives.ReadUInt32LittleEndian(stream.AsSpan(at));
                at += 4;
            }
            if (size > stream.Length - at) throw new InvalidDataException("HWP 레코드가 잘렸습니다.");
            yield return new HwpRecord((int)(head & 0x3FF), (int)(head >> 10 & 0x3FF), stream.AsMemory(at, (int)size));
            at += (int)size;
        }
    }

    /// <summary>화면과 인쇄에 나오지 않는 숨은 설명과 메모는 뺀다. 넣으면 결과와 비교할 때 빠진 글자로 보인다.</summary>
    private static void AppendSection(StringBuilder text, IEnumerable<HwpRecord> records)
    {
        var hiddenLevel = int.MaxValue;
        foreach (var record in records)
        {
            if (record.Level <= hiddenLevel) hiddenLevel = int.MaxValue;
            if (record.Tag == TagMemoList) return; // 메모는 구역의 맨 끝에 모여 있다
            if (hiddenLevel != int.MaxValue) continue;
            if (record.Tag == TagCtrlHeader && record.Data.Length >= 4 && BinaryPrimitives.ReadUInt32LittleEndian(record.Data.Span) == HiddenComment)
                hiddenLevel = record.Level;
            else if (record.Tag == TagParaText) AppendParagraph(text, record.Data.Span);
        }
    }

    internal static void AppendParagraph(StringBuilder text, ReadOnlySpan<byte> data)
    {
        for (var at = 0; at + 2 <= data.Length;)
        {
            var c = (char)BinaryPrimitives.ReadUInt16LittleEndian(data[at..]);
            switch (c)
            {
                case '\t': text.Append('\t'); at += 16; break;
                case '\n' or '\r': text.Append('\n'); at += 2; break;
                case (char)24: text.Append('-'); at += 2; break;
                case (char)30 or (char)31: text.Append(' '); at += 2; break;
                // 1~23의 나머지는 뒤에 정보가 붙은 8글자짜리 자리다(표·그림·필드·머리말 등).
                case > (char)0 and < (char)24: at += 16; break;
                case < ' ': at += 2; break;
                default: text.Append(c); at += 2; break;
            }
        }
        text.Append('\n');
    }
}
