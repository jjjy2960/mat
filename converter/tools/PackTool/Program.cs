using PackTool;

const string Usage = """
    쓰는 법: PackTool <명령> ...
      fetch  <engine 폴더> <저장할 폴더> [이름 ...]    versions.lock의 파일 받기
      engine <engine 폴더> <받은 폴더> <만들 폴더>     내장 엔진 만들기
      trim   <trim.list> <LibreOffice 폴더>            필요 없는 파일 지우기
      merge  <합칠 폴더> <폴더> ...                    실행 파일 폴더 합치기
      fill   <폴더> <런타임 폴더>                      빠진 Visual C++ 런타임 채우기
      check  <폴더> [--x86 무늬 ...]                   x64인지, 필요한 DLL이 있는지 검사
      samples <폴더>                                   시험용 견본 문서 만들기
    """;

try
{
    Console.OutputEncoding = System.Text.Encoding.UTF8;
    switch (args)
    {
        case ["fetch", var engine, var cache, .. var names]:
            var items = LockFile.Parse(File.ReadAllText(Path.Combine(engine, "versions.lock")));
            using (var handler = new HttpClientHandler())
                await new Fetcher(handler, Console.Out).RunAsync(LockFile.Select(items, names), cache);
            return 0;
        case ["engine", var engine, var cache, var output]:
            new EngineBuilder(Path.GetFullPath(engine), Path.GetFullPath(cache), Path.GetFullPath(output), Console.Out).Build();
            return 0;
        case ["trim", var list, var folder]:
            if (!File.Exists(Path.Combine(folder, "program", "soffice.bin"))) throw new PackException($"LibreOffice 폴더가 아닙니다: {folder}");
            Console.WriteLine($"지운 파일 {TrimRules.Parse(File.ReadAllText(list)).Apply(folder)}개");
            return 0;
        case ["merge", var target, .. { Length: > 0 } sources]:
            foreach (var f in PublishMerge.Run(target, sources)) Console.WriteLine($"  내용이 달라 {Path.GetFileName(sources[0].TrimEnd('/', '\\'))}의 것을 씀: {f}");
            return 0;
        case ["fill", var target, var runtime]:
            Console.WriteLine($"채운 런타임: {string.Join(", ", PeCheck.Fill(target, runtime))}");
            return 0;
        case ["check", var folder]:
            return Report(PeCheck.Run(folder, SystemDlls.Load()));
        case ["check", var folder, "--x86", .. var x86]:
            return Report(PeCheck.Run(folder, SystemDlls.Load(), x86));
        case ["samples", var folder]:
            Samples.Write(folder);
            return 0;
        default:
            Console.Error.WriteLine(Usage);
            return 2;
    }
}
catch (PackException e) { Console.Error.WriteLine("오류: " + e.Message); return 1; }

static int Report(IReadOnlyList<PeProblem> problems)
{
    foreach (var p in problems) Console.WriteLine($"  {p.File}: {p.Message}");
    Console.WriteLine(problems.Count == 0 ? "DLL 검사 통과" : $"DLL 문제 {problems.Count}건");
    return problems.Count == 0 ? 0 : 1;
}
