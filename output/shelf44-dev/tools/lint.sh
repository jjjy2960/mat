#!/usr/bin/env bash
# 앱 스크립트 조각(src/app)을 순서대로 이어 붙여 문법 검사와 ESLint를 돌립니다.
# 사용: bash tools/lint.sh   (저장소 루트의 node_modules에 eslint·globals가 있어야 함)
cd "$(dirname "$0")/.."
mkdir -p tools/.lint; J=tools/.lint/app.js; cat src/app/*.js > "$J"
node --check "$J" || exit 1
R="$(npx eslint --no-config-lookup -c tools/eslint.config.mjs "$J" 2>&1)"; code=$?
echo "$R" | grep -qE "problems?|^$" || { echo "$R" | tail -5; echo "ESLint 실행 실패"; exit 2; }
echo "$R" | grep -E "no-undef|no-unused-vars|problems?\b"
n=$(echo "$R" | grep -c "no-undef"); echo "정의되지 않은 이름: $n"; [ "$n" = 0 ]
