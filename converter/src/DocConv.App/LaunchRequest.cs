using DocConv.Core;

namespace DocConv.App;

public enum LaunchAction { Open, Convert, Shrink, Edit }

/// <summary>실행할 때 받은 인자: [--convert pdf | --shrink | --edit] 파일...</summary>
public sealed record LaunchRequest(LaunchAction Action, OutputFormat Target, IReadOnlyList<string> Files)
{
    public static LaunchRequest Parse(IReadOnlyList<string> args)
    {
        var action = LaunchAction.Open;
        var target = OutputFormat.Pdf;
        var files = new List<string>();
        for (int i = 0; i < args.Count; i++)
            switch (args[i])
            {
                case "--convert":
                    action = LaunchAction.Convert;
                    if (i + 1 < args.Count && OutputFormatInfo.Parse(args[i + 1]) is { } t) { target = t; i++; }
                    break;
                case "--shrink": action = LaunchAction.Shrink; break;
                case "--edit": action = LaunchAction.Edit; break;
                default: files.Add(args[i]); break;
            }
        return new(action, target, files);
    }
}
