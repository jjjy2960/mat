using System.Buffers.Binary;
using System.IO.Compression;
using System.Text;

namespace DocConv.Documents.Tests.Support;

/// <summary>공개 형식 설명만 보고 만든 가장 작은 HWP 5·OLE 파일. 시험 견본을 저장소에 두지 않기 위한 것.</summary>
internal static class Hwp5Writer
{
    public static byte[] Record(int tag, int level, byte[] data)
    {
        var big = data.Length >= 0xFFF;
        var head = new byte[big ? 8 : 4];
        BinaryPrimitives.WriteUInt32LittleEndian(head, (uint)(tag | level << 10) | (big ? 0xFFFu : (uint)data.Length) << 20);
        if (big) BinaryPrimitives.WriteUInt32LittleEndian(head.AsSpan(4), (uint)data.Length);
        return [.. head, .. data];
    }

    public static byte[] ParaText(string text, int level = 1) => Record(67, level, Encoding.Unicode.GetBytes(text));
    /// <summary>표·그림처럼 8글자 자리를 차지하는 제어 문자</summary>
    public static string Control(int code) => (char)code + new string('쓰', 6) + (char)code;

    public static byte[] Hwp(uint flags, byte[] docInfo, byte[][] sections, string? script = null)
    {
        var header = new byte[256];
        "HWP Document File"u8.CopyTo(header);
        BinaryPrimitives.WriteUInt32LittleEndian(header.AsSpan(32), 0x05000300);
        BinaryPrimitives.WriteUInt32LittleEndian(header.AsSpan(36), flags);
        var compress = (flags & 1) != 0;
        List<(string, byte[])> streams = [("FileHeader", header), ("DocInfo", Pack(docInfo, compress))];
        for (var i = 0; i < sections.Length; i++) streams.Add(($"BodyText/Section{i}", Pack(sections[i], compress)));
        if (script is not null) streams.Add(("Scripts/DefaultJScript", Pack([.. BitConverter.GetBytes(script.Length), .. Encoding.Unicode.GetBytes(script)], compress)));
        return Ole(streams);
    }

    private static byte[] Pack(byte[] data, bool compress)
    {
        if (!compress) return data;
        using var result = new MemoryStream();
        using (var deflate = new DeflateStream(result, CompressionLevel.Optimal, leaveOpen: true)) deflate.Write(data);
        return result.ToArray();
    }

    /// <summary>4096바이트보다 작은 것은 작은 스트림, 큰 것은 보통 섹터에 둔다.</summary>
    public static byte[] Ole(IReadOnlyList<(string Name, byte[] Data)> streams)
    {
        const int sector = 512;
        const uint end = 0xFFFFFFFE, free = 0xFFFFFFFF;
        var body = new MemoryStream();
        List<uint> fat = [], miniFat = [];
        var mini = new MemoryStream();

        uint Store(byte[] data)
        {
            if (data.Length == 0) return end;
            var first = (uint)fat.Count;
            var count = (data.Length + sector - 1) / sector;
            for (var i = 0; i < count; i++) fat.Add(i == count - 1 ? end : (uint)fat.Count + 1);
            body.Write(data);
            body.Write(new byte[count * sector - data.Length]);
            return first;
        }
        uint StoreMini(byte[] data)
        {
            if (data.Length == 0) return end;
            var first = (uint)miniFat.Count;
            var count = (data.Length + 63) / 64;
            for (var i = 0; i < count; i++) miniFat.Add(i == count - 1 ? end : (uint)miniFat.Count + 1);
            mini.Write(data);
            mini.Write(new byte[count * 64 - data.Length]);
            return first;
        }

        // 목록: 0은 뿌리, 폴더와 스트림을 오른쪽 형제로만 잇는다.
        List<(string Name, byte Type, uint Right, uint Child, uint Start, long Size)> entries = [("Root Entry", 5, free, free, end, 0)];
        var last = new Dictionary<string, int>();
        void Link(string parent, int index)
        {
            var parentIndex = parent == "" ? 0 : entries.FindIndex(e => e.Type == 1 && e.Name == parent);
            if (last.TryGetValue(parent, out var previous)) entries[previous] = entries[previous] with { Right = (uint)index };
            else entries[parentIndex] = entries[parentIndex] with { Child = (uint)index };
            last[parent] = index;
        }
        foreach (var (name, data) in streams)
        {
            var parts = name.Split('/');
            if (parts.Length == 2 && !entries.Any(e => e.Type == 1 && e.Name == parts[0]))
            {
                entries.Add((parts[0], 1, free, free, 0, 0));
                Link("", entries.Count - 1);
            }
            entries.Add((parts[^1], 2, free, free, data.Length < 4096 ? StoreMini(data) : Store(data), data.Length));
            Link(parts.Length == 2 ? parts[0] : "", entries.Count - 1);
        }
        var miniStart = Store(mini.ToArray());
        entries[0] = entries[0] with { Start = miniStart, Size = mini.Length };
        var miniFatStart = Store([.. miniFat.SelectMany(BitConverter.GetBytes)]);

        var directory = new MemoryStream();
        foreach (var e in entries)
        {
            var raw = new byte[128];
            var name = Encoding.Unicode.GetBytes(e.Name);
            name.CopyTo(raw, 0);
            BinaryPrimitives.WriteUInt16LittleEndian(raw.AsSpan(64), (ushort)(name.Length + 2));
            raw[66] = e.Type;
            raw[67] = 1;
            BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(68), free);
            BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(72), e.Right);
            BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(76), e.Child);
            BinaryPrimitives.WriteUInt32LittleEndian(raw.AsSpan(116), e.Start);
            BinaryPrimitives.WriteInt64LittleEndian(raw.AsSpan(120), e.Size);
            directory.Write(raw);
        }
        var directoryStart = Store(directory.ToArray());

        var fatSectors = 1;
        while (fatSectors * (sector / 4) < fat.Count + fatSectors) fatSectors++;
        var fatStart = fat.Count;
        for (var i = 0; i < fatSectors; i++) fat.Add(0xFFFFFFFD);
        while (fat.Count % (sector / 4) != 0) fat.Add(free);
        body.Write(fat.SelectMany(BitConverter.GetBytes).ToArray());

        var head = new byte[sector];
        ((byte[])[0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]).CopyTo(head, 0);
        void Put16(int at, int v) => BinaryPrimitives.WriteUInt16LittleEndian(head.AsSpan(at), (ushort)v);
        void Put32(int at, uint v) => BinaryPrimitives.WriteUInt32LittleEndian(head.AsSpan(at), v);
        Put16(24, 0x3E); Put16(26, 3); Put16(28, 0xFFFE); Put16(30, 9); Put16(32, 6);
        Put32(44, (uint)fatSectors); Put32(48, directoryStart); Put32(56, 4096); Put32(60, miniFatStart);
        Put32(64, miniFatStart == end ? 0u : (uint)((miniFat.Count * 4 + sector - 1) / sector)); Put32(68, end);
        for (var i = 0; i < 109; i++) Put32(76 + i * 4, i < fatSectors ? (uint)(fatStart + i) : free);
        return [.. head, .. body.ToArray()];
    }
}
