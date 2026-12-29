using System.Buffers.Binary;
using System.Text;

namespace DocConv.Documents.HwpText;

/// <summary>OLE 복합 파일 읽기(공개 형식 MS-CFB). HWP 5와 옛 오피스 파일에서 필요한 스트림만 꺼낸다.</summary>
internal sealed class CompoundFile
{
    private const uint LastSpecial = 0xFFFFFFFA; // 이 값부터는 섹터 번호가 아니다
    private readonly byte[] _data;
    private readonly int _sectorSize, _miniSectorSize;
    private readonly uint _miniCutoff;
    private readonly uint[] _fat, _miniFat;
    private readonly byte[] _miniStream;
    private readonly Dictionary<string, (uint Start, long Size)> _streams = new(StringComparer.OrdinalIgnoreCase);

    public CompoundFile(byte[] data)
    {
        _data = data;
        if (data.Length < 512 || !data.AsSpan(0, 8).SequenceEqual((byte[])[0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]))
            throw new InvalidDataException("OLE 파일이 아닙니다.");
        var sectorShift = U16(30);
        var miniShift = U16(32);
        if (sectorShift is not (9 or 12) || miniShift != 6) throw new InvalidDataException("OLE 머리말이 잘못되었습니다.");
        _sectorSize = 1 << sectorShift;
        _miniSectorSize = 1 << miniShift;
        _miniCutoff = U32(56);
        _fat = ReadFat();
        _miniFat = ToUInts(ReadChain(U32(60), long.MaxValue));
        var directory = ReadChain(U32(48), long.MaxValue);
        var root = Entry(directory, 0);
        _miniStream = ReadChain(root.Start, root.Size);
        Walk(directory, root.Child, "", new HashSet<uint>());
    }

    public static CompoundFile Open(string path) => new(File.ReadAllBytes(path));

    public IEnumerable<string> Names => _streams.Keys;

    /// <param name="name">"BodyText/Section0"처럼 /로 잇는다.</param>
    public byte[]? Read(string name)
    {
        if (!_streams.TryGetValue(name, out var s)) return null;
        return s.Size < _miniCutoff ? ReadMini(s.Start, s.Size) : ReadChain(s.Start, s.Size);
    }

    private ushort U16(int at) => BinaryPrimitives.ReadUInt16LittleEndian(_data.AsSpan(at));
    private uint U32(int at) => BinaryPrimitives.ReadUInt32LittleEndian(_data.AsSpan(at));

    private uint[] ReadFat()
    {
        List<uint> sectors = [];
        for (var i = 0; i < 109; i++) sectors.Add(U32(76 + i * 4));
        var next = U32(68);
        var perSector = _sectorSize / 4;
        for (var guard = 0; next < LastSpecial && guard <= _data.Length / _sectorSize; guard++)
        {
            var links = ToUInts(Sector(next).ToArray());
            sectors.AddRange(links.Take(perSector - 1));
            next = links[perSector - 1];
        }
        return [.. sectors.Where(s => s < LastSpecial).SelectMany(s => ToUInts(Sector(s).ToArray()))];
    }

    private ReadOnlySpan<byte> Sector(uint index)
    {
        var at = ((long)index + 1) * _sectorSize;
        if (at >= _data.Length) throw new InvalidDataException("OLE 섹터가 파일 밖에 있습니다.");
        // 마지막 섹터가 잘린 파일이 흔해서 있는 만큼만 읽고 0으로 채운다.
        var length = (int)Math.Min(_sectorSize, _data.Length - at);
        if (length == _sectorSize) return _data.AsSpan((int)at, length);
        var padded = new byte[_sectorSize];
        _data.AsSpan((int)at, length).CopyTo(padded);
        return padded;
    }

    private byte[] ReadChain(uint start, long size)
    {
        using var result = new MemoryStream();
        var steps = 0;
        for (var s = start; s < LastSpecial && result.Length < size; s = s < _fat.Length ? _fat[s] : throw new InvalidDataException("OLE 연결이 끊겼습니다."))
        {
            if (++steps > _fat.Length) throw new InvalidDataException("OLE 연결이 돌고 있습니다.");
            result.Write(Sector(s));
        }
        return Cut(result, size);
    }

    private byte[] ReadMini(uint start, long size)
    {
        using var result = new MemoryStream();
        var steps = 0;
        for (var s = start; s < LastSpecial && result.Length < size; s = s < _miniFat.Length ? _miniFat[s] : throw new InvalidDataException("OLE 연결이 끊겼습니다."))
        {
            var at = (long)s * _miniSectorSize;
            if (++steps > _miniFat.Length || at + _miniSectorSize > _miniStream.Length) throw new InvalidDataException("OLE 작은 스트림이 잘못되었습니다.");
            result.Write(_miniStream, (int)at, _miniSectorSize);
        }
        return Cut(result, size);
    }

    private static byte[] Cut(MemoryStream stream, long size)
    {
        if (stream.Length > size) stream.SetLength(size);
        return stream.ToArray();
    }

    private static uint[] ToUInts(byte[] bytes)
    {
        var result = new uint[bytes.Length / 4];
        for (var i = 0; i < result.Length; i++) result[i] = BinaryPrimitives.ReadUInt32LittleEndian(bytes.AsSpan(i * 4));
        return result;
    }

    private readonly record struct DirectoryEntry(string Name, byte Type, uint Left, uint Right, uint Child, uint Start, long Size);

    private DirectoryEntry Entry(byte[] directory, uint index)
    {
        if ((long)(index + 1) * 128 > directory.Length) throw new InvalidDataException("OLE 목록이 잘못되었습니다.");
        var e = directory.AsSpan((int)index * 128, 128);
        var nameBytes = Math.Clamp(BinaryPrimitives.ReadUInt16LittleEndian(e[64..]) - 2, 0, 62);
        var size = BinaryPrimitives.ReadInt64LittleEndian(e[120..]);
        if (_sectorSize == 512) size &= 0xFFFFFFFF; // 옛 판은 위쪽 4바이트에 쓰레기 값이 있을 수 있다
        return new DirectoryEntry(Encoding.Unicode.GetString(e[..nameBytes]), e[66],
            BinaryPrimitives.ReadUInt32LittleEndian(e[68..]), BinaryPrimitives.ReadUInt32LittleEndian(e[72..]),
            BinaryPrimitives.ReadUInt32LittleEndian(e[76..]), BinaryPrimitives.ReadUInt32LittleEndian(e[116..]), size);
    }

    private void Walk(byte[] directory, uint first, string prefix, HashSet<uint> seen)
    {
        var pending = new Stack<(uint Index, string Prefix)>([(first, prefix)]);
        while (pending.TryPop(out var item))
        {
            if (item.Index >= LastSpecial || !seen.Add(item.Index)) continue;
            var e = Entry(directory, item.Index);
            var name = item.Prefix + e.Name;
            if (e.Type == 2) _streams[name] = (e.Start, e.Size);
            if (e.Type == 1) pending.Push((e.Child, name + "/"));
            pending.Push((e.Left, item.Prefix));
            pending.Push((e.Right, item.Prefix));
        }
    }
}
