# engine\cache의 파일로 engine\out을 만든다. 먼저 engine\fetch.ps1.
# 필요: .NET SDK 10, 파이썬 3.10~3.14 (글꼴을 합칠 때만). MSI와 자바는 윈도우 기능과 받은 JDK로 처리한다.
# 쓰는 법: powershell -ExecutionPolicy Bypass -File engine\build_engine.ps1
. "$PSScriptRoot/../tools/common.ps1"
Assert-Tool dotnet 'winget install Microsoft.DotNet.SDK.10'
if (-not $env:PYTHON) {
    # 윈도우에는 스토어로 보내는 가짜 python.exe가 있어 실제로 돌려 본다. PowerShell 5.1에서는 오류 출력이 예외가 되므로 잠시 끈다.
    foreach ($name in 'python', 'py') {
        if (-not (Get-Command $name -ErrorAction SilentlyContinue)) { continue }
        $ErrorActionPreference = 'SilentlyContinue'
        $version = & $name -c 'import sys; print(sys.version_info[0] * 100 + sys.version_info[1])' 2>$null
        $ErrorActionPreference = 'Stop'
        if ($version -match '^\d+$' -and [int]$version -ge 310 -and [int]$version -le 314) { $env:PYTHON = $name; break }
    }
    if (-not $env:PYTHON) { throw '파이썬 3.10~3.14가 없습니다. 설치: winget install Python.Python.3.13 (설치한 뒤 새 창에서 다시)' }
}
Invoke-Tool dotnet @('run', '--project', "$PSScriptRoot/../tools/PackTool", '-c', 'Release', '--', 'engine', $PSScriptRoot, "$PSScriptRoot/cache", "$PSScriptRoot/out")
