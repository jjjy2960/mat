namespace DocConv.Pdf.Coding;

/// <summary>
/// 흑백 1비트 손실 없는 압축(ITU-T T.6, 팩스 G4). 줄 단위로 넣으므로 큰 도면도 메모리를 쓰지 않는다.
/// JBIG2보다 조금 크지만 오래된 뷰어와 팩스까지 읽는다.
/// </summary>
internal sealed class CcittG4Encoder(Stream output, int width)
{
    readonly int[] reference = NewLine(width);
    readonly int[] current = NewLine(width);
    int referenceCount;
    ulong bits;
    int bitCount;

    // 색이 바뀌는 자리 목록. 끝을 넘겨 읽어도 되도록 넉넉히 둔다.
    static int[] NewLine(int width) { var a = new int[width + 6]; Array.Fill(a, width); return a; }

    /// <param name="packed">한 줄. 1비트 한 점, 왼쪽이 높은 비트, 1이 검정</param>
    public void WriteRow(ReadOnlySpan<byte> packed)
    {
        var count = FindChanges(packed);
        int a0 = -1, refIndex = 0, curIndex = 0;
        var black = false;
        while (a0 < width)
        {
            // a1: 이번 줄에서 a0 뒤의 첫 바뀜, b1: 윗줄에서 a0 뒤의, 지금 색과 반대로 바뀌는 첫 자리
            while (curIndex < count && current[curIndex] <= a0) curIndex++;
            var a1 = curIndex < count ? current[curIndex] : width;
            while (refIndex > 0 && reference[refIndex - 1] > a0) refIndex--;
            while (refIndex < referenceCount && (reference[refIndex] <= a0 || (refIndex & 1) != (black ? 1 : 0))) refIndex++;
            var b1 = refIndex < referenceCount ? reference[refIndex] : width;
            var b2 = refIndex + 1 < referenceCount ? reference[refIndex + 1] : width;

            if (b2 < a1) { Put(0b0001, 4); a0 = b2; continue; }
            var d = a1 - b1;
            if (d is >= -3 and <= 3)
            {
                Put(Vertical[d + 3].Code, Vertical[d + 3].Length);
                a0 = a1;
                black = !black;
                continue;
            }
            var a2 = curIndex + 1 < count ? current[curIndex + 1] : width;
            Put(0b001, 3);
            PutRun(a1 - Math.Max(a0, 0), black);
            PutRun(a2 - a1, !black);
            a0 = a2;
        }
        current.AsSpan(0, count + 2).CopyTo(reference);
        referenceCount = count;
    }

    public void Finish()
    {
        Put(1, 12); Put(1, 12);
        if (bitCount > 0) Put(0, 8 - (bitCount & 7) & 7);
        output.Flush();
    }

    int FindChanges(ReadOnlySpan<byte> packed)
    {
        int count = 0, last = 0;
        for (var x = 0; x < width;)
        {
            var b = packed[x >> 3];
            if ((x & 7) == 0 && b == (last == 0 ? 0 : 0xFF)) { x += 8; continue; }
            var bit = b >> (7 - (x & 7)) & 1;
            if (bit != last) { current[count++] = x; last = bit; }
            x++;
        }
        current[count] = current[count + 1] = width;
        return count;
    }

    void PutRun(int length, bool black)
    {
        var table = black ? Black : White;
        while (length >= 2560 + 64) { Put(table[^1].Code, table[^1].Length); length -= 2560; }
        if (length >= 64) { var m = table[63 + length / 64]; Put(m.Code, m.Length); length &= 63; }
        Put(table[length].Code, table[length].Length);
    }

    void Put(uint code, int length)
    {
        bits = bits << length | code;
        bitCount += length;
        while (bitCount >= 8) output.WriteByte((byte)(bits >> (bitCount -= 8)));
    }

    static readonly (uint Code, int Length)[] Vertical = Parse("0000010 000010 010 1 011 000011 0000011"); // -3 … +3

    const string Extended = " 00000001000 00000001100 00000001101 000000010010 000000010011 000000010100 000000010101 000000010110 000000010111 000000011100 000000011101 000000011110 000000011111";

    // 0~63, 그 뒤로 64의 배수
    static readonly (uint Code, int Length)[] White = Parse(
        "00110101 000111 0111 1000 1011 1100 1110 1111 10011 10100 00111 01000 001000 000011 110100 110101 101010 101011 0100111 0001100 0001000 0010111 0000011 0000100 0101000 0101011 0010011 0100100 0011000 00000010 00000011 00011010 " +
        "00011011 00010010 00010011 00010100 00010101 00010110 00010111 00101000 00101001 00101010 00101011 00101100 00101101 00000100 00000101 00001010 00001011 01010010 01010011 01010100 01010101 00100100 00100101 01011000 01011001 01011010 01011011 01001010 01001011 00110010 00110011 00110100 " +
        "11011 10010 010111 0110111 00110110 00110111 01100100 01100101 01101000 01100111 011001100 011001101 011010010 011010011 011010100 011010101 011010110 011010111 011011000 011011001 011011010 011011011 010011000 010011001 010011010 011000 010011011" + Extended);

    static readonly (uint Code, int Length)[] Black = Parse(
        "0000110111 010 11 10 011 0011 0010 00011 000101 000100 0000100 0000101 0000111 00000100 00000111 000011000 0000010111 0000011000 0000001000 00001100111 00001101000 00001101100 00000110111 00000101000 00000010111 00000011000 000011001010 000011001011 000011001100 000011001101 000001101000 000001101001 " +
        "000001101010 000001101011 000011010010 000011010011 000011010100 000011010101 000011010110 000011010111 000001101100 000001101101 000011011010 000011011011 000001010100 000001010101 000001010110 000001010111 000001100100 000001100101 000001010010 000001010011 000000100100 000000110111 000000111000 000000100111 000000101000 000001011000 000001011001 000000101011 000000101100 000001011010 000001100110 000001100111 " +
        "0000001111 000011001000 000011001001 000001011011 000000110011 000000110100 000000110101 0000001101100 0000001101101 0000001001010 0000001001011 0000001001100 0000001001101 0000001110010 0000001110011 0000001110100 0000001110101 0000001110110 0000001110111 0000001010010 0000001010011 0000001010100 0000001010101 0000001011010 0000001011011 0000001100100 0000001100101" + Extended);

    static (uint, int)[] Parse(string codes) => [.. codes.Split(' ').Select(c => (Convert.ToUInt32(c, 2), c.Length))];
}
