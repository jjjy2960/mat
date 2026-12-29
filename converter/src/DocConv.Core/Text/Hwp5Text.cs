using System.Buffers.Binary;
using System.IO.Compression;
using System.Text;

namespace DocConv.Core;

/// <summary>HWP 5.x 본문 글자. 한컴이 공개한 문서 형식의 레코드 구조만 읽는다.</summary>
internal static class Hwp5Text
{
    private const int TagParaText = 67, TagCtrlHeader = 71, TagMemoList = 93;
    private const int MaxSections = 1000, MaxSectionBytes = 64 << 20, MaxTextLength = 8 << 20;

    public static SourceText? Read(string path)
    {
        using var stream = FileDetector.OpenShared(path);
        if (CompoundFile.TryOpen(stream) is not { } file || !OleDetector.IsHwp5Header(file.Read("FileHeader", 256), out var flags)) return null;
        var text = new StringBuilder();
        for (var i = 0; i < MaxSections && file.HasStream($"BodyText/Section{i}") && text.Length < MaxTextLength; i++)
        {
            var data = file.Read($"BodyText/Section{i}", MaxSectionBytes);
            if ((flags & 1) != 0)
            {
                using var deflate = new DeflateStream(new MemoryStream(data), CompressionMode.Decompress);
                data = Bounded.Read(deflate, MaxSectionBytes);
            }
            Append(text, data);
        }
        return new(text.ToString(), PageCount(file.Read("\u0005HwpSummaryInformation", 64 << 10)));
    }

    internal static void Append(StringBuilder text, ReadOnlySpan<byte> data)
    {
        var hiddenLevel = int.MaxValue;
        while (data.Length >= 4)
        {
            var header = BinaryPrimitives.ReadUInt32LittleEndian(data);
            data = data[4..];
            int tag = (int)(header & 0x3FF), level = (int)(header >> 10 & 0x3FF);
            long size = header >> 20;
            if (size == 0xFFF)
            {
                if (data.Length < 4) return;
                size = BinaryPrimitives.ReadUInt32LittleEndian(data);
                data = data[4..];
            }
            var body = data[..(int)Math.Min(size, data.Length)];
            data = data[body.Length..];

            if (level <= hiddenLevel) hiddenLevel = int.MaxValue;
            // 숨은 설명('tcmt')과 메모는 인쇄되지 않는다.
            if (tag == TagMemoList || tag == TagCtrlHeader && body.StartsWith("tmct"u8)) hiddenLevel = Math.Min(hiddenLevel, level);
            if (tag == TagParaText && hiddenLevel == int.MaxValue) AppendParagraph(text, body);
        }
    }

    private static void AppendParagraph(StringBuilder text, ReadOnlySpan<byte> body)
    {
        var guide = false;
        for (var i = 0; i + 1 < body.Length; i += 2)
        {
            var c = (char)BinaryPrimitives.ReadUInt16LittleEndian(body[i..]);
            if (c >= ' ')
            {
                if (!guide) text.Append(c);
                continue;
            }
            if (c is '\n' or '\r') text.Append('\n');
            if (c is '\0' or '\n' or '\r' or (>= (char)24 and < ' ')) continue;
            // 나머지 제어 문자는 8글자 자리를 차지하고, 3은 필드 시작·4는 필드 끝이다.
            if (c == 3 && body.Length >= i + 6 && body[(i + 2)..].StartsWith("klc%"u8)) guide = true;
            if (c == 4) guide = false;
            // 표·그림·필드 자리에서는 결과의 글자가 이어지지 않을 수 있어 줄을 끊는다.
            text.Append(c == '\t' ? ' ' : '\n');
            i += 14;
        }
        text.Append('\n');
    }

    /// <summary>요약 정보의 쪽수(속성 14). 못 읽으면 null.</summary>
    internal static int? PageCount(ReadOnlySpan<byte> s)
    {
        if (s.Length < 56 || BinaryPrimitives.ReadUInt16LittleEndian(s) != 0xFFFE) return null;
        var section = BinaryPrimitives.ReadUInt32LittleEndian(s[44..]);
        if (section > s.Length - 8) return null;
        var set = s[(int)section..];
        var count = Math.Min(BinaryPrimitives.ReadUInt32LittleEndian(set[4..]), (uint)(set.Length - 8) / 8);
        for (var i = 0; i < count; i++)
        {
            if (BinaryPrimitives.ReadUInt32LittleEndian(set[(8 + i * 8)..]) != 14) continue;
            var at = BinaryPrimitives.ReadUInt32LittleEndian(set[(12 + i * 8)..]);
            if (at > set.Length - 8 || BinaryPrimitives.ReadUInt32LittleEndian(set[(int)at..]) != 3) return null;
            var pages = BinaryPrimitives.ReadInt32LittleEndian(set[((int)at + 4)..]);
            return pages is > 0 and < 100_000 ? pages : null;
        }
        return null;
    }
}
