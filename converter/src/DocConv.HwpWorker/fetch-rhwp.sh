#!/usr/bin/env bash
# rhwp(MIT)를 npm 저장소에서 받아 SHA-256을 확인하고 rhwp/ 폴더에 필요한 두 파일만 푼다.
# 쓰는 법: fetch-rhwp.sh [이미 받은 core-0.9.3.tgz]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
value() { sed -n '/^\[rhwp-core\]/,/^\[/s/^'"$1"' = //p' "$here/assets.lock"; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
archive="${1:-$work/core.tgz}"
[ $# -gt 0 ] || curl -fsSL --retry 3 -o "$archive" "$(value url)"
echo "$(value sha256)  $archive" | sha256sum -c --quiet
tar -xzf "$archive" -C "$work" package/rhwp.js package/rhwp_bg.wasm
mkdir -p "$here/rhwp"
mv "$work/package/rhwp.js" "$work/package/rhwp_bg.wasm" "$here/rhwp/"
echo "rhwp $(value version) 준비됨: $here/rhwp"
