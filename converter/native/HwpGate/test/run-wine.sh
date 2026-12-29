#!/bin/bash
# Wine에서 승인 DLL 시험. WINEPREFIX는 부르는 쪽에서 정하고, 만든 뒤 wineserver -w로 기다려 두어야 한다.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
"$here/../build.sh" "$work" >/dev/null
i686-w64-mingw32-gcc -std=c11 -Wall -Wextra -Werror -municode -finput-charset=UTF-8 -o "$work/gatetest.exe" "$here/gatetest.c"
win() { wine winepath -w "$1" | tr -d '\r'; }
# 영문 폴더에서는 ANSI 문자열도, 한글 폴더에서는 유니코드 문자열을 본다.
for job in job "작업 폴더"; do
    rm -rf "$work/root" && mkdir "$work/root"
    wine "$work/gatetest.exe" "$(win "$work/HwpGate.dll")" "$(win "$work/root")" "$job"
done
