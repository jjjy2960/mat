namespace DocConv.Pdf;

/// <summary>결과를 임시 이름으로 쓰고, 끝까지 성공했을 때만 제 이름으로 바꾼다. 있는 파일은 덮어쓰지 않는다.</summary>
internal static class OutputFile
{
    public static T Create<T>(string output, Func<string, T> write)
    {
        output = Path.GetFullPath(output);
        if (File.Exists(output)) throw new PdfException("output-exists", "같은 이름의 결과 파일이 이미 있습니다.");
        var folder = Path.GetDirectoryName(output)!;
        Directory.CreateDirectory(folder);
        var temporary = Path.Combine(folder, $"dc-{Guid.NewGuid():N}.tmp");
        try
        {
            var result = write(temporary);
            File.Move(temporary, output, overwrite: false);
            return result;
        }
        finally { File.Delete(temporary); }
    }
}
