using DocConv.HwpWorker.Engine;
using Microsoft.ClearScript.JavaScript;

namespace DocConv.Hwp.Tests;

/// <summary>엔진을 직접 다루는 시험이 함께 쓰는 엔진과, 그 엔진으로 만든 시험 문서</summary>
public sealed class EngineFixture : IDisposable
{
    readonly Lazy<RhwpEngine> engine = new(() => new RhwpEngine(RhwpFiles.Folder, (_, text) => text.Length * 10));
    internal RhwpEngine Engine => engine.Value;

    public byte[] Hwp => Make("exportHwp()");
    public byte[] LockedHwp(string password) => Make($"exportHwpWithPassword('{password}')");
    public byte[] LockedHwpx(string password) => Make($"exportHwpxWithPassword('{password}')");

    byte[] Make(string export) => ((ITypedArray<byte>)Engine.Evaluate($$"""
        import { HwpDocument } from 'rhwp.js';
        const doc = new HwpDocument(globalThis.input);
        globalThis.result = doc.{{export}};
        doc.free();
        """, SampleHwpx.Create())!).ToArray();

    public void Dispose()
    {
        if (engine.IsValueCreated) engine.Value.Dispose();
    }
}
