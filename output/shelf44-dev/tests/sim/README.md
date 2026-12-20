# 시뮬레이션 실험 스크립트 (tests/sim)

회귀 시험(`run_all.sh`)과 따로, 필요할 때 손으로 돌리는 실험입니다. `run_all.sh`에는 넣지 않았습니다(오래 걸리고, 무작위라 매번 같은 결과를 보장하지 않음).
전체 회귀 시험이 도는 중에는 돌리지 않습니다. 실패는 `Error:`로 시작하는 줄로 찍힙니다. 임시 파일은 `tests/out/sim/`에 생깁니다(git 제외).

공통: 마지막 인자는 시험할 html의 **절대 경로**. 태블릿은 `DEV="Galaxy Tab S7+ landscape"`, 안 주면 PC(1440×900).

| 파일 | 하는 일 | 예 |
|---|---|---|
| `walk.js` | 기능을 무작위로 섞어 누르고 매 단계 자료 검사(`inv.js`) | `SEED=1 N=150 LAYER=field node walk.js <html>` |
| `ledger.js` | 대장을 불러온 조사에서 무작위 작업 뒤 엑셀을 내려받아 줄 수 검사(`xrows.py`) | `SEED=1 N=150 node ledger.js <html>` |
| `merge.js` | 두 기기가 따로 작업하고 서로 합치기를 되풀이, 두 기기 자료가 같은지 | `SEED=1 R=6 K=12 node merge.js <html>` |
| `reload.js` | 저장 직후 새로 고침·창 강제 닫기 | `MODE=kill T=14 node reload.js <html>` |
| `savefail.js` | 이 기기 저장이 실패할 때(안내·긴급 저장·자동 재시도·새로 고침 뒤 복구) | `node savefail.js <html>` |
| `savefail_profile.js` | 위와 같되 디스크에 남는 브라우저 프로필로 여러 번 | `N=16 node savefail_profile.js <html>` |
| `twotabs.js` | 같은 조사를 창 두 개로 열 때 | `node twotabs.js <html>` |
| `badfiles.js` | 깨진 작업 파일·대장 엑셀 불러오기 | `node badfiles.js <html>` |
| `othersurvey.js` | 다른 조사의 작업 파일을 합치려 할 때 | `node othersurvey.js <html>` |
| `shrink.js` | `walk.js`가 남긴 실패 기록을 가장 짧은 순서로 줄임 | 아래 |

## 앞 판과 나란히 비교
같은 씨앗으로 두 판을 돌려 끝 상태를 비교합니다. 다르면 그 차이가 의도한 변경인지 봅니다.
```
SEED=12 N=100 DUMP=/tmp/a.txt node walk.js <새 판>
SEED=12 N=100 DUMP=/tmp/b.txt node walk.js <앞 판>
diff /tmp/a.txt /tmp/b.txt
```

## 실패 순서 줄이기
```
SEED=23 N=150 LOGOUT=/tmp/fail.json node walk.js <html>     # 실패하면 거기까지의 순서를 기록
node shrink.js <html> /tmp/fail.json '오류 글의 일부'        # 같은 실패가 나는 가장 짧은 순서를 찾음
```
v72에서 일부러 버그를 심은 판으로 확인: 80단계 → 3단계(상자 담기 > 저장 > 고치기).
