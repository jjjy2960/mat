#!/bin/bash
# 이미 풀어 놓은 LibreOffice 폴더를 engine/trim.list대로 줄인다. (build_engine.sh는 꺼낼 때부터 빼므로 이것이 필요 없다)
# 쓰는 법: engine/trim_lo.sh <program·share가 들어 있는 폴더>
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
[ $# -eq 1 ] || { sed -n 2,3p "$0"; exit 2; }
export DOTNET_CLI_TELEMETRY_OPTOUT=1
exec dotnet run --project "$here/../tools/PackTool" -c Release -- trim "$here/trim.list" "$1"
