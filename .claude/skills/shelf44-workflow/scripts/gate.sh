#!/usr/bin/env bash
# Shelf44 빌드 + 검사 관문. 사용법: bash gate.sh [--out <html 경로>]
# 전체 회귀 시험이 도는 중이면 빌드하지 않습니다(시험 중인 Shelf44.html을 덮어쓰기 때문).
set -u
ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
DEV="$ROOT/output/shelf44-dev"
if pgrep -f '^bash run_all\.sh' >/dev/null 2>&1 && [ "${1:-}" != "--out" ]; then
  echo "중지: 전체 회귀 시험(run_all.sh)이 돌고 있습니다. 끝난 뒤 빌드하거나 --out <다른 경로>로 따로 빌드하세요."; exit 3
fi
cd "$DEV" || exit 2
node build.js "$@" || { echo "실패: 빌드"; exit 1; }
L="$(bash tools/lint.sh 2>&1 | tail -1)"; echo "$L"
I="$(node tools/idcheck.js 2>&1 | tail -1)"; echo "$I"
echo "$L" | grep -q "정의되지 않은 이름: 0" || { echo "실패: lint"; exit 1; }
echo "$I" | grep -q "바로 쓰는 곳: 0" || { echo "실패: idcheck"; exit 1; }
echo "관문 통과"
