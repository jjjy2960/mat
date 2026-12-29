using System.Buffers.Binary;
using System.Text;

namespace DocConv.Core;

internal sealed record CompoundEntry(string Path, bool IsStream, uint Start, long Size);

/// <summary>
/// OLE 복합 파일(HWP5, DOC, XLS, PPT)을 읽기만 하는 작은 판독기.
/// 망가졌거나 악의적인 파일을 전제로 한다: 섹터 번호·고리·크기를 모두 검사하고, 이상하면 null이나 짧은 내용을 돌려준다.
/// </summary>
internal sealed class CompoundFile
{
    private const uint MaxRegularSector = 0xFFFFFFFA;
    private const uint EndOfChain = 0xFFFFFFFE;
    private const uint NoStream = 0xFFFFFFFF;
    private const int MaxEntries = 100_000;

    private readonly Stream _stream;
    private readonly int _sectorShift;
    private readonly long _sectorCount;
    private uint[] _fat = [];
    private uint[] _miniFat = [];
    private uint _miniStart = EndOfChain;
    private long _miniSize;
    private byte[]? _miniStream;
    private readonly Dictionary<string, CompoundEntry> _entries = new(StringComparer.OrdinalIgnoreCase);

    public IReadOnlyCollection<CompoundEntry> Entries => _entries.Values;

    private CompoundFile(Stream stream, int sectorShift)
    {
        _stream = stream;
        _sectorShift = sectorShift;
        // 마지막 섹터가 잘린 파일도 있으므로 올림한다. 헤더가 섹터 하나를 차지한다.
        _sectorCount = Math.Max(0, (stream.Length + (1L << sectorShift) - 1 >> sectorShift) - 1);
    }

    public static bool HasSignature(ReadOnlySpan<byte> head) => head.StartsWith((ReadOnlySpan<byte>)[0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]);

    /// <summary>구조를 읽을 수 없으면 null.</summary>
    public static CompoundFile? TryOpen(Stream stream)
    {
        var h = new byte[512];
        stream.Position = 0;
        if (stream.ReadAtLeast(h, 512, false) < 512 || !HasSignature(h)) return null;
        int shift = BinaryPrimitives.ReadUInt16LittleEndian(h.AsSpan(30));
        if (shift is not (9 or 12)) return null;
        if (BinaryPrimitives.ReadUInt16LittleEndian(h.AsSpan(32)) != 6) return null;
        var file = new CompoundFile(stream, shift);
        return file.Load(h) ? file : null;
    }

    public CompoundEntry? Find(string path) => _entries.GetValueOrDefault(path);
    public bool HasStream(string path) => Find(path) is { IsStream: true };

    /// <summary>스트림 앞부분을 최대 maxBytes까지 읽는다. 없거나 망가졌으면 읽은 만큼만.</summary>
    public byte[] Read(string path, int maxBytes) => Find(path) is { IsStream: true } e ? Read(e, maxBytes) : [];

    public byte[] Read(CompoundEntry entry, int maxBytes)
    {
        var want = (int)Math.Min(Math.Min(entry.Size, maxBytes), int.MaxValue / 2);
        if (want <= 0) return [];
        return entry.Size < 4096 ? ReadMini(entry.Start, want) : ReadChain(entry.Start, want);
    }

    private bool Load(byte[] h)
    {
        uint U32(int at) => BinaryPrimitives.ReadUInt32LittleEndian(h.AsSpan(at));
        var fatSectors = ReadFatSectorList(h, U32(44), U32(68), U32(72));
        _fat = ReadTable(fatSectors);
        if (_fat.Length == 0) return false;
        // 미니 FAT은 FAT 고리로 이어진다.
        var miniFatCount = Math.Min(U32(64), _sectorCount);
        _miniFat = ToUInts(ReadChain(U32(60), (int)Math.Min(miniFatCount << _sectorShift, 64 << 20)));
        return LoadDirectory(U32(48));
    }

    private List<uint> ReadFatSectorList(byte[] h, uint fatCount, uint difatStart, uint difatCount)
    {
        var max = (int)Math.Min(fatCount, _sectorCount);
        var list = new List<uint>(Math.Min(max, 109));
        for (var i = 0; i < 109 && list.Count < max; i++)
            list.Add(BinaryPrimitives.ReadUInt32LittleEndian(h.AsSpan(76 + i * 4)));

        var next = difatStart;
        var left = Math.Min(difatCount, _sectorCount);
        while (list.Count < max && next < MaxRegularSector && left-- > 0)
        {
            var sector = ToUInts(ReadSector(next));
            if (sector.Length < 2) break;
            for (var i = 0; i < sector.Length - 1 && list.Count < max; i++) list.Add(sector[i]);
            next = sector[^1];
        }
        return list;
    }

