namespace DocConv.Pdf.Coding;

/// <summary>TIFF용 LZW(높은 비트부터, 한 칸 일찍 길이를 늘리는 방식).</summary>
internal sealed class LzwEncoder(Stream output)
{
    const int Clear = 256, End = 257, First = 258, Last = 4094;
    // (앞 코드 << 8 | 다음 바이트) → 코드
    readonly Dictionary<int, int> table = new(4096);
    uint bits;
    int bitCount, width = 9;

    public void Encode(ReadOnlySpan<byte> data)
    {
        Put(Clear);
        var next = First;
        var prefix = -1;
        foreach (var b in data)
        {
            if (prefix < 0) { prefix = b; continue; }
            var key = prefix << 8 | b;
            if (table.TryGetValue(key, out var code)) { prefix = code; continue; }
            Put(prefix);
            table.Add(key, next++);
            prefix = b;
            if (next == Last) { Put(Clear); table.Clear(); next = First; width = 9; }
            else width = Width(next);
        }
        if (prefix >= 0)
        {
            Put(prefix);
            if (++next == Last) { Put(Clear); width = 9; }
            else width = Width(next);
        }
        Put(End);
        if (bitCount > 0) output.WriteByte((byte)(bits << (8 - bitCount)));
    }

    static int Width(int next) => next < 512 ? 9 : next < 1024 ? 10 : next < 2048 ? 11 : 12;

    void Put(int code)
    {
        bits = bits << width | (uint)code;
        bitCount += width;
        while (bitCount >= 8) { bitCount -= 8; output.WriteByte((byte)(bits >> bitCount)); }
        bits &= (1u << bitCount) - 1;
    }
}
