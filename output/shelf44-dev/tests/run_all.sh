#!/usr/bin/env bash
# Shelf44.html 회귀 시험 묶음. 사용법: bash run_all.sh [검사할 html 경로]
# 필요: node, playwright(크로미움 포함). 결과 파일·다운로드는 tests/out/ 에 저장됩니다.
cd "$(dirname "$0")"
[ "$(uname)" = Linux ] && export LANG=C.UTF-8 LC_ALL=C.UTF-8   # 12-15R30: 한글 파일 이름이 "download"로 바뀌지 않게(시험 환경에 UTF-8 로캘이 없으면 크로미움이 이름을 버림)
F="$(node -e 'console.log(require("path").resolve(process.argv[1]))' "${1:-../../Shelf44.html}")"   # v38: 옛 맥에는 realpath 없음
[ -f "$F" ] || { echo "검사할 파일이 없습니다: $F"; exit 2; }
T="$PWD"; mkdir -p out/dl; rm -f out/dl/*
R15="01-01,01-02,01-03,02-01,02-02,03-01,04-01,05-01,06-01,07-01,08-01,09-01,10-01,11-01,12-01"
fail=0
run(){ # 이름, 명령...
  local name="$1"; shift
  case "$name" in t_monkey*) if [ -n "$QUICK" ]; then echo "건너뜀  $name  (QUICK=1)"; return; fi;; esac  # 빠른 묶음: 단추 전부 누르기(약 4.5분)는 뺌
  local t0=$SECONDS
  local log="out/$name.log"
  local lim=600; case "$name" in t_monkey*|t_allx*) lim=1200;; esac   # v38: 느린 PC에서 긴 시험이 잘리지 않게
  node to.js $lim "$@" >"$log" 2>&1; local rc=$?   # v38: GNU timeout 대신 node(맥·윈도 공통)
  if grep -q "^RETRY:" "$log"; then cp "$log" "$log.retry1"; node to.js $lim "$@" >"$log" 2>&1; rc=$?; fi  # 브라우저 환경 문제로 표시한 시험만 한 번 더
  # v38: 종료 코드가 0이 아니거나(시간 초과 124·강제 종료 137 포함) 기록이 비면 실패로 셈
  if [ "$rc" -ne 0 ] || [ ! -s "$log" ] || grep -qE "command not found|^TIMEOUT:|^RETRY:|SCRIPT ERROR|Error:|TimeoutError|triggerUncaughtException|→ 오류|errs \[.+\]|errors \[ *'|오류 \[.+\]|\"errs\":\[\"|^ *BAD |^실패 [0-9]" "$log"; then echo "실패  $name  (out/$name.log)"; fail=1; else echo "통과  $name  $((SECONDS-t0))s"; fi
}
lane_a(){
# 도면(서가 도면 탭)
run studio_levels      node studio_pc.js "$F" "01-01,01-02,01-03,02-01" "$T/s14.js"   # 단수 자동 변경 없음, 탭 유지
run studio_angles      node studio_pc.js "$F" "01-01,01-02,01-03,02-01,02-02,03-01" "$T/s3.js"
run studio_drag        node studio_pc.js "$F" "$R15" "$T/s18.js"                    # 끌기·칸 조회
run studio_room        node studio_pc.js "$F" "$R15" "$T/s17.js"                    # 공간 설정·이동 버튼
run studio_kan_terms  node studio_pc.js "$F" "01-01,01-02,01-03,02-01" "$T/s23.js"   # 칸 용어
run studio_relabel     node studio_pc.js "$F" "01-01,01-02,01-03,02-01,03-01,06-01,11-01" "$T/s22.js"   # 정면도 칸 번호 바꾸기
run studio_rotate_dup  node studio_pc.js "$F" "01-01,01-02,01-03,02-01,02-02,03-01,04-01,05-01,06-01,07-01" "$T/s21.js"
DEV="Galaxy Tab S4" run studio_touch  node studio_dev.js "$F" "01-01,01-02,01-03,02-01,02-02,03-01,04-01" "$T/s19.js"
DEV="Galaxy Tab S4" run studio_levelin node studio_dev.js "$F" "01-01,01-03,02-01" "$T/s12.js"
DEV="iPhone 13"     run studio_phone   node studio_dev.js "$F" "01-01,01-03,02-01" "$T/s9.js"
run draw_tab_devices   node smoke_draw.js "$F"
# 9개 탭 기기별 점검
for d in "" "iPad (gen 7)" "Galaxy Tab S4" "iPhone 13"; do n="smoke_${d:-PC}"; DEV="$d" run "${n// /_}" node smoke2.js "$F"; done
# 탭별 기능
for t in t_input t_tidy t_out t_hub t_rest t_check t_sort t_tidysort t_outsplit t_a11y t_map t_skip; do run "$t" node "$t.js" "$F"; done
printf 'hello this is not json' > out/dl/bad_note.txt
[ -f out/dl/zip_download ] && run t_zipnoext node t_zipnoext.js "$F" "$T/out/dl/zip_download" "$T/out/dl/bad_note.txt"
DEV="iPhone 13" run t_sort_phone node t_sort_dev.js "$F"   # 대장 정렬 (휴대폰, 간편 작업 끈 상태)
run t_quickwins node t_quickwins.js "$F"
run t_layer node t_layer.js "$F"   # 두 층 구조
run t_tools node t_tools.js "$F"   # 작업 도구 5묶음·고급·찾기
run t_board node t_board.js "$F"   # 작업 현황 현황판
DEV="iPhone 13" run t_board_phone node t_board.js "$F"
run t_bulk node t_bulk.js "$F"   # 양식·서가 칸 수 한꺼번에
run t_outcards node t_outcards.js "$F"   # 출력 카드
DEV="iPhone 13" run t_outcards_phone node t_outcards.js "$F"
run t_syn            node t_syn.js "$F"                     # 12-15R1 동의어 추천(실제형 제목·경고·승인)
run t_dmerge         node t_dmerge.js "$F"                  # 12-15R2 부서 통합
DEV="iPhone 13" run t_dmerge_phone node t_dmerge.js "$F"
run t_lock           node t_lock.js "$F"                    # v23 모드 잠금(PIN) 제거 확인
DEV="iPhone 13" run t_lock_phone node t_lock.js "$F"
run t_save           node t_save.js "$F"                    # 12-15R4 저장 상태·이력 입구·상자
DEV="iPhone 13" run t_save_phone node t_save.js "$F"
run t_ask61          node t_ask61.js "$F"                   # 12-15R5 앱 안 확인 창
DEV="iPhone 13" run t_ask61_phone node t_ask61.js "$F"
run t_dialog         node t_dialog.js "$F"                  # 12-15R6 창 방식 통일(#modal=dialog)
DEV="iPhone 13" run t_dialog_phone node t_dialog.js "$F"
run t_csv            node t_csv.js "$F"                     # 12-15R6 CSV 내보내기
# v86: 뺌(기기만 바꾼 같은 계산, 화면 검사 없음) DEV="iPhone 13" run t_csv_phone node t_csv.js "$F"
run t_xlsx           node t_xlsx.js "$F"                    # v13 엑셀 엄격 검사(특이 글자, 종합보고서·관리자 보고서·목록대장)
N=6000 run t_xlsx_big node t_xlsx.js "$F"                   # 대용량 작성기 경로
run t_v16            node t_v16.js "$F"                     # v16 안정성(F1~F4)·정리·밤 화면
run t_v18            node t_v18.js "$F"                     # v18 안정성(F7: IDB 없는 브라우저의 깨진 자료 보호)
run t_v18b           node t_v18b.js "$F"                    # v18 복구 지점 창 하나
run t_v19            node t_v19.js "$F"                     # v19 서고 도면을 작업 파일에
run t_loss19          node t_loss19.js "$F"                  # v19 저장 직후 새로고침·목록대장 빠짐 없음
run t_exp19           node t_exp19.js "$F"                   # v19 내보내기 모음
run t_allx            node t_allx.js "$F"                    # v20 모든 엑셀·CSV 까다로운 자료·LibreOffice 열기
run t_v20             node t_v20.js "$F"                     # v20 개인정보 경고·내보내기 전 확인
run t_v21             node t_v21.js "$F"                     # v21 서가 글자 범위·서가 완료 때 실물 철 수·일일 보고 작업량
run t_v22 node t_v22.js "$F"   # 12-15R27 v22 심층 리뷰 수정
run t_v23 node t_v23.js "$F"   # 12-15R28 PIN 제거·대장 철 포함·첫 현장 시뮬레이션 수정
run t_contrast node t_contrast.js "$F"   # 12-15R30 낮·다크·고대비 모든 탭 글자 대비(탭 S7+ 가로)
run t_contrast_pc env DEV="Desktop Chrome" node t_contrast.js "$F"
run t_due26 node t_due26.js "$F"   # 12-15R31 보존기간 경과 명단(카드·대상·미리보기·엑셀·CSV)
# v86: 뺌(기기만 바꾼 같은 계산, 화면 검사 없음) run t_field30 node t_field30.js "$F"   # v30 참여 파일·서가 옮기기·입력자 확인·저장 권유
DEV="Galaxy Tab S7+ landscape" run t_field30_tab node t_field30.js "$F"
run t_input32 node t_input32.js "$F"   # v32 서가 번호 맞춤·다음 권 취소·고친 뒤 원래 서가
run t_ledger32 node t_ledger32.js "$F"   # v32 대장: 글자 대장·건명·합계, 시트 고르기, 연도 모양, 지난 대장외 줄
run t_toast32 node t_toast32.js "$F"   # v32 창이 떠 있을 때 알림이 창 위에, 되돌리기 눌림
DEV="iPhone 13" run t_toast32_phone node t_toast32.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_density32_tab node t_density32.js "$F"   # v32 목록 정리 표 밀도·첫 칸 누름
DEV="Galaxy Tab S7+" run t_density32_tabp node t_density32.js "$F"
run t_perf32 node t_perf32.js "$F"   # v32 기준표가 클 때 목록 정리 저장 속도
run t_share32 node t_share32.js "$F"   # v32 저장 뒤 [보내기](파일 공유), 배터리 15% 이하 저장 권유
run t_merge33 node t_merge33.js "$F"   # v33 첫 합치기: 한쪽만 고친 칸은 충돌 아님, 양쪽 다 고친 칸만 충돌
run t_v34 node t_v34.js "$F"   # v34 칸 순서·Enter 표시·안내 줄 3철만(다시 열어도)
run t_skin34 node t_skin34.js "$F"   # v34 색을 고른 적 없는 기기는 기기 설정 따름
run t_pal34 node t_pal34.js "$F"   # v34 찾기(Ctrl+K)에 화면·작업 도구, 초성, 최근 5개
run t_next34 node t_next34.js "$F"   # v34 [다음 서가]: 끝낸·다른 사람 배정 건너뜀, 내 배정 먼저
run t_kc34 node t_kc34.js "$F"   # 목록 정리 표 키보드 이동(있던 기능 지키기)
DEV="Galaxy Tab S7+" run t_v34_tp node t_v34.js "$F"   # 세로: 알림 하나·저장 단추 위, 서가 줄 하나
DEV="Galaxy Tab S7+ landscape" run t_v34_tl node t_v34.js "$F"
DEV="iPhone 13" run t_v34_ph node t_v34.js "$F"   # 휴대폰: 도구 묶음은 [도구] 안
DEV="Galaxy Tab S7+ split half" run t_v34_sh node t_v34.js "$F"   # 가로 반쪽 분할(560px) → 휴대폰 화면
DEV="Galaxy Tab S7+ split 2/3" run t_v34_s2 node t_v34.js "$F"   # 가로 3분의 2 분할(750px) → 세로 화면처럼 한 칸
# v86: 뺌(기기만 바꾼 같은 계산, 화면 검사 없음) run t_guard29 node t_guard29.js "$F"   # v29 현장 변수 안전장치
DEV="Galaxy Tab S7+ landscape" run t_guard29_tab node t_guard29.js "$F"
run t_next28 node t_next28.js "$F"   # v28 다음 단추
run t_tabs27 node t_tabs27.js "$F"   # v27 탭 나누기·겹치는 단추 삭제
DEV="Galaxy Tab S7+ landscape" run t_tabs27_tab node t_tabs27.js "$F"
DEV="iPhone 13" run t_tabs27_phone node t_tabs27.js "$F"
run t_draw28 node t_draw28.js "$F"   # v28 서가 도면 보기/편집, 서가 이동 겹치는 단추
DEV="Galaxy Tab S7+" run t_draw28_tabp node t_draw28.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_draw28_tab node t_draw28.js "$F"
DEV="iPhone 13" run t_draw28_phone node t_draw28.js "$F"
run t_memo           node t_memo.js "$F"                    # 12-15R7 계산 결과 기억(memoV)이 고친 뒤 새로 계산되는지
}
lane_b(){
run t_roundtrip      node t_roundtrip.js "$F"               # 12-15R8 특수 글자 제목 입력→작업 파일→다른 기기→대장 xlsx 왕복
run t_ux8            node t_ux8.js "$F"                     # 12-15R8 겹치는 단추 정리
DEV="iPhone SE" run t_ux8_phone node t_ux8.js "$F"
DEV="iPad (gen 7)" run t_ux8_tablet node t_ux8.js "$F"
run t_entry8         node t_entry8.js "$F"                  # 12-15R9 두 자리 연도·이어받은 칸 전체 선택·다음 해/다음 권·최근 제목
DEV="iPhone SE" run t_entry8_phone node t_entry8.js "$F"
run t_klm8           node t_klm8.js "$F"                    # 12-15R9 30철 키보드 입력: 키 수, 저장값, 누를 때 칸 밀림
DEV="iPhone 13" run t_klm8_phone node t_klm8.js "$F"
run t_entry10        node t_entry10.js "$F"                 # 12-15R10 입력 간편화 10가지(기록·노란 표시·핀·표시·제안·묶음·한 줄·여러 철·검토 표)
# v86: 뺌(기기만 바꾼 같은 계산, 화면 검사 없음) DEV="iPhone 13" run t_entry10_phone node t_entry10.js "$F"
run t_tablet         node t_tablet.js "$F"                  # 12-15R11 태블릿 세로(전환·아래 고정 저장)·가로(두 칸·번호 줄 고정)·돌리기
DEV="iPad (gen 7)" run t_tablet_ipad node t_tablet.js "$F"
DEV="Galaxy Tab S7+" run t_tablet_s7 node t_tablet.js "$F"   # 12-15R12 갤럭시 탭 S7+ 기준
DEV="Galaxy Tab S7+ landscape" run t_klm8_tablet node t_klm8.js "$F"
run t_kb14 node t_kb14.js "$F"
run t_frame15 node t_frame15.js "$F"   # v11 태블릿 가로 왼쪽 레일·띠 합치기
run t_frame16       node t_frame16.js "$F"                 # 12-15R17 v12 태블릿 위 띠 정리(가로)
DEV="Galaxy Tab S7+" run t_frame16_p node t_frame16.js "$F"   # 세로
run reload_pc node reload.js "$F"
run t_v35 node t_v35.js "$F"   # v35 조사 만들기·모드 뒤 안내·서가 번호 모양·다음 칸/서가·끝낸 서가 늦은 철·남은 라벨·준비 두 줄·같은 이름 다른 조사
DEV="Galaxy Tab S7+" run t_v35_tp node t_v35.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v35_tl node t_v35.js "$F"
DEV="iPhone 13" run t_v35_ph node t_v35.js "$F"
run t_v36 node t_v36.js "$F"   # v36 글자 크기 3단계·알림 시간·쉬운 칸 이름·남은 서가·다른 기기 합친 때·표본 검수 그날 입력분
DEV="Galaxy Tab S7+ landscape" run t_v36_tl node t_v36.js "$F"
DEV="Galaxy Tab S7+ landscape 130%" run t_v36_l130 node t_v36.js "$F"
DEV="Galaxy Tab S7+ portrait 150%" run t_v36_p150 node t_v36.js "$F"
run t_v37 node t_v37.js "$F"   # v37 전수 점검 버그 재현·디자인 개선·남은 기간 어림
DEV="Galaxy Tab S7+ landscape" run t_v37_tl node t_v37.js "$F"
run t_v38 node t_v38.js "$F"   # v38 심층 리뷰 수정 확인(바뀐 것 수·기기 점검·두 자리 연도 범위·통합 규칙 고리·지움 충돌·모두 지우기)
run t_v39 node t_v39.js "$F"   # v39 심층 리뷰 수정 확인(창 Enter 확인·코드/양식 되돌리기·현장 가져오기 막음·변경분 ZIP·보관본 지우기·건너뛰기 확인·서가 번호)
run t_v40 node t_v40.js "$F"   # v40 처음 쓰는 작업자(입력자 알림 색·빈 목록 3단계 안내·주의 표시 !)
run t_v41 node t_v41.js "$F"   # v41 5만 철 시뮬레이션 수정(사본 Blob·같은 기호 두 기기·서가 실물 수 시각·연도/보존기간 검사·엑셀 _x·저장 경고 위치·같은 철 알림·단위과제 Enter·빈 폼 연타)
run t_v42 node t_v42.js "$F"   # v42 추가 기능(제목·부서 자동완성, 서가 밀림, 재개 카드, 건너뛴 번호, 남은 서가 모름)·3D 도면(맞춤, 칸에서 바로 입력)
run t_v43 node t_v43.js "$F"   # v43 검수 화면(합격 판정 ISO 2859-1, 입력자 강화, 다시 입력 검수, 실물→목록 표본)
run t_v43d node t_v43d.js "$F"   # v43 3D 도면(태블릿 옆 패널: 서가 목록·찾기·마감 색·칸 강조)
run t_v44 node t_v44.js "$F"   # v44: 공유 폴더 30분 백업 3칸·태블릿 보내기 알림·휴대폰 옛 찾기 숨김
run t_v45 node t_v45.js "$F"   # v45: 공유 폴더 백업 요일 칸(_매일_월~일) 최근 7일
run t_v46 node t_v46.js "$F"   # v46: 설정 한곳(CFG) 값을 바꾸면 백업·알림·검수 기본값이 따라 바뀜
run t_v47 node t_v47.js "$F"   # v47: 공유 폴더 한 파일씩 합치기(결과 같음), 복구 지점 크기 한도, 큰 조사 경고 CFG
run t_v48 node t_v48.js "$F"   # v48: 납품 전 검사 막는/알리는 사유·일괄 확정·일괄 승인, 서가 검토 빠른 고르기, 제목 찾아 바꾸기, 약한 중복 후보, 화면 낱말
run t_v49 node t_v49.js "$F"   # v49: 보존기간 경과 → 평가심의 흐름
run t_v50 node t_v50.js "$F"   # v50: 해마다 재조사 연속 없음 명단, 이관목록 열 양식 저장·다시 쓰기
run t_v51 node t_v51.js "$F"   # v51: 기관 종류 미리 정하기(이관목록 기본 열·연속 없음 기준·더 보기 펼침)
run t_v52 node t_v52.js "$F"   # v52: 여러 조사 합계(보관 요약·합계 표·엑셀·옛 보관본 다시 세기)
run t_v53 node t_v53.js "$F"   # v53: 탭별 기능 전수 검토(등록률·기준표 붙여넣기·번호대 배정·라벨 번호·도면 13칸·L 기호·입력 수)
run t_v54 node t_v54.js "$F"   # v54: 도면 단수=등록 칸 수, 찾기로 서가 번호
run t_v55 node t_v55.js "$F"   # v55: [입력] 집중 검토(서가 이동 번호·다음 번호·알림 유지·보존기간 덮어쓰기·서가 바꾸기 뒤 가져가기)
run t_v56 node t_v56.js "$F"   # v56: [입력] 2차(되돌리기 때 앞 철 권호·손으로 친 번호 유지·조합 중 저장·빈 상자 번호·초안 번호로 바꾸기)
run t_v57 node t_v57.js "$F"   # v57: [서가 도면] 번호 없음 칸 입력·방향 바꾼 뒤 직접 지정·저장 안 한 도면 닫기·묶음 밀림 때 옛 랙 물려받기
run t_v58 node t_v58.js "$F"   # v58: [출력] CSV 서가 번호·권호가 날짜로 바뀌지 않게, 실과 통일 뒤 내보내기 부서명, 엑셀 글자 칸 텍스트 서식
run t_v59 node t_v59.js "$F"   # v59: [서가·칸 만들기] 처음 값 A~J, 알파벳 서가 도면 자동 묶음·직접 묶음
run t_v60 node t_v60.js "$F"   # v60: 보존상자 표지 별표 6 항목·9×7.5cm 6개·포장 상자 섞임 알림·정수점검서(별지 7호) 시트
run t_v61 node t_v61.js "$F"   # v61: 대장 점검 — 2019년 연도 대장 거짓 차이, 이어서 불러올 때 상태·정정값 되살림
run t_v62 node t_v62.js "$F"   # v62: 시작 메뉴·작업 도구 — 현장 [고치기], 지우기 경고, 대장 점검 상태 비움, 보관 조사 사본, 현장용 도구만, 없는 도구 안내, 구역 해제
run t_v63 node t_v63.js "$F"   # v63: 새 상자 번호 — 기기 둘 이상이면 기기 기호(B-001), 구역 상자 범위 안, 같은 번호 합치기 알림
run t_v64 node t_v64.js "$F"   # v64: 상태 진단에 납품 전 검사 합침, 찾아 바꾸기(제목·부서·과제·비고), 작업 파일 회수 현황, 이관목록에 양식의 다른 칸, 대장 결과 칸 차수
run t_v65 node t_v65.js "$F"   # v65: 새로 만든 서가가 합칠 때 다른 기기 완료·실물 수·승인을 지우던 것, 두 면 서가 배정, 전각 숫자, 붙여넣기 정리, 읽기 전용 막이, 출력 공통 칸
run t_crash65 node t_crash65.js "$F"   # v65 보호 확인: 저장 도중 앱이 강제로 꺼져도 고친 내용이 남음(재발 막기 시험 아님)
run t_print65 node t_print65.js "$F"   # v65: 한 장 고정 인쇄 양식이 넘치면 잘리던 것(일일 작업 보고·표본 검수표) → 이어지는 쪽·쪽 번호
run t_xls65 node t_xls65.js "$F"   # v65: 이관목록 다른 칸 앞자리 0(0012) 보존, 회수 현황·이관목록 엑셀 전수 검사기
run t_v66 node t_v66.js "$F"   # v66: 결재란 이름 고치기, 기준표 불러오기(제목 줄·부서코드 열·합친 칸·전각·덧붙이기·추천·따옴표·되돌리기), 400줄 표시
run t_v67 node t_v67.js "$F"   # v67: 서가 이동 — 태블릿 첫 화면에 저장 단추, 계획→완료→취소 흐름, 한 번에 완료, 서가 번호 확인, 권별 철 서가, 간편·통째로 기준 맞춤
run t_v68 node t_v68.js "$F"   # v68: 작업 현황 내 작업 줄·서가 카드 글·현장 모드 반응 없는 단추·상자 요약, 상자 옮기기 때 점검한 대장 철 함께 이동
run t_v69 node t_v69.js "$F"   # v69: 입력 상자 줄 N철 담음 갱신·상자 종류 이름·윗줄 안 넘어감·방금 저장 줄 표시·유지 안내 말
run t_v70 node t_v70.js "$F"   # v70: 입력 탭 전체 점검 — 다음 권 저장 때 적용·번호 겹침 창 Enter·보존기간·Tab 순서·다시 열기 이어받기 등 20건
run t_v71 node t_v71.js "$F"   # v71: 입력 권장안(한 줄 입력·연도 빈칸·면·칸 되살리기·서가 판 찾기·현장 지우기)·고치기 상자 칸·기능 엮임(상자 수 표시, 자동 배정 되돌린 뒤 빈 상자)
run t_v72 node t_v72.js "$F"   # v72: 비상 기록을 창 저장소에도·파일 오류 쉬운 문구·저장 실패 안내
run t_v73 node t_v73.js "$F"   # v73: UI 평가 반영(터치 hover 얼룩·도면 글꼴·서가 이동 단추 이름·선택 단추 색·꺼진 [계획 저장]·번호 칩)
run t_v74 node t_v74.js "$F"   # v74: 대장 점검 조사의 '포장 상자'를 '보존상자'로 통일·결과 열 '점검 보존상자'·옛 '포장박스' 열 읽기
run t_v75 node t_v75.js "$F"   # v75: 태블릿 가로 입력 배치(제목 칸 위로)·터치 PC 저장 단추 가림·작업 파일 내려받기 안내·대장 불러오기 안내의 점검 보존상자 칸
run t_v75b node t_v75b.js "$F"   # v75: 서가가 여러 곳일 때 태블릿 가로 위 서가 줄 한 줄 유지
DEV="Galaxy Tab S7+ landscape" run t_v83 node t_v83.js "$F"   # v83: 조합 끝 신호 없는 Enter 저장·실제 조합 중 막기·머리줄 조사 이름 두 줄
run t_v85 node t_v85.js "$F"   # v85: 전체 코드 리뷰 — 자동 저장 변경 표시·날짜 제목·권별 점검결과·상자 연도 범위·옮겨 온 철 계획
run t_v86 node t_v86.js "$F"   # v86: 작업 파일 메모·상자 정원, 이동 이력 연결, 글자 크기 탭, 대장 날짜 칸, 지난 점검 비교(고친 제목)
run t_v87 node t_v87.js "$F"   # v87: [설정 ▾] 메뉴가 입력 탭 고정 저장 줄에 가려짐(PC)
DEV="Galaxy Tab S7+ landscape" run t_v87_tl node t_v87.js "$F"   # 같은 것, 탭 S7+ 가로(고치기 전 실패 확인)
run t_v87b node t_v87b.js "$F"   # v87: PC 현장 모드에서도 [입력]·이동·찾기·메뉴를 왼쪽 세로줄로
run t_v88 node t_v88.js "$F"   # v88: 리뷰 남은 항목 2차(승인 유지·계획 끝냄·숨은 선택·서랍·지운 철·제목 비교·보관본)
run t_v88b node t_v88b.js "$F"   # v88: 한 창 잠금 실패 알림·화면 켜 둠 한 번만
run t_v89 node t_v89.js "$F"   # v89: 색 정리 A안(고대비 검은 띠·이어받음 칸·주의 호박색·초점 노란 고리·밤 아이콘 한 색)
run t_v90 node t_v90.js "$F"   # v90: 단추 통일 A안(시작 채운 단추 하나·할 일 저장 이름·고른 상태 표시·고친 것 창 순서)
run t_v91 node t_v91.js "$F"   # v91: 현장 우선 1단계(모드 두 칸·키보드 위 빠른 줄·저장 단추 번호 먼저·알림 한 개·비우기 떼기)·상태 이름 통일
run t_v92 node t_v92.js "$F"   # v92: 2단계 A(왼쪽 탭 단계 묶음 머리글·[시작]과 [작업 현황] 한 탭·엑셀 상태 열 새 이름)
}
lane_c(){
run t_v93 node t_v93.js "$F"
run t_v94 node t_v94.js "$F"
run t_v94_tl node t_v94_tl.js "$F"
run t_v95 node t_v95.js "$F"
run t_v96 node t_v96.js "$F"
run t_v97 node t_v97.js "$F"
run t_v98 node t_v98.js "$F"
run t_v99 node t_v99.js "$F"
run t_v100 node t_v100.js "$F"
run t_v101 node t_v101.js "$F"   # 글자 대비 전수(낮·밤·고대비 × 관리·현장 × 모든 탭·메뉴·창)
run t_v102 node t_v102.js "$F"   # 모드 바꾸기 안내가 실제 단추 위치와 맞는지(태블릿)
DEV="iPhone 13" run t_v102_phone node t_v102.js "$F"
run t_v103 node t_v103.js "$F"   # 안내대로 모드 바꾸기(방향·도면 탭), 저장 단추 자리, 내보내기 모음 간격
DEV="iPhone 13" run t_v103_phone node t_v103.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v104 node t_v104.js "$F"   # v104 전문가 평가: 라벨 단계·저장 문구·키보드 막대·새 조사 알림·합치기 낱말·번호 예시
run t_v104_pc node t_v104.js "$F"
DEV="iPhone 13" run t_v104_phone node t_v104.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v105 node t_v105.js "$F"   # v105 실제 태블릿 크기(1325폭): 대장 점검 도구 줄·서가 이동 저장 줄·안내 줄·저장 문구
DEV="Galaxy Tab S7+ landscape" run t_v106 node t_v106.js "$F"   # v106 [전체 화면] 켜고 끄기, 긴 이름에서도 머리줄 한 줄, 세 가지 화면 색
DEV="Galaxy Tab S7+ landscape" run t_v107 node t_v107.js "$F"   # v107 겹치는 지름길 정리: 없앤 단추마다 새 길이 실제로 열리는지
run t_v107_pc node t_v107.js "$F"
DEV="iPhone 13" run t_v107_phone node t_v107.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v108 node t_v108.js "$F"   # v108 현장 모드 왼쪽 줄 [입력](대장 있는 조사·없는 조사)
run t_v108_pc node t_v108.js "$F"
DEV="iPhone 13" run t_v108_phone node t_v108.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v109 node t_v109.js "$F"   # v109 휴대폰 위쪽 줄이기, 대장 점검 고른 보기 색
DEV="iPhone 13" run t_v109_phone node t_v109.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v110 node t_v110.js "$F"   # v110 밤·고대비에서 고른 점검 결과 보임
DEV="iPhone 13" run t_v110_phone node t_v110.js "$F"
run t_v110_pc node t_v110.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v111 node t_v111.js "$F"   # v111 태블릿 저장 안내 하나·휴대폰 점검 접기·0건 한 줄·긴 이름·정면도 글자
DEV="iPhone 13" run t_v111_phone node t_v111.js "$F"
run t_v111_pc node t_v111.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v112 node t_v112.js "$F"   # v112 배치도 그리기(방 여러 개·층, 길이, 문·기둥, 서가 채우기, 방별 보기·인쇄, 새로고침)
DEV="iPhone 13" run t_v112_phone node t_v112.js "$F"
run t_v112_pc node t_v112.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v113 node t_v113.js "$F" "Galaxy Tab S7+ landscape"   # v113 합치기 못 본 고침·빠른 시계, 배치도 초안·겹침·확대, 점검→입력 서가, 모두 있음 상자, 숨은 철, 평가 의견 덮기
run t_v114 node t_v114.js "$F"   # v114 연속 입력 연도·권 규칙, 상자 되돌림, 거른 명단 내보내기, 합계 겹침, 없음 철 옮김 막기, 나쁜 작업 파일
DEV="Galaxy Tab S7+ landscape" run t_v114_tab node t_v114.js "$F" "Galaxy Tab S7+ landscape"
run t_v115 node t_v115.js "$F"   # v115 폐기 목록·의견 지우기, 의견 엑셀 제목 확인, 기준표·메모 합집합, 남은 도면 열기, 복구 지점 물음, 옮긴 철 위치, 밤 화면
DEV="Galaxy Tab S7+ landscape" run t_v115_tab node t_v115.js "$F" "Galaxy Tab S7+ landscape"
run t_v116 node t_v116.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v116_tab node t_v116.js "$F" "Galaxy Tab S7+ landscape"
run t_v117 node t_v117.js "$F"   # v117 대장 점검: 다음 서가 단추(내 배정·건너뛴 서가), 윗부분 높이, 확인할 것
DEV="Galaxy Tab S7+ landscape" run t_v117_tab node t_v117.js "$F" "Galaxy Tab S7+ landscape"
run t_v118 node t_v118.js "$F"   # v118 사용 실수: 모두 있음 되돌리기, 잘못 고른 파일 안내
DEV="iPhone 13" run t_v118_phone node t_v118.js "$F" "iPhone 13"   # + 저장 안내 한 줄, 고른 단추 밑줄 색
run t_v119 node t_v119.js "$F"   # v119 쉬운 이름, 배치도 그리기 쉽게(m·순서·문·다음 벽)
DEV="Galaxy Tab S7+ landscape" run t_v119_tab node t_v119.js "$F" "Galaxy Tab S7+ landscape"
DEV="iPhone 13" run t_v119_phone node t_v119.js "$F" "iPhone 13"
run t_v119b node t_v119b.js "$F"   # v119 리뷰: 배치도 층 섞임·되돌리기·통로·옆방 문·사라진 누름·Esc·초안
DEV="Galaxy Tab S7+ landscape" run t_v119b_tab node t_v119b.js "$F" "Galaxy Tab S7+ landscape"
run t_v121 node t_v121.js "$F"   # v121 모눈 배치도: 실제 서고를 그대로 그리기·번호 이어 채우기·문·저장·합치기·자동 그리기
run t_v121_tab node t_v121.js "$F" "Galaxy Tab S7+ landscape"
run t_v121_phone node t_v121.js "$F" "iPhone 13"   # 휴대폰에는 넣지 않음
run t_v122 node t_v122.js "$F"   # v122 배치도 번호로 서가 등록·취소, 벽에 붙기, 방별 보기, 이름 끊김
run t_v122_tab node t_v122.js "$F" "Galaxy Tab S7+ landscape"
run t_v123 node t_v123.js "$F"   # v123 차례로 고친 것은 충돌 아님, 이력·보고서 속 이름, 새로 고침 때 초안 유지
run t_v123_tab node t_v123.js "$F" "Galaxy Tab S7+ landscape"
run t_v124 node t_v124.js "$F"   # 지난 날 일일 보고 숫자, 합친 기기, 마지막 점검 자리, 지운 권별 번호 다시 쓰기
run t_v124_tab node t_v124.js "$F" "Galaxy Tab S7+ landscape"
run t_v125 node t_v125.js "$F"   # 출력물의 서가·상자·연번이 지금 있는 곳·담긴 상자·대장 연번과 같음
run t_v125_tab node t_v125.js "$F" "Galaxy Tab S7+ landscape"
SEED=2 OPS=16 run t_two124_a node t_two124.js "$F"   # 두 기기 무작위 작업·합치기 뒤 자료와 숫자 맞춰 보기
SEED=6 OPS=24 run t_two124_b node t_two124.js "$F"
MESH=1 SEED=21 OPS=20 run t_two124_m1 node t_two124.js "$F"   # v144 권수 열·칸 계획·옮김·완료 취소까지 섞음
MESH=1 SEED=25 OPS=20 run t_two124_m2 node t_two124.js "$F"
run t_hold125 node t_hold125.js "$F"   # 삭제 보류인 철을 다시 지우면 다른 기기에서도 지워짐
SEED=17 OPS=16 run t_xl125_a node t_xl125.js "$F"   # 엑셀 대장으로 시작한 두 기기 무작위 작업(기준표·평가 의견·배치도 포함), 결과 엑셀 되불러오기
SEED=2 OPS=18 run t_xl125_b node t_xl125.js "$F" "Galaxy Tab S7+ landscape"
LED=1 DEV="iPhone 13" run t_clip124_ph node t_clip124.js "$F"   # 모든 탭에서 잘린 글자·화면 밖 단추
LED=1 DEV="Galaxy Tab S7+ landscape" run t_clip124_tab node t_clip124.js "$F"
run t_rule126 node t_rule126.js "$F"   # 날짜·연도·합계·합치기 규칙 35가지를 값으로 확인 (2초)
run t_qa126 node t_qa126.js "$F"   # 경계값, 11가지 동작을 세 번씩 모든 순서로, 키보드 초점
run t_day126 node t_day126.js "$F"   # 틀린 시계, 켜 둔 채 자정·새해 넘기기
run t_use126 node t_use126.js "$F"   # 시험이 거치지 않던 기능: 권수·메모 창, 맞춰 보기, 이름 모으기, 검토, 충돌 고르기, 상자 맞추기, 복구 지점
run t_merge127 node t_merge127.js "$F"   # v127 합치기 작은 사례: 받은 순서가 달라도 같은 결과(기준표·지움·점검 충돌·번호 겹침 결정)
SEED=1 run t_three127_a node t_three127.js "$F"   # v127 세 기기 무작위 작업·합치기
SEED=6 BASE=1 run t_three127_b node t_three127.js "$F"
SEED=52 BASE=1 OPS=24 run t_three127_c node t_three127.js "$F"
run t_sum127 node t_sum127.js "$F"   # v127 화면·보고서 숫자를 규칙대로 따로 세어 맞춰 봄
run t_v128 node t_v128.js "$F"   # v128 깨진 작업 파일은 받기 전에 물리침 · 중복 많은 자료의 점검 속도
run t_v129 node t_v129.js "$F"   # v129 서가 번호 자릿수 칸 제한
PART=1 run t_rest130_a node t_rest130.js "$F"   # v130 옮긴 뒤 다시 확인·철 이력 창
PART=23 run t_rest130_b node t_rest130.js "$F"   # v130 이전 붙임번호 구분·도면 설정·도면 파일 불러오기
run t_msg130_pc node t_msg130.js "$F"   # v130 저장 오류 안내 한글
DEV="iPhone 13" LAYER=field run t_msg130_ph node t_msg130.js "$F"
DEV="Galaxy Tab S7+" LAYER=field run t_msg130_tab node t_msg130.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v131_tab node t_v131.js "$F"   # v131 임시 보관 알림·막힌 까닭·쉬기 알림·옮긴 철 없음·조사
DEV="iPhone 13" run t_v131_ph node t_v131.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v132_tab node t_v132.js "$F"   # v132 대장 점검: 다음 서가 전에 실물 철 수 묻기, 이 서가에 없음
DEV="iPhone 13" run t_v132_ph node t_v132.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_same132 node t_same132.js "$F"   # v132 영향 범위: 화면을 열어 봤는지에 따라 같은 자료의 파일이 달라지지 않게
DEV="Galaxy Tab S7+ landscape" run t_v133 node t_v133.js "$F"   # v133 등록번호를 적은 철이 있으면 이관목록·분류 목록에 열이 켜짐
DEV="Galaxy Tab S7+ landscape" run t_v134 node t_v134.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_checks134 node t_checks134.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v135 node t_v135.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v136 node t_v136.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v137 node t_v137.js "$F"   # v137 [목록 정리]: 검사·막대·고치기 칸·이름 정리·번호 겹침·되돌리기
run t_v137_pc node t_v137.js "$F"
run t_v138a node t_v138a.js "$F"   # v138 [양식·기준표]: 기준표 불러오기·합치기
DEV="Galaxy Tab S7+ landscape" run t_v138b node t_v138b.js "$F"   # 기준표로 채우는 보존기간, 큰 기준표
run t_v138c node t_v138c.js "$F"   # 양식 불러오기 → 엑셀
run t_v138d node t_v138d.js "$F"   # 들어갈 값·두 기기·미리보기
DEV="Galaxy Tab S7+ landscape" run t_v139 node t_v139.js "$F"   # v139 [서가·칸]: 만들기·붙여넣기·칸 수·배정·합치기
DEV="Galaxy Tab S7+ landscape" run t_v140 node t_v140.js "$F"   # v140 [작업 도구]: 구역 배정·검색 Enter·재조사·인력 계산·다크·분할 파일
DEV="Galaxy Tab S7+ landscape" run t_v141 node t_v141.js "$F"   # v141 처음 쓰는 사람: 대장의 칸 열·진행 창 뒤 알림·보고서 첫 장·입력 화면
DEV="Galaxy Tab S7+ landscape" run t_v142 node t_v142.js "$F"   # v142 비전문가 UI·UX: 서가 끝내기 취소·글자 크기·저장 단추·할 일·앞 철·메모
DEV="iPhone 13" run t_v142_phone node t_v142.js "$F"
DEV="Galaxy Tab S7+ landscape" run t_v143 node t_v143.js "$F"   # v143 쉬운 낱말·끝내기 전 확인·놓은 칸·엑셀 모양
DEV="iPhone 13" run t_v143_phone node t_v143.js "$F"
run t_v144 node t_v144.js "$F"   # v144 대장 권수 열·철마다 계획한 칸·완료 취소·실물 위치·목록으로 보기
DEV="Galaxy Tab S7+ landscape" run t_v144_tab node t_v144.js "$F"
run t_v144b node t_v144b.js "$F"   # v144 창을 닫고 바로 치기·고치기 Tab·Esc·다르게 적은 값 알림
DEV="Galaxy Tab S7+ landscape" run t_v144b_tab node t_v144b.js "$F"
DEV="iPhone 13" run t_v144b_phone node t_v144b.js "$F"
run t_v145 node t_v145.js "$F"   # v145 육안 상태점검 묻고 적기, 결과보고서 한 장(결재란·합계·A4 한 장)
DEV="Galaxy Tab S7+ landscape" run t_v145_tab node t_v145.js "$F" "Galaxy Tab S7+ landscape"
run t_v146 node t_v146.js "$F"   # v146 누른 자리가 밀려 다른 단추가 눌리던 것(마우스)
DEV="Galaxy Tab S7+ landscape" run t_v146_tab node t_v146.js "$F"
DEV="iPhone 13" run t_v146_ph node t_v146.js "$F"
run t_v147 node t_v147.js "$F"   # v147 두 번 누르면 다음 줄까지 처리되던 것, 빈 제목 저장, 창에서 Enter 두 번
DEV="Galaxy Tab S7+ landscape" run t_v147_tab node t_v147.js "$F"
LED=1 DEV="Galaxy Tab S7+ landscape" LIM=140 TABS="check:맞춰 보기,check,move" run t_twice147_a node t_twice147.js "$F"   # v147 모든 단추를 한 번·두 번 눌러 자료 견줌
DEV="Galaxy Tab S7+ landscape" LIM=140 TABS="tidy:[data-f=fconf],tidy:[data-f=del],tidy:[data-f=names]" run t_twice147_b node t_twice147.js "$F"
DEV="Galaxy Tab S7+ landscape" LIM=140 TABS="shelf,out,start,input" run t_twice147_c node t_twice147.js "$F"
run t_gap129 node t_gap129.js "$F"   # v129 실행 범위 재기에서 나온 빈 곳: 이동 이력·실물 표본·불러온 양식·상자 인쇄
run t_race129 node t_race129.js "$F"   # v129 순서 뒤섞기: 디스크가 느릴 때 되돌리기·조사 바꾸기 도중 저장한 철
LANE=0/2 run t_pair129_a node t_pair129.js "$F"   # v129 두 설정 짝짓기(28벌을 둘로)
LANE=1/2 run t_pair129_b node t_pair129.js "$F"
SEED=15 LAYER=admin run t_always129_pc node t_always129.js "$F"   # v129 늘 지킬 약속(무작위 단추)
SEED=19 LAYER=field DEV="Galaxy Tab S7+ landscape" run t_always129_tab node t_always129.js "$F"
run t_v119c node t_v119c.js "$F"   # v119 리뷰: [모두 있음] 되돌리기와 합치기, 다음 서가
LED=1 run t_monkey   node t_monkey.js "$F"                  # 12-15R7 대장 조사에서 탭마다 단추를 눌러 스크립트 오류 찾기
DEV="iPhone 13" run t_monkey_phone node t_monkey.js "$F"
}
# v86: 나누어 동시 실행. v114: 세 줄(4코어에서 브라우저 셋이 같이 돌아도 괜찮은 것을 확인). 느린 PC는 JOBS=1 로 차례대로. 같은 시험 파일은 한 줄에만 둠(내려받기 이름 겹침 방지)
if [ "${JOBS:-3}" = 1 ]; then lane_a; lane_b; lane_c; else
  for x in a b c; do lane_$x >out/lane_$x.txt 2>&1 & done
  wait; cat out/lane_[abc].txt
  grep -q "^실패" out/lane_[abc].txt && fail=1
fi
echo; [ $fail = 0 ] && echo "모두 통과" || echo "실패한 항목의 로그를 확인하세요"
exit $fail
