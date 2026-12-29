using System.Text;
using DocConv.OfficeWorker;
using DocConv.OfficeWorker.Apps;

internal static class Program
{
    /// <summary>오피스는 한 스레드(STA)에서만 부른다. 명령줄 인자는 없고 표준 입출력으로 JSON을 주고받는다.</summary>
    [STAThread]
    private static void Main()
    {
        BusyRetryFilter.Register();
        var utf8 = new UTF8Encoding(false);
        using var input = new StreamReader(Console.OpenStandardInput(), utf8);
        using var output = new StreamWriter(Console.OpenStandardOutput(), utf8);
        new WorkerLoop(new ComHost(), input, output).Run();
    }
}
