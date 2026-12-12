#!/usr/bin/env bash
# 설치 파일 만들기 → dist/서가목록작성_설치_<판>.exe
#   프로그램(src/서가목록작성.html)이 안에 들어 있어, 실행하면 바로 설치됨 (관리자 권한·인터넷 필요 없음)
# 필요: makensis 3.x (apt install nsis), node
set -euo pipefail
export LC_ALL=C.UTF-8  # makensis가 한글 인수를 읽도록
cd "$(dirname "$0")/.."
VER="$(tr -d ' \r\n' < app/VERSION)"
node tools/build_app.js --check
mkdir -p dist
S="dist/서가목록작성_설치_${VER}.exe"
( cd installer && makensis -V2 -INPUTCHARSET UTF8 -DVER="$VER" -DOUT="../$S" -DAPP="../src/서가목록작성.html" setup.nsi )
ls -la "$S"
sha256sum "$S"
