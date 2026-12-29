# 엔진 -> 시험 -> 게시 -> 한 폴더로 모으기 -> DLL 검사 -> 설치 파일(dist\). 윈도우용. 하는 일은 build_all.sh와 같다.
# 쓰는 법: powershell -ExecutionPolicy Bypass -File tools\build_all.ps1 [-SkipTests] [-KeepStage]
param([switch]$SkipTests, [switch]$KeepStage)
. "$PSScriptRoot/common.ps1"
Assert-Tool dotnet 'winget install Microsoft.DotNet.SDK.10'

$root = (Resolve-Path "$PSScriptRoot/..").Path
$clock = [Diagnostics.Stopwatch]::StartNew()
function Step([string]$Name) { Write-Host ("`n== {0} ({1}초)" -f $Name, [int]$clock.Elapsed.TotalSeconds) }
function Pack([string[]]$Arguments) { Invoke-Tool dotnet (@("$root/tools/PackTool/bin/Release/net10.0/PackTool.dll") + $Arguments) }

# src/DocConv.HwpWorker/fetch-rhwp.sh와 같은 일. curl과 tar는 윈도우 10부터 들어 있다. Git Bash의 tar는 C:를 다른 컴퓨터 이름으로 읽으므로 윈도우 것을 쓴다.
function Get-Rhwp {
    $worker = "$root/src/DocConv.HwpWorker"
    if (Test-Path "$worker/rhwp/rhwp_bg.wasm") { return }
    $lock = @{}; $section = ''
    foreach ($line in Get-Content "$worker/assets.lock" -Encoding UTF8) {
        if ($line -match '^\[(.+)\]') { $section = $Matches[1] }
        elseif ($section -eq 'rhwp-core' -and $line -match '^(\w+)\s*=\s*(.+?)\s*$') { $lock[$Matches[1]] = $Matches[2] }
    }
    New-Item -ItemType Directory -Force "$work/rhwp", "$worker/rhwp" | Out-Null
    Invoke-Tool "$env:SystemRoot\System32\curl.exe" @('-fsSL', '--retry', '3', '-o', "$work/rhwp/core.tgz", $lock.url)
    if ((Get-FileHash "$work/rhwp/core.tgz" -Algorithm SHA256).Hash -ne $lock.sha256) { throw 'rhwp의 SHA-256이 assets.lock과 다릅니다.' }
    Invoke-Tool "$env:SystemRoot\System32\tar.exe" @('-xzf', "$work/rhwp/core.tgz", '-C', "$work/rhwp", 'package/rhwp.js', 'package/rhwp_bg.wasm')
    Move-Item "$work/rhwp/package/rhwp.js", "$work/rhwp/package/rhwp_bg.wasm" "$worker/rhwp" -Force
}

$version = ([xml](Get-Content "$root/Directory.Build.props" -Raw -Encoding UTF8)).SelectSingleNode('//Version').InnerText
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw "Directory.Build.props의 Version이 잘못되었습니다: '$version'" }
$dist = "$root/dist"; $work = "$dist/work"; $stage = "$work/stage"; $setup = "$dist/DocConv-Setup-$version.exe"
foreach ($old in $work, $setup, "$setup.sha256") { if (Test-Path -LiteralPath $old) { Remove-Item -LiteralPath $old -Recurse -Force } }
New-Item -ItemType Directory -Force "$work/publish", $stage | Out-Null

try {
    Step '엔진'
    Invoke-Tool dotnet @('build', "$root/tools/PackTool", '-c', 'Release', '--nologo', '-v', 'q')
    if (-not (Test-Path "$root/engine/out/engine.json")) { & "$root/engine/fetch.ps1"; & "$root/engine/build_engine.ps1" }
    & "$root/engine/fetch.ps1" innosetup
    Get-Content "$root/engine/out/engine.json" -Encoding UTF8 | Out-Host

    Get-Rhwp

    # 엔진을 먼저 만들어야 qpdf를 찾고, HWP와 LibreOffice 시험을 건너뛰지 않는다
    if (-not $SkipTests) {
        Step '시험'
        $before = $env:DOCCONV_ENGINE
        $env:DOCCONV_ENGINE = "$root/engine/out"
        try { foreach ($p in Get-ChildItem "$root/tests/*/*.csproj", "$root/tools/PackTool.Tests/*.csproj") { Invoke-Tool dotnet @('test', $p.FullName, '--nologo') } }
        finally { $env:DOCCONV_ENGINE = $before }
    }

    Step '게시 (win-x64, 닷넷 포함)'
    $names = 'App', 'Cli', 'OfficeWorker', 'HwpWorker' # 앞의 것이 이긴다(merge)
    foreach ($name in $names) {
        Invoke-Tool dotnet @('publish', "$root/src/DocConv.$name", '-c', 'Release', '-r', 'win-x64', '--self-contained', 'true', '--nologo', '-v', 'q',
            '-p:PublishTrimmed=false', '-p:PublishSingleFile=false', '-p:DebugType=none', '-p:NuGetLockFilePath=obj/publish.lock.json',
            "-p:ApplicationIcon=$root/assets/app.ico", '-o', "$work/publish/$name")
    }

    Step '모으기'
    Pack (@('merge', $stage) + ($names | ForEach-Object { "$work/publish/$_" }))
    # HwpGate.dll은 32비트 gcc로 만든다. 윈도우에서는 리눅스에서 만든 것을 이 자리에 두면 된다(engine/README.md).
    $gate = "$root/native/HwpGate/bin/HwpGate.dll"
    if (Test-Path -LiteralPath $gate) { Copy-Item -LiteralPath $gate $stage } else { Write-Host "  주의: $gate 이(가) 없어 한글 자동 변환 승인 기능이 빠집니다." }
    Pack @('fill', $stage, "$root/engine/out/vcruntime")
    New-Item -ItemType Directory "$stage/engine" | Out-Null
    Get-ChildItem "$root/engine/out" | Where-Object Name -ne 'vcruntime' | ForEach-Object { Copy-Item -LiteralPath $_.FullName "$stage/engine" -Recurse }
    Copy-Item "$root/licenses" $stage -Recurse

    Step 'DLL 검사'
    Pack @('check', $stage, '--x86', 'HwpGate.dll')

    Step '설치 파일'
    $package = (Get-ChildItem "$root/engine/cache/tools.innosetup.*.nupkg" | Select-Object -First 1).FullName
    Copy-Item -LiteralPath $package "$work/inno.zip"
    Expand-Archive -LiteralPath "$work/inno.zip" -DestinationPath "$work/inno"
    # Inno Setup에는 역슬래시 경로만 준다
    $paths = "/DStage=$stage", "/DOutDir=$dist", "$root/installer/setup.iss" | ForEach-Object { $_.Substring(0, 1) + $_.Substring(1).Replace('/', '\') }
    Invoke-Tool "$work/inno/tools/ISCC.exe" (@('/Qp', "/DVersion=$version") + $paths)
    if (-not (Test-Path $setup)) { throw '설치 파일이 만들어지지 않았습니다.' }
    $hash = (Get-FileHash $setup -Algorithm SHA256).Hash.ToLowerInvariant()
    [IO.File]::WriteAllText("$setup.sha256", "$hash  $(Split-Path $setup -Leaf)`n")
    Write-Host "$setup`n$hash`n설치 파일 $([int]((Get-Item $setup).Length / 1MB)) MB, 모두 $([int]$clock.Elapsed.TotalSeconds)초"
}
finally {
    if (-not $KeepStage -and (Test-Path -LiteralPath $work)) { Remove-Item -LiteralPath $work -Recurse -Force }
}
