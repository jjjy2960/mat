using System.Security;
using DocConv.Core;
using ImageMagick;
using ImageMagick.Configuration;

namespace DocConv.Imaging;

/// <summary>ImageMagick을 안전하게 켠다: 필요한 형식만 허용, 외부 프로그램·인터넷·@파일 읽기 금지, 메모리 한도.</summary>
static class MagickSetup
{
    /// <summary>한 장의 최대 픽셀. A0 400dpi(약 2억 5천만)까지 받는다.</summary>
    public const long MaxPixels = 300_000_000;
    /// <summary>움직이는 이미지처럼 한꺼번에 읽어야 할 때 모든 장의 합.</summary>
    public const long MaxTotalPixels = 1_500_000_000;
    public const int MaxFrames = 3000;

    const string Coders =
        "JPEG,JPG,PJPEG,PNG,PNG8,PNG24,PNG48,WEBP,AVIF,HEIC,HEIF,BMP,BMP2,BMP3,DIB,GIF,GIF87,TIFF,TIF,TIFF64,JXL," +
        "JP2,J2K,J2C,JPC,PSD,PSB,SVG,RSVG,ICO,ICON,CUR,TGA,PCX,PNM,PPM,PGM,PBM,PAM,PFM,DDS,DXT1,DXT5,EXR,HDR,DCM," +
        "DNG,CR2,CR3,CRW,NEF,NRW,ARW,SR2,SRF,ORF,RAF,RW2,PEF,SRW,X3F,3FR,ERF,KDC,DCR,MRW,RAW,DCRAW,IIQ,MEF,MOS,RWL," +
        "ICC,ICM,EXIF,XMP,IPTC,8BIM,XC";

    static readonly Lazy<bool> Ready = new(Start);

    public static void Ensure() => _ = Ready.Value;

    static bool Start()
    {
        var config = ConfigurationFiles.Default;
        config.Delegates.Data = "<delegatemap></delegatemap>";
        config.Policy.Data = $$"""
            <policymap>
              <policy domain="delegate" rights="none" pattern="*"/>
              <policy domain="filter" rights="none" pattern="*"/>
              <policy domain="path" rights="none" pattern="@*"/>
              <policy domain="path" rights="none" pattern="|*"/>
              <policy domain="coder" rights="none" pattern="*"/>
              <policy domain="coder" rights="read|write" pattern="{{{Coders}}}"/>
            </policymap>
            """;
        // 메모리가 모자라면 풀어 놓은 그림을 여기에 쓴다. 갑자기 꺼져도 다음 시작 때 지워지는 작업 폴더를 쓴다.
        var folder = AppPaths.Default.CreateWorkFolder().Path;
        MagickNET.SetTempDirectory(folder);
        WriteFontConfig(folder);
        MagickNET.SetFontConfigDirectory(folder);
        MagickNET.Initialize(config, folder);
        AppDomain.CurrentDomain.ProcessExit += (_, _) => TryDelete(folder);

        var memory = (ulong)Math.Max(1L << 30, GC.GetGCMemoryInfo().TotalAvailableMemoryBytes);
        ResourceLimits.Memory = Math.Clamp(memory / 3, 1UL << 30, 6UL << 30);
        ResourceLimits.MaxMemoryRequest = 6UL << 30;
        ResourceLimits.Disk = 30UL << 30;
        ResourceLimits.Width = 65_535;
        ResourceLimits.Height = 65_535;
        ResourceLimits.ListLength = MaxFrames + 1;
        ResourceLimits.MaxProfileSize = 64UL << 20;
        return true;
    }

    /// <summary>SVG 글자는 fontconfig로 글꼴을 찾는다. 없는 글꼴은 내장 글꼴로 바꿔 네모가 나오지 않게 한다.</summary>
    static void WriteFontConfig(string folder)
    {
        var dirs = new[]
        {
            ImagingRuntime.FontDirectory,
            Environment.GetFolderPath(Environment.SpecialFolder.Fonts),
            "/usr/share/fonts",
        }.Where(d => !string.IsNullOrEmpty(d) && Directory.Exists(d)).Select(d => $"<dir>{SecurityElement.Escape(d)}</dir>");
        File.WriteAllText(Path.Combine(folder, "fonts.conf"), $"""
            <?xml version="1.0"?>
            <!DOCTYPE fontconfig SYSTEM "fonts.dtd">
            <fontconfig>
              {string.Concat(dirs)}
              <cachedir>{SecurityElement.Escape(Path.Combine(folder, "cache"))}</cachedir>
              <match target="pattern"><edit name="family" mode="append" binding="weak"><string>Malgun Gothic</string><string>NanumGothic</string></edit></match>
            </fontconfig>
            """);
    }

    static void TryDelete(string folder)
    {
        try { Directory.Delete(folder, true); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }
}
