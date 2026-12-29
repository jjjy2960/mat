#!/bin/bash
# engine/cache의 파일로 engine/out을 만든다. 먼저 engine/fetch.sh.
# 필요: dotnet 10, msitools(msiinfo), 7z, jlink 21, python3 3.10~3.14(venv)
# 쓰는 법: engine/build_engine.sh [만들 폴더]
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
for tool in dotnet msiinfo 7z jlink python3; do
  command -v "$tool" >/dev/null || { echo "오류: $tool 이(가) 없습니다. (우분투: apt install msitools p7zip-full openjdk-21-jdk-headless python3-venv)" >&2; exit 1; }
done
export DOTNET_CLI_TELEMETRY_OPTOUT=1
exec dotnet run --project "$here/../tools/PackTool" -c Release -- engine "$here" "$here/cache" "${1:-$here/out}"
