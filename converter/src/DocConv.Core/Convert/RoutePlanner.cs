namespace DocConv.Core;

/// <param name="ToPdf">먼저 PDF로 바꿀 엔진. 바로 바꾸면 null.</param>
/// <param name="Final">결과를 만들 엔진들. 앞의 것이 실패하면 같은 중간 PDF로 다음 것을 쓴다.</param>
internal sealed record Route(IConverter? ToPdf, IReadOnlyList<IConverter> Final)
{
    public IConverter First => ToPdf ?? Final[0];
}

/// <summary>쓸 수 있는 엔진으로 가는 길을 순서대로 늘어놓는다.</summary>
internal static class RoutePlanner
{
    private static readonly DetectedFile AnyPdf = new("intermediate.pdf", FileKind.Pdf, 1);

    public static IReadOnlyList<Route> Plan(DetectedFile source, OutputFormat target, IReadOnlyList<IConverter> converters)
    {
        var usable = converters.Where(c => c.IsAvailable).OrderBy(c => c.Priority).ToArray();
        var routes = usable.Where(c => c.CanConvert(source, target)).Select(c => new Route(null, [c])).ToList();
        var viaPdf = KindInfo.IsDocument(source.Kind) && target != OutputFormat.Pdf && (target == OutputFormat.Txt || OutputFormatInfo.IsImage(target));
        if (viaPdf)
        {
            var second = usable.Where(c => c.CanConvert(AnyPdf, target)).ToArray();
            if (second.Length > 0)
                routes.AddRange(usable.Where(c => c.CanConvert(source, OutputFormat.Pdf)).Select(c => new Route(c, second)));
        }
        // 엔진 순서가 먼저다. 문서를 이미지로 바로 바꾸는 엔진은 첫 쪽만 만드는 일이 있어 PDF를 거치는 길을 앞세운다.
        var preferPdf = viaPdf && OutputFormatInfo.IsImage(target) && source.Kind is not (FileKind.Emf or FileKind.Wmf);
        // PDF로 만들면 빠진 글자와 빈 쪽을 검사할 수 있다. 같은 엔진의 검사 없는 지름길은 쓰지 않는다.
        if (preferPdf) routes.RemoveAll(d => d.ToPdf is null && routes.Any(r => ReferenceEquals(r.ToPdf, d.First)));
        return routes.OrderBy(r => r.First.Priority).ThenBy(r => r.ToPdf is null == preferPdf ? 1 : 0).ToArray();
    }
}
