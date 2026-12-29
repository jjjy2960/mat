#!/bin/bash
# 한글·오피스 작업자를 Wine에서 이어 시험한다(약 1분). 진짜 한글을 대신하지는 못한다.
# WINEPREFIX는 이 시험만 쓰는 새 폴더여야 하고, 만든 뒤 wineserver -w로 기다려 두어야 한다. 화면(DISPLAY 또는 xvfb-run)이 필요하다.
# 먼저 만들어 둘 것(환경이 달라 따로 한다):
#   dotnet publish src/DocConv.OfficeWorker -c Release -r win-x64 --self-contained -o <준비>/worker
#   dotnet publish tests/DocConv.Documents.Tests/wine/WineCheck -c Release -r win-x64 --self-contained -o <준비>/check
# 쓰는 법: run.sh <준비 폴더> [윈도우용 엔진 폴더]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
ready=$(cd "$1" && pwd)
"$here/../../../native/HwpGate/build.sh" "$ready/bin" >/dev/null
i686-w64-mingw32-g++ -std=c++17 -O1 -municode -mwindows -static -o "$ready/bin/Hwp.exe" "$here/mockhwp.cpp" -lole32 -loleaut32 -luuid
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
win() { wine winepath -w "$1" | tr -d '\r'; }
wine "$ready/bin/Hwp.exe" -regserver
wine "$ready/check/DocConv.Documents.Tests.exe" "$(win "$ready/worker/DocConv.OfficeWorker.exe")" "$(win "$ready/bin/HwpGate.dll")" "$(win "$work")" ${2:+"$(win "$2")"}
