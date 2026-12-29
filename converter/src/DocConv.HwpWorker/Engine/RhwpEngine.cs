using System.Globalization;
using System.Text;
using Microsoft.ClearScript;
using Microsoft.ClearScript.JavaScript;
using Microsoft.ClearScript.V8;

namespace DocConv.HwpWorker.Engine;

/// <summary>
/// rhwp(WASM)를 V8 안에서 돌린다. 스크립트에는 글자 변환과 글자 폭 재기만 주고 파일·네트워크 기능은 주지 않는다.
/// </summary>
internal sealed class RhwpEngine : IDisposable
{
    const int MaxStack = JobRunner.StackSize / 2;
    readonly V8ScriptEngine v8;
    readonly ScriptObject api;

    public RhwpEngine(string folder, Func<string, string, double> measure)
    {
        var script = Path.Combine(folder, "rhwp.js");
        var wasm = Path.Combine(folder, "rhwp_bg.wasm");
        if (!File.Exists(script) || !File.Exists(wasm)) throw new HwpException("engine-missing", "내장 HWP 엔진 파일이 없습니다. 프로그램을 다시 설치해 주세요.");

        v8 = new V8ScriptEngine(V8ScriptEngineFlags.None) { MaxRuntimeStackUsage = MaxStack };
        try
        {
            // 메모리에 넣어 준 모듈 말고는 아무것도 불러올 수 없다.
            v8.DocumentSettings.AccessFlags = DocumentAccessFlags.None;
            v8.DocumentSettings.AddSystemDocument("rhwp.js", ModuleCategory.Standard, File.ReadAllText(script));
            v8.AddHostObject("host", new ScriptHost(measure));
            v8.Execute("setup", true, Setup);
            v8.Execute(new DocumentInfo("bridge") { Category = ModuleCategory.Standard }, Bridge);
            api = (ScriptObject)v8.Script.api;
            var error = (string)api.InvokeMethod("start", Bytes(File.ReadAllBytes(wasm)));
            if (error.Length > 0) throw new HwpException("engine-start", "내장 HWP 엔진을 켜지 못했습니다.");
        }
        catch { v8.Dispose(); throw; }
    }

    /// <summary>한 번 늘어난 WASM 메모리는 줄지 않는다. 너무 커지면 엔진을 새로 만든다.</summary>
    public long MemoryBytes => Convert.ToInt64(api.InvokeMethod("memory"), CultureInfo.InvariantCulture);

    /// <exception cref="HwpException">열 수 없는 까닭</exception>
    public RhwpDocument Open(byte[] data, string? password)
    {
        var error = (string)api.InvokeMethod("open", Bytes(data), password ?? "");
        if (error.Length > 0) throw OpenError.Explain(error, password);
        return new RhwpDocument(api);
    }

    /// <summary>시험에서만 쓴다. 엔진 안에 무엇이 있는지 보거나 시험 문서를 만든다.</summary>
    internal object? Evaluate(string module, byte[]? input = null)
    {
        v8.Script.input = input is null ? null : Bytes(input);
        v8.Execute(new DocumentInfo("test") { Category = ModuleCategory.Standard }, module);
        return v8.Script.result;
    }

    ITypedArray<byte> Bytes(byte[] data)
    {
        var array = (ITypedArray<byte>)v8.Script.Reflect.construct(v8.Script.Uint8Array, v8.Script.Array.of(data.Length));
        if (data.Length > 0) array.Write(data, 0, (ulong)data.Length, 0);
        return array;
    }

    public void Dispose() => v8.Dispose();

    /// <summary>브라우저가 주는 것 가운데 rhwp.js가 꼭 쓰는 것만 만든다. host는 여기서 가둬 두고 지운다.</summary>
    const string Setup = """
        (() => {
          const host = globalThis.host;
          delete globalThis.host;
          const quiet = () => {};
          globalThis.console = { log: quiet, info: quiet, debug: quiet, warn: quiet, error: quiet };
          globalThis.TextDecoder = class {
            decode(view) {
              if (!view || view.byteLength === 0) return '';
              return host.Decode(view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength));
            }
          };
          globalThis.TextEncoder = class {
            encode(text) {
              const buffer = new ArrayBuffer(host.ByteCount(text));
              host.Encode(text, buffer);
              return new Uint8Array(buffer);
            }
            encodeInto(text, view) {
              const bytes = this.encode(text);
              view.set(bytes);
              return { read: text.length, written: bytes.length };
            }
          };
          globalThis.performance = { now: () => Date.now() };
          globalThis.crypto = { getRandomValues(a) { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; } };
          globalThis.measureTextWidth = (font, text) => host.Measure(font, text);
        })();
        """;

    const string Bridge = """
        import { initSync, HwpDocument } from 'rhwp.js';
        let doc = null, exports = null;
        const attempt = action => { try { action(); return ''; } catch (e) { return String(e?.message ?? e) || 'error'; } };
        const api = {
          start: bytes => attempt(() => { exports = initSync({ module: bytes }); }),
          memory: () => exports.memory.buffer.byteLength,
          open: (bytes, password) => attempt(() => { doc = password ? HwpDocument.openWithPassword(bytes, password) : new HwpDocument(bytes); }),
          pageCount: () => doc.pageCount(),
          pageSvg: page => doc.renderPageSvg(page),
          releasePage: page => doc.releasePageCache(page),
          text: () => JSON.parse(doc.getTextFileUnicode()),
          isDistribution: () => JSON.parse(doc.convertToEditable()).converted === true,
          missingImages: () => JSON.parse(doc.getExternalImageReferences()).filter(i => !i.loaded).length,
          hwpx: () => {
            const saved = doc.exportHwpxWithReport();
            const losses = JSON.parse(saved.contentLoss()).count;
            const bytes = saved.takeBytes();
            saved.free();
            return { losses, bytes };
          },
          close: () => { doc?.free(); doc = null; },
        };
        globalThis.api = api;
        """;
}

/// <summary>스크립트가 부를 수 있는 .NET 기능의 전부</summary>
public sealed class ScriptHost(Func<string, string, double> measure)
{
    public string Decode(IArrayBuffer bytes) => Encoding.UTF8.GetString(bytes.GetBytes());
    public int ByteCount(string text) => Encoding.UTF8.GetByteCount(text);
    public void Encode(string text, IArrayBuffer target)
    {
        var bytes = Encoding.UTF8.GetBytes(text);
        if (bytes.Length > 0) target.WriteBytes(bytes, 0, (ulong)bytes.Length, 0);
    }
    public double Measure(string font, string text) => measure(font, text);
}
