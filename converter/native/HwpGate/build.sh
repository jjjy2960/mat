#!/bin/bash
# 32비트 승인 DLL 만들기. 쓰는 법: build.sh [결과 폴더]
# 필요한 것: i686-w64-mingw32-gcc (데비안 gcc-mingw-w64-i686)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
out=${1:-$here/bin}
mkdir -p "$out"
flags=(-std=c11 -Os -Wall -Wextra -Werror -s -static-libgcc -Wl,--dynamicbase,--nxcompat,--no-seh,--no-insert-timestamp)
# --kill-at: 이름을 _IsAccessiblePath@16이 아니라 IsAccessiblePath로 내보낸다. 한글이 그 이름으로 찾는다.
i686-w64-mingw32-gcc "${flags[@]}" -shared -Wl,--kill-at -o "$out/HwpGate.dll" "$here/HwpGate.c"
# grep -q는 먼저 끝나 objdump가 가끔 오류로 끝나므로(pipefail) 쓰지 않는다.
i686-w64-mingw32-objdump -p "$out/HwpGate.dll" | grep -E '\sIsAccessiblePath\s*$' >/dev/null || { echo "내보낸 이름이 다릅니다" >&2; exit 1; }
echo "$out/HwpGate.dll"
