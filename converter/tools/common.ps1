# PowerShell 5.1과 7에서 함께 쓰는 함수. 다른 스크립트가 점(.)으로 불러 쓴다.
$ErrorActionPreference = 'Stop'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

# 외부 프로그램을 돌리고, 실패하면 멈춘다 (PowerShell 5.1은 종료 코드를 스스로 보지 않는다)
function Invoke-Tool([string]$Exe, [string[]]$Arguments) {
    & $Exe @Arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "실패했습니다 (종료 코드 $LASTEXITCODE): $Exe" }
}

function Assert-Tool([string]$Name, [string]$Hint) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) { throw "$Name 이(가) 없습니다. 설치: $Hint" }
}
