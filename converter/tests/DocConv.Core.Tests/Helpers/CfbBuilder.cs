using System.Buffers.Binary;
using System.Text;

namespace DocConv.Core.Tests;

/// <summary>시험용 OLE 복합 파일을 만든다(512바이트 섹터, 폴더 한 단계).</summary>
internal static class CfbBuilder
{
    private const uint End = 0xFFFFFFFE, Free = 0xFFFFFFFF, FatSector = 0xFFFFFFFD;

    private sealed class Node(string name, byte type)
    {
        public string Name = name;
        public byte Type = type;
        public uint Left = Free, Right = Free, Child = Free, Start;
        public long Size;
    }

    public static byte[] Build(params (string Path, byte[] Data)[] streams)
    {
        var nodes = new List<Node> { new("Root Entry", 5) };
        var fat = new List<uint>();
        var body = new MemoryStream();
        var mini = new MemoryStream();
        var miniFat = new List<uint>();

        uint AddChain(byte[] data)
        {
            if (data.Length == 0) return End;
            var first = (uint)fat.Count;
            var sectors = (data.Length + 511) / 512;
            for (var i = 0; i < sectors; i++) fat.Add(i == sectors - 1 ? End : (uint)fat.Count + 1);
            body.Write(data);
            body.Write(new byte[sectors * 512 - data.Length]);
            return first;
        }

        // 형제는 오른쪽 가지로 한 줄로 잇는다.
        void Attach(int parent, int id)
        {
            if (nodes[parent].Child == Free) { nodes[parent].Child = (uint)id; return; }
            var at = nodes[parent].Child;
            while (nodes[(int)at].Right != Free) at = nodes[(int)at].Right;
            nodes[(int)at].Right = (uint)id;
        }

        foreach (var (path, data) in streams)
        {
            var parts = path.Split('/');
            var parent = 0;
            if (parts.Length == 2)
            {
                parent = nodes.FindIndex(n => n.Type == 1 && n.Name == parts[0]);
                if (parent < 0) { nodes.Add(new(parts[0], 1)); parent = nodes.Count - 1; Attach(0, parent); }
            }
            var node = new Node(parts[^1], 2) { Size = data.Length };
            nodes.Add(node);
            Attach(parent, nodes.Count - 1);
            if (data.Length >= 4096) { node.Start = AddChain(data); continue; }
            node.Start = data.Length == 0 ? End : (uint)miniFat.Count;
            var count = (data.Length + 63) / 64;
            for (var i = 0; i < count; i++) miniFat.Add(i == count - 1 ? End : (uint)miniFat.Count + 1);
            mini.Write(data);
            mini.Write(new byte[count * 64 - data.Length]);
        }

        nodes[0].Start = AddChain(mini.ToArray());
        nodes[0].Size = mini.Length;
        var miniFatStart = AddChain(Bytes(miniFat, 128));
        var directory = new byte[(nodes.Count + 3) / 4 * 512];
        for (var i = 0; i < nodes.Count; i++) WriteNode(directory.AsSpan(i * 128, 128), nodes[i]);
        var directoryStart = AddChain(directory);

        var fatSectors = 1;
        while (fatSectors * 128 < fat.Count + fatSectors) fatSectors++;
        var fatStart = (uint)fat.Count;
        for (var i = 0; i < fatSectors; i++) fat.Add(FatSector);
        body.Write(Bytes(fat, 128));

        var h = new byte[512];
        ((byte[])[0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]).CopyTo(h, 0);
        void U16(int at, ushort v) => BinaryPrimitives.WriteUInt16LittleEndian(h.AsSpan(at), v);
        void U32(int at, uint v) => BinaryPrimitives.WriteUInt32LittleEndian(h.AsSpan(at), v);
        U16(24, 0x3E); U16(26, 3); U16(28, 0xFFFE); U16(30, 9); U16(32, 6);
        U32(44, (uint)fatSectors); U32(48, directoryStart); U32(56, 4096);
        U32(60, miniFatStart); U32(64, (uint)((miniFat.Count + 127) / 128)); U32(68, End); U32(72, 0);
        for (var i = 0; i < 109; i++) U32(76 + i * 4, i < fatSectors ? fatStart + (uint)i : Free);
        return [.. h, .. body.ToArray()];
    }

    private static byte[] Bytes(List<uint> values, int multiple)
    {
        var count = Math.Max(multiple, (values.Count + multiple - 1) / multiple * multiple);
        var bytes = new byte[count * 4];
        for (var i = 0; i < count; i++) BinaryPrimitives.WriteUInt32LittleEndian(bytes.AsSpan(i * 4), i < values.Count ? values[i] : Free);
        return bytes;
    }

    private static void WriteNode(Span<byte> at, Node n)
    {
        var name = Encoding.Unicode.GetBytes(n.Name);
        name.CopyTo(at);
        BinaryPrimitives.WriteUInt16LittleEndian(at[64..], (ushort)(name.Length + 2));
        at[66] = n.Type;
        at[67] = 1;
        BinaryPrimitives.WriteUInt32LittleEndian(at[68..], n.Left);
        BinaryPrimitives.WriteUInt32LittleEndian(at[72..], n.Right);
        BinaryPrimitives.WriteUInt32LittleEndian(at[76..], n.Child);
        BinaryPrimitives.WriteUInt32LittleEndian(at[116..], n.Start);
        BinaryPrimitives.WriteInt64LittleEndian(at[120..], n.Size);
    }

    /// <summary>HWP 5 문서. flags는 FileHeader 속성(1 압축, 2 암호, 4 배포용, 16 DRM ...).</summary>
    public static byte[] Hwp5(uint flags = 0, byte[]? section = null, byte[]? summary = null)
    {
        var header = new byte[256];
        "HWP Document File"u8.CopyTo(header);
        BinaryPrimitives.WriteUInt32LittleEndian(header.AsSpan(32), 0x05010000);
        BinaryPrimitives.WriteUInt32LittleEndian(header.AsSpan(36), flags);
        return Build(("FileHeader", header), ("DocInfo", new byte[100]), ("BodyText/Section0", section ?? new byte[5000]), ("\u0005HwpSummaryInformation", summary ?? new byte[10]));
    }
}
