#!/bin/bash
# 엔진·글꼴·설치 도구를 engine/cache에 받는다. 이미 있고 SHA-256이 맞으면 다시 받지 않는다.
# 쓰는 법: engine/fetch.sh [이름 ...]      이름은 engine/versions.lock의 [ ] 안
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
export DOTNET_CLI_TELEMETRY_OPTOUT=1
exec dotnet run --project "$here/../tools/PackTool" -c Release -- fetch "$here" "$here/cache" "$@"
