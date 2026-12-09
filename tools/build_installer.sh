#!/usr/bin/env bash
# 설치 파일 2개 만들기 → dist/
#   서가목록작성_작업자설치_<판>.exe  (작업자 노트북, 모두 같은 파일)
#   서가목록작성_관리자설치_<판>.exe  (관리자 PC 한 대: 관리자 도구 + 원본 + 위 작업자 설치 파일 + 매뉴얼)
#   서가목록작성_단독설치_<판>.exe    (관리자·허가 없이 혼자 쓰는 설치판: 원본이 안에 들어 있음)
# 필요: makensis 3.x (apt install nsis), node
set -euo pipefail
export LC_ALL=C.UTF-8  # makensis가 한글 인수를 읽도록
cd "$(dirname "$0")/.."
VER="$(tr -d ' \r\n' < app/VERSION)"
node tools/build_app.js --check
for f in src/관리자도구.html docs/manual/관리자_매뉴얼.pdf docs/현장_사용안내.pdf; do
  [ -f "$f" ] || { echo "없음: $f" >&2; exit 1; }
done
grep -q "판 ${VER}\|${VER}" src/관리자도구.html || { echo "관리자도구.html 판이 ${VER}가 아닙니다" >&2; exit 1; }

STAGE="$(mktemp -d)"; trap 'rm -rf "$STAGE"' EXIT
mkdir -p dist "$STAGE/files"
W="dist/서가목록작성_작업자설치_${VER}.exe"
A="dist/서가목록작성_관리자설치_${VER}.exe"

( cd installer && makensis -V2 -INPUTCHARSET UTF8 -DVER="$VER" -DOUT="../$W" worker.nsi )

cp src/관리자도구.html "$STAGE/admin.html"
cp src/서가목록작성.html "$STAGE/files/서가목록작성(원본)_${VER}.html"
cp "$W" "$STAGE/files/"
cp docs/manual/관리자_매뉴얼.pdf docs/현장_사용안내.pdf "$STAGE/files/"
( cd installer && makensis -V2 -INPUTCHARSET UTF8 -DVER="$VER" -DOUT="../$A" -DSTAGE="$STAGE" admin.nsi )

S="dist/서가목록작성_단독설치_${VER}.exe"
( cd installer && makensis -V2 -INPUTCHARSET UTF8 -DVER="$VER" -DOUT="../$S" -DAPP="../src/서가목록작성.html" solo.nsi )

ls -la dist/*"${VER}".exe
sha256sum dist/*"${VER}".exe
