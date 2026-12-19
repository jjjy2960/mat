#!/usr/bin/env bash
# 새 터미널(맥·리눅스·WSL)에서 서가전수조사 프로그램을 빌드·시험할 준비를 한 번에 합니다.
# 사용: bash output/shelf44-dev/tools/setup.sh        (저장소 어디서 불러도 됨)
#       bash output/shelf44-dev/tools/setup.sh --check (설치 없이 확인만)
# 하는 일: Node 판 확인 → 저장소 루트에 eslint·globals·playwright 설치(없을 때만) → 크로미움 확인(없을 때만 설치)
#          → Python 3·openpyxl 확인(없을 때만 설치) → 앱 조각 문법 검사. 이미 있는 것은 건드리지 않습니다.
set -u
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$ROOT" || exit 1
CHECK=0; [ "${1:-}" = "--check" ] && CHECK=1
ok(){ echo "  [됨] $*"; }; no(){ echo "  [없음] $*"; FAIL=1; }; FAIL=0
echo "저장소: $ROOT"
# 1) Node 20.19 이상
if command -v node >/dev/null; then v=$(node -p 'process.versions.node')
  node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||a===20&&b>=19?0:1)' && ok "Node $v" || no "Node $v (20.19 이상 필요: https://nodejs.org)"
else no "Node (https://nodejs.org 에서 LTS 설치)"; fi
# 2) 개발 도구(eslint·globals·playwright) — 저장소 루트 package.json
if node -e 'require.resolve("eslint");require.resolve("globals");require.resolve("playwright");require.resolve("espree")' 2>/dev/null; then ok "eslint·globals·playwright"
elif [ $CHECK = 1 ]; then no "개발 도구 (npm install 필요)"
else echo "  개발 도구 설치 중…"; npm install --no-audit --no-fund && ok "개발 도구 설치" || no "npm install 실패"; fi
# 3) 크로미움 — 이미 쓸 수 있으면 설치하지 않음(다른 판을 깔면 기존 브라우저를 못 찾을 수 있음)
if node -e 'require("playwright").chromium.launch().then(b=>b.close()).catch(()=>process.exit(1))' 2>/dev/null; then ok "크로미움 실행"
elif [ $CHECK = 1 ]; then no "크로미움 (npx playwright install chromium 필요)"
else echo "  크로미움 설치 중…"; npx playwright install chromium && ok "크로미움 설치" || no "크로미움 설치 실패"; fi
# 4) Python 3 + openpyxl (엑셀 내용 검사 시험)
PY=""; for c in "${PYTHON:-}" python3 python; do [ -n "$c" ] && command -v "$c" >/dev/null && "$c" -c 'import sys;sys.exit(0 if sys.version_info[0]==3 else 1)' 2>/dev/null && { PY=$c; break; }; done
if [ -z "$PY" ]; then no "Python 3"
elif "$PY" -c 'import openpyxl' 2>/dev/null; then ok "Python 3 · openpyxl"
elif [ $CHECK = 1 ]; then no "openpyxl ($PY -m pip install --user openpyxl 필요)"
else "$PY" -m pip install --user openpyxl && ok "openpyxl 설치" || no "openpyxl 설치 실패"; fi
# 5) 앱 조각 문법 검사(빌드는 하지 않음 — 빌드·관문은 .claude/skills/shelf44-workflow/scripts/gate.sh)
T="$(mktemp -d)/app.js"; cat output/shelf44-dev/src/app/*.js > "$T"; node --check "$T" 2>/dev/null && ok "앱 조각 문법" || no "앱 조각 문법 오류"; rm -rf "$(dirname "$T")"
echo
if [ $FAIL = 0 ]; then echo "준비 끝. 다음: bash .claude/skills/shelf44-workflow/scripts/gate.sh (빌드·검사), 전체 시험은 scripts/suite.sh"; else echo "위 [없음] 항목을 해결한 뒤 다시 실행하세요."; exit 1; fi
