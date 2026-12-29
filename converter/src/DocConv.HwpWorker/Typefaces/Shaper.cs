using System.Runtime.InteropServices;
using HarfBuzzSharp;

namespace DocConv.HwpWorker.Typefaces;

/// <summary>옛한글처럼 글자를 모아 그려야 하는 글을 글리프로 바꾼다.</summary>
internal sealed unsafe class Shaper : IDisposable
{
    // Blob.FromStream은 쓰레기 수집 뒤에 메모리가 풀려 죽는 것을 보았다(15.0.0.100). 글꼴 내용을 직접 붙들고 있는다.
    readonly void* memory;
    readonly Blob blob;
    readonly Face face;
    readonly Font font;

    public Shaper(byte[] data, int index)
    {
        memory = NativeMemory.Alloc((nuint)data.Length);
        data.CopyTo(new Span<byte>(memory, data.Length));
        blob = new Blob((nint)memory, data.Length, MemoryMode.ReadOnly);
        face = new Face(blob, index);
        font = new Font(face);
        font.SetFunctionsOpenType();
    }

    public (ushort[] Glyphs, uint[] Clusters, float[] Advances) Shape(string text, float size)
    {
        using var buffer = new HarfBuzzSharp.Buffer();
        // 클러스터 번호가 UTF-8 자리여야 Skia가 PDF에 원래 글자를 적는다.
        buffer.AddUtf8(text);
        buffer.GuessSegmentProperties();
        font.Shape(buffer);
        font.GetScale(out var scale, out _);
        var infos = buffer.GetGlyphInfoSpan();
        var positions = buffer.GetGlyphPositionSpan();
        var glyphs = new ushort[infos.Length];
        var clusters = new uint[infos.Length];
        var advances = new float[infos.Length];
        for (var i = 0; i < infos.Length; i++)
        {
            glyphs[i] = (ushort)infos[i].Codepoint;
            clusters[i] = infos[i].Cluster;
            advances[i] = positions[i].XAdvance * size / scale;
        }
        return (glyphs, clusters, advances);
    }

    public void Dispose()
    {
        font.Dispose();
        face.Dispose();
        blob.Dispose();
        NativeMemory.Free(memory);
    }
}
