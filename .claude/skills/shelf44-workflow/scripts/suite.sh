#!/usr/bin/env bash
# 전체 회귀 시험을 혼자 돌리고 결과만 요약합니다. 사용법: bash suite.sh <html 절대경로> <로그 경로>
# 약 20분(두 줄 동시, 느린 PC는 JOBS=1 로 약 40분). 도는 동안 빌드·다른 시험 금지. Bash 도구에서는 run_in_background 로 부르세요.
set -u
ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
F="${1:-$ROOT/output/Shelf44.html}"; LOG="${2:-/tmp/shelf44-suite.log}"
pgrep -f '^bash run_all\.sh' >/dev/null 2>&1 && { echo "이미 전체 시험이 돌고 있습니다"; exit 3; }
cd "$ROOT/output/shelf44-dev/tests" && LANG=C.UTF-8 LC_ALL=C.UTF-8 bash run_all.sh "$F" >"$LOG" 2>&1
echo "통과 $(grep -c '^통과' "$LOG")개"; grep -v '^통과' "$LOG" | grep -v '^$' | tail -15
