using System.Collections.Concurrent;

namespace DocConv.Core;

/// <summary>엔진마다 동시에 돌 수를 제한한다. 한글·오피스·LibreOffice는 하나씩, 이미지는 여러 개.</summary>
internal sealed class EngineGate(Func<IConverter, int> limit)
{
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _gates = new();

    public async Task<T> RunAsync<T>(IConverter converter, Func<Task<T>> work, CancellationToken ct)
    {
        var gate = _gates.GetOrAdd(converter.Id, _ => new SemaphoreSlim(Math.Max(1, limit(converter))));
        await gate.WaitAsync(ct).ConfigureAwait(false);
        try { return await work().ConfigureAwait(false); }
        finally { gate.Release(); }
    }

    /// <summary>문서를 다루는 엔진은 무거운 외부 프로그램을 띄우므로 하나씩만.</summary>
    public static int DefaultLimit(IConverter converter)
    {
        FileKind[] documents = [FileKind.Hwp5, FileKind.Hwpx, FileKind.Docx, FileKind.Xlsx, FileKind.Pptx];
        return documents.Any(k => converter.CanConvert(new("probe." + KindInfo.Extensions(k)[0], k, 1), OutputFormat.Pdf)) ? 1 : Math.Max(1, Environment.ProcessorCount / 2);
    }
}
