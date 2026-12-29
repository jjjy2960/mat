using System.Text;
using DocConv.Core;
using DocConv.Engines;

// 시험과 자동 처리에 쓰는 명령줄. 화면과 같은 부품을 쓴다.
Console.OutputEncoding = new UTF8Encoding(false);
const string Usage = """
    쓰는 법: docconv [옵션] 파일...
      --to pdf          바꿀 형식 (기본 pdf)
      --out 폴더        저장할 폴더 (기본 원본 옆)
      --quality near|normal|small
      --photo           사진으로 다룸 (기본은 스캔·도면)
      --gray | --bw     회색 | 흑백
      --max-mb 숫자     파일 하나의 용량 제한
      --long-side 픽셀  그림 긴 변 제한
      --split           쪽마다 따로 저장
      --hancom          한컴 한글 연동 사용 (한컴의 사용 조건을 확인한 경우에만)
      --engines         쓸 수 있는 엔진 보기
    끝날 때 코드: 0 모두 정상, 1 확인 필요가 있음, 2 실패가 있음, 64 잘못된 사용
    """;

var options = new ConvertOptions();
var settings = new AppSettings();
var target = OutputFormat.Pdf;
string? folder = null;
bool listEngines = false;
var files = new List<string>();
for (int i = 0; i < args.Length; i++)
{
    string? Next() => i + 1 < args.Length ? args[++i] : null;
    switch (args[i])
    {
        case "--to": if (OutputFormatInfo.Parse(Next()) is { } t) target = t; else return Bad("모르는 형식입니다."); break;
        case "--out": folder = Next(); if (folder is null) return Bad("폴더를 적어 주세요."); break;
        case "--quality":
            if (Next() switch { "near" => QualityPreset.NearOriginal, "normal" => QualityPreset.Normal, "small" => QualityPreset.Small, _ => (QualityPreset?)null } is not { } q) return Bad("품질은 near, normal, small 가운데 하나입니다.");
            options = options with { Quality = q };
            break;
        case "--photo": options = options with { Content = ContentType.Photo }; break;
        case "--gray": options = options with { Color = ColorMode.Gray }; break;
        case "--bw": options = options with { Color = ColorMode.BlackWhite }; break;
        case "--max-mb": if (decimal.TryParse(Next(), System.Globalization.CultureInfo.InvariantCulture, out var mb) && mb is > 0 and < 100_000) options = options with { MaxBytes = (long)(mb * 1_000_000) }; else return Bad("용량은 숫자로 적어 주세요."); break;
        case "--long-side": if (int.TryParse(Next(), out int px) && px >= 16) options = options with { MaxLongSide = px }; else return Bad("긴 변은 16 이상의 숫자입니다."); break;
        case "--split": options = options with { SplitPages = true }; break;
        case "--hancom": settings = settings with { HancomEnabled = true }; break;
        case "--engines": listEngines = true; break;
        case "-h" or "--help": Console.WriteLine(Usage); return 0;
        case var s when s.StartsWith("--", StringComparison.Ordinal): return Bad($"모르는 옵션입니다: {s}");
        default: files.Add(args[i]); break;
    }
}

using var engines = new EngineSet(AppContext.BaseDirectory, AppPaths.Default, () => settings);
if (listEngines)
{
    foreach (var e in engines.Status()) Console.WriteLine($"{(e.Available ? "O" : "X")} {e.Name} ({e.For}) {e.Note}");
    if (files.Count == 0) return 0;
}
if (files.Count == 0) return Bad("바꿀 파일을 적어 주세요.");

using var cancel = new CancellationTokenSource();
Console.CancelKeyPress += (_, e) => { e.Cancel = true; cancel.Cancel(); };
var jobs = files.Select((f, i) => new ConversionJob(f, target, options, folder) { Number = i + 1 }).ToArray();
var results = await new BatchRunner(engines.Conversion).RunAsync(jobs, ct: cancel.Token);
foreach (var r in results)
{
    Console.WriteLine($"[{ReportWriter.StatusText(r.Status)}] {Path.GetFileName(r.SourcePath)} → {string.Join(", ", r.Outputs.Select(Path.GetFileName))}  {SizeText.Format(r.BytesBefore)} → {SizeText.Format(r.BytesAfter)}  {r.Engine}  {r.Duration.TotalSeconds:0.0}초");
    foreach (var issue in r.Issues) Console.WriteLine($"    {issue.Message}");
}
return results.Any(r => r.Status is ResultStatus.Failed or ResultStatus.Canceled) ? 2 : results.Any(r => r.Status == ResultStatus.NeedsCheck) ? 1 : 0;

static int Bad(string message)
{
    Console.Error.WriteLine(message);
    Console.Error.WriteLine(Usage);
    return 64;
}
