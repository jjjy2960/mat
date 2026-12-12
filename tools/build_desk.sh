#!/usr/bin/env bash
# 전용 프로그램판(Tauri) 설치 파일 만들기 → dist/서가목록작성_전용프로그램_설치_<판>.exe
#   같은 HTML(src/서가목록작성.html)을 WebView2 창으로 띄우고, 자동 백업·바로 저장 폴더를 더한 판
# 필요: rust + x86_64-pc-windows-gnu 대상, mingw-w64, cargo-tauri(v2), makensis
set -euo pipefail
export LC_ALL=C.UTF-8
cd "$(dirname "$0")/.."
VER="$(tr -d ' \r\n' < app/VERSION)"            # 예: 2026-12-12-12
SEMVER="$(echo "$VER" | awk -F- '{printf "%d.%d%02d.%d", $1, $2, $3, $4}')"   # 2026.1212.12 (Windows 판 번호 형식)
node tools/build_app.js --check
# build.rs의 명령마다 창 권한(capabilities/default.json)에 allow-<명령>이 있는지 (없으면 Windows에서 "not allowed by ACL")
for c in $(grep -o '"[a-z_]*"' desktop/src-tauri/build.rs | tr -d '"'); do
  k="allow-${c//_/-}"; grep -q "\"$k\"" desktop/src-tauri/capabilities/default.json || { echo "✗ capabilities/default.json에 $k 없음"; exit 1; }
done
mkdir -p desktop/dist dist
cp src/서가목록작성.html desktop/dist/index.html
( cd desktop/src-tauri && cargo tauri build --target x86_64-pc-windows-gnu --bundles nsis --config "{\"version\":\"$SEMVER\"}" )
B="$(ls -t desktop/src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/*.exe | head -1)"
S="dist/서가목록작성_전용프로그램_설치_${VER}.exe"
cp "$B" "$S"
ls -la "$S"; sha256sum "$S"
