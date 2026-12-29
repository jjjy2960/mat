using DocConv.Core;

namespace DocConv.Documents.Office;

/// <summary>PC에 깔린 워드</summary>
public sealed class WordConverter : OfficeConverter
{
    public WordConverter(EngineLocation engine, Func<string, int> pdfPageCount)
        : this(pdfPageCount, CreateClient(engine, "word", "워드"), Installed(engine, "Word.Application")) { }

    internal WordConverter(Func<string, int> pdfPageCount, OfficeWorkerClient client, Func<bool> isInstalled) : base(client, pdfPageCount, isInstalled) { }

    public override string Id => "word";
    public override string DisplayName => "워드";
    private protected override bool AcceptsPassword => true;
    // HTML은 뺐다. 워드는 HTML이 가리키는 그림을 인터넷에서 받아 온다.
    private protected override IReadOnlyCollection<FileKind> Sources { get; } = [FileKind.Doc, FileKind.Docx, FileKind.Rtf, FileKind.Odt, FileKind.Txt];
    private protected override IReadOnlyCollection<OutputFormat> Targets { get; } = [OutputFormat.Pdf, OutputFormat.Docx, OutputFormat.Odt, OutputFormat.Txt];
}

/// <summary>PC에 깔린 엑셀</summary>
public sealed class ExcelConverter : OfficeConverter
{
    public ExcelConverter(EngineLocation engine, Func<string, int> pdfPageCount)
        : this(pdfPageCount, CreateClient(engine, "excel", "엑셀"), Installed(engine, "Excel.Application")) { }

    internal ExcelConverter(Func<string, int> pdfPageCount, OfficeWorkerClient client, Func<bool> isInstalled) : base(client, pdfPageCount, isInstalled) { }

    public override string Id => "excel";
    public override string DisplayName => "엑셀";
    private protected override bool AcceptsPassword => true;
    // CSV는 뺐다. 엑셀은 묻지 않고 앞자리 0을 지우고 1-2를 날짜로 바꾼다. 내장 엔진은 열마다 글자로 읽게 할 수 있다.
    private protected override IReadOnlyCollection<FileKind> Sources { get; } = [FileKind.Xls, FileKind.Xlsx, FileKind.Ods];
    private protected override IReadOnlyCollection<OutputFormat> Targets { get; } = [OutputFormat.Pdf, OutputFormat.Xlsx, OutputFormat.Ods, OutputFormat.Csv];

    // 엑셀의 매크로 막기는 옛 매크로(엑셀 4.0)에 통하지 않는다.
    private protected override Issue? Refuse(DetectedFile source) => ExcelMacroSheets.Exist(source)
        ? new Issue(IssueLevel.Warning, "HasMacro", "옛 매크로 시트가 든 문서라 엑셀로 열지 않습니다.") : base.Refuse(source);
}

/// <summary>PC에 깔린 파워포인트</summary>
public sealed class PowerPointConverter : OfficeConverter
{
    public PowerPointConverter(EngineLocation engine, Func<string, int> pdfPageCount)
        : this(pdfPageCount, CreateClient(engine, "powerpoint", "파워포인트"), Installed(engine, "PowerPoint.Application")) { }

    internal PowerPointConverter(Func<string, int> pdfPageCount, OfficeWorkerClient client, Func<bool> isInstalled) : base(client, pdfPageCount, isInstalled) { }

    public override string Id => "powerpoint";
    public override string DisplayName => "파워포인트";
    private protected override IReadOnlyCollection<FileKind> Sources { get; } = [FileKind.Ppt, FileKind.Pptx, FileKind.Odp];
    private protected override IReadOnlyCollection<OutputFormat> Targets { get; } = [OutputFormat.Pdf, OutputFormat.Pptx, OutputFormat.Odp];
}
