# 엔진·글꼴·설치 도구를 engine\cache에 받는다. 이미 있고 SHA-256이 맞으면 다시 받지 않는다.
# 쓰는 법: powershell -ExecutionPolicy Bypass -File engine\fetch.ps1 [이름 ...]
. "$PSScriptRoot/../tools/common.ps1"
Assert-Tool dotnet 'winget install Microsoft.DotNet.SDK.10'
Invoke-Tool dotnet (@('run', '--project', "$PSScriptRoot/../tools/PackTool", '-c', 'Release', '--', 'fetch', $PSScriptRoot, "$PSScriptRoot/cache") + $args)