    private uint[] ReadTable(List<uint> sectors)
    {
        var perSector = 1 << _sectorShift - 2;
        var used = (int)Math.Min(sectors.Count, (_sectorCount + perSector - 1) / perSector);
        var table = new uint[used * perSector];
        Array.Fill(table, NoStream);
        for (var i = 0; i < used; i++)
            if (sectors[i] < MaxRegularSector) ToUInts(ReadSector(sectors[i])).CopyTo(table, i * perSector);
        return table;
    }

    private bool LoadDirectory(uint start)
    {
        var data = ReadChain(start, MaxEntries * 128);
        var count = data.Length / 128;
        if (count == 0) return false;
        uint Field(int entry, int at) => BinaryPrimitives.ReadUInt32LittleEndian(data.AsSpan(entry * 128 + at));

        _miniStart = Field(0, 116);
        _miniSize = Field(0, 120);
        var seen = new bool[count];
        seen[0] = true;
        var stack = new Stack<(uint Id, string Parent)>();
        stack.Push((Field(0, 76), ""));
        while (stack.TryPop(out var item))
        {
            if (item.Id >= count || seen[item.Id]) continue;
            var id = (int)item.Id;
            seen[id] = true;
            stack.Push((Field(id, 68), item.Parent));
            stack.Push((Field(id, 72), item.Parent));
            var nameBytes = Math.Clamp(BinaryPrimitives.ReadUInt16LittleEndian(data.AsSpan(id * 128 + 64)) - 2, 0, 62);
            var name = Encoding.Unicode.GetString(data, id * 128, nameBytes & ~1);
            var path = item.Parent.Length == 0 ? name : item.Parent + "/" + name;
            var type = data[id * 128 + 66];
            if (path.Length > 1000) continue;
            if (type == 2)
            {
                // 512바이트 섹터(3판) 파일은 크기의 위 32비트에 쓰레기가 들어 있을 수 있다.
                var size = _sectorShift == 9 ? Field(id, 120) : BinaryPrimitives.ReadInt64LittleEndian(data.AsSpan(id * 128 + 120));
                _entries.TryAdd(path, new(path, true, Field(id, 116), Math.Max(0, size)));
            }
            else if (type == 1)
            {
                _entries.TryAdd(path, new(path, false, 0, 0));
                stack.Push((Field(id, 76), path));
            }
        }
        return true;
    }

    private byte[] ReadChain(uint start, int maxBytes)
    {
        using var output = new MemoryStream();
        var sector = start;
        // 고리가 돌더라도 파일에 있는 섹터 수를 넘지 않는다.
        for (var steps = _sectorCount; steps > 0 && sector < MaxRegularSector && output.Length < maxBytes; steps--)
        {
            var bytes = ReadSector(sector);
            if (bytes.Length == 0) break;
            output.Write(bytes, 0, (int)Math.Min(bytes.Length, maxBytes - output.Length));
            sector = sector < _fat.Length ? _fat[sector] : EndOfChain;
        }
        return output.ToArray();
    }

    private byte[] ReadMini(uint start, int bytes)
    {
        _miniStream ??= ReadChain(_miniStart, (int)Math.Min(_miniSize, 256 << 20));
        using var output = new MemoryStream();
        var sector = start;
        for (var steps = _miniFat.Length; steps > 0 && sector < MaxRegularSector && output.Length < bytes; steps--)
        {
            var at = (long)sector << 6;
            if (at >= _miniStream.Length) break;
            var take = Math.Min(Math.Min(64, _miniStream.Length - at), bytes - output.Length);
            output.Write(_miniStream, (int)at, (int)take);
            sector = sector < _miniFat.Length ? _miniFat[sector] : EndOfChain;
        }
        return output.ToArray();
    }

    private byte[] ReadSector(uint sector)
    {
        if (sector >= _sectorCount) return [];
        var buffer = new byte[1 << _sectorShift];
        _stream.Position = (long)sector + 1 << _sectorShift;
        var read = _stream.ReadAtLeast(buffer, buffer.Length, false);
        return read == buffer.Length ? buffer : buffer[..read];
    }

    private static uint[] ToUInts(byte[] bytes)
    {
        var values = new uint[bytes.Length / 4];
        for (var i = 0; i < values.Length; i++) values[i] = BinaryPrimitives.ReadUInt32LittleEndian(bytes.AsSpan(i * 4));
        return values;
    }
}
