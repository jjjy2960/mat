namespace DocConv.Core;

/// <param name="Path">확인할 파일. 전체에 대한 것이면 null.</param>
public sealed record SubmissionIssue(string? Path, Issue Issue);

/// <summary>제출 전 검사. Error는 받지 않을 것이 확실한 것, Warning은 사람이 확인할 것.</summary>
public static class SubmissionChecker
{
    /// <param name="readText">본문에서 주민등록번호 모양을 찾고 싶을 때 파일의 글자를 돌려주는 함수. 없으면 이름만 본다.</param>
    public static IReadOnlyList<SubmissionIssue> Check(IReadOnlyList<string> files, SubmissionProfile profile, Func<DetectedFile, string?>? readText = null)
    {
        var found = new List<SubmissionIssue>();
        long total = 0;
        var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var path in files)
        {
            void Add(IssueLevel level, string code, string message) => found.Add(new(path, new(level, code, message)));
            var file = FileDetector.Detect(path);
            total += file.Length;
            CheckName(Path.GetFileName(path), profile, Add);
            if (!names.Add(Path.GetFileName(path))) Add(IssueLevel.Error, "duplicate-name", "같은 이름의 파일이 두 개 있습니다.");
            CheckContent(file, profile, Add);
            if (readText?.Invoke(file) is { } text && Privacy.CountResidentNumbers(text) is > 0 and var count)
                Add(IssueLevel.Warning, "resident-number-inside", $"주민등록번호 모양이 {count}곳 있습니다. 뒷자리를 가려야 하는지 확인해 주세요.");
        }

        void AddAll(string code, string message) => found.Add(new(null, new(IssueLevel.Error, code, message)));
        if (files.Count == 0) AddAll("no-files", "낼 파일이 없습니다.");
        if (files.Count > profile.MaxFiles) AddAll("too-many-files", $"파일이 {files.Count}개입니다. {profile.MaxFiles}개까지 낼 수 있습니다.");
        if (total > profile.MaxTotalBytes) AddAll("total-over-limit", $"모두 {SizeText.Format(total)}로 한도 {SizeText.Format(profile.MaxTotalBytes.Value)}를 넘습니다.");
        return found;
    }

    private static void CheckName(string name, SubmissionProfile profile, Action<IssueLevel, string, string> add)
    {
        if (Privacy.HasResidentNumber(name)) add(IssueLevel.Warning, "resident-number-in-name", "파일 이름에 주민등록번호 모양이 있습니다. 이름을 바꿔 주세요.");
        if (profile.WarnSpecialCharacters && name.EnumerateRunes().Where(r => !IsPlain(r)).Select(r => r.ToString()).Distinct().ToArray() is { Length: > 0 } odd)
            add(IssueLevel.Warning, "special-characters", $"파일 이름에 특수문자가 있어 올리지 못할 수 있습니다: {string.Join(" ", odd.Take(5))}");
        if (name.Length > profile.MaxNameLength) add(IssueLevel.Error, "name-too-long", $"파일 이름이 {name.Length}자입니다. {profile.MaxNameLength}자까지 됩니다.");
        if (NamingRule.IsReserved(name)) add(IssueLevel.Error, "reserved-name", "윈도우에서 쓸 수 없는 파일 이름입니다.");
        if (!name.IsNormalized()) add(IssueLevel.Warning, "decomposed-hangul", "맥에서 만든 이름이라 한글이 풀어져 보일 수 있습니다. 이름을 다시 적어 주세요.");
    }

    // 풀어쓴 한글(자모)은 따로 알리므로 특수문자로 세지 않는다.
    private static bool IsPlain(System.Text.Rune r) => System.Text.Rune.IsLetterOrDigit(r) || r.Value is ' ' or '-' or '_' or '.' or '(' or ')'
        || System.Text.Rune.GetUnicodeCategory(r) is System.Globalization.UnicodeCategory.NonSpacingMark or System.Globalization.UnicodeCategory.SpacingCombiningMark;

    private static void CheckContent(DetectedFile file, SubmissionProfile profile, Action<IssueLevel, string, string> add)
    {
        if (file.Kind == FileKind.Empty)
        {
            add(IssueLevel.Error, "empty-file", Reasons.Empty);
            return;
        }
        if (profile.AllowedFormats.Count > 0 && !profile.AllowedFormats.Any(f => OutputFormatInfo.Kind(f) == file.Kind))
            add(IssueLevel.Error, "format-not-allowed", $"{Josa.Topic(KindInfo.Label(file.Kind))} 받지 않습니다. 받는 형식: {string.Join(", ", profile.AllowedFormats.Select(OutputFormatInfo.Label))}");
        else if (file.Kind == FileKind.Unknown) add(IssueLevel.Warning, "unreadable", file.RefusalReason ?? Reasons.Unknown);
        if (file.Length > profile.MaxBytesPerFile)
            add(IssueLevel.Error, "file-over-limit", $"{SizeText.Format(file.Length)}로 파일 하나의 한도 {SizeText.Format(profile.MaxBytesPerFile.Value)}를 넘습니다.");
        if (file.Encrypted) add(IssueLevel.Warning, "encrypted", "암호나 보안이 걸려 있어 받는 곳에서 열지 못할 수 있습니다.");
        if (file.Distribution) add(IssueLevel.Info, "distribution", "배포용 한글 문서입니다.");
        if (file.ExtensionMismatch) add(IssueLevel.Warning, IssueCodes.ExtensionMismatch, $"확장자와 달리 실제 내용은 {KindInfo.Label(file.Kind)}입니다. 올리지 못할 수 있습니다.");
    }
}
