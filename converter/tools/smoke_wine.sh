#!/bin/bash
# 설치 파일을 새 Wine 환경에 조용히 설치 → 변환 → 제거하고 남은 것을 확인한다.
# 쓰는 법: tools/smoke_wine.sh [설치 파일] [--dir '설치할 윈도우 폴더'] [--keep]
#   --dir 'C:\사용자 폴더\서류 변환'  한글·빈칸 경로 시험
# 필요: wine 11, xvfb-run, pdftotext·pdffonts(poppler), python3, dotnet
# Wine에서 되는 것은 윈도우에서도 된다는 증거가 아니다. 실제 윈도우에서도 한 번 돌려 봐야 한다.
set -uo pipefail
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
. "$root/tools/wine_env.sh"

setup="" dir="" keep=0
while [ $# -gt 0 ]; do case $1 in
  --dir) dir=$2; shift ;;
  --keep) keep=1 ;;
  -*) sed -n 2,6p "$0"; exit 2 ;;
  *) setup=$1 ;;
esac; shift; done
setup=${setup:-$(ls -t "$root"/dist/DocConv-Setup-*.exe 2>/dev/null | head -1)}
[ -f "$setup" ] || { echo "오류: 설치 파일이 없습니다. 먼저 tools/build_all.sh" >&2; exit 1; }

work=$(mktemp -d "${TMPDIR:-/tmp}/docconv-smoke.XXXXXX")
export WINEPREFIX=$work/wine
server=""
finish() {
  [ -n "$server" ] && kill "$server" 2>/dev/null
  if [ $keep = 1 ]; then echo "남겨 둠: $work"; else rm -rf "$work"; fi
}
trap finish EXIT

fails=0
ok() { echo "  통과  $1"; }
bad() { echo "  실패  $1"; fails=$((fails + 1)); }
check() { local name=$1; shift; if "$@" >/dev/null 2>&1; then ok "$name"; else bad "$name"; fi; }
no() { ! "$@"; }
seconds() { local s=$(($(date +%s%N) / 1000000)); "$@"; local rc=$?; took=$(($(date +%s%N) / 1000000 - s)); return $rc; }
has_key() { wine_run reg query "$1" >/dev/null 2>&1; }

wine_ready || exit 1
# 변환은 한국어 윈도우처럼(코드 페이지 949) 돌린다. 1252에서는 자바가 한글 경로를 읽지 못한다(engine/README.md).
# 설치와 제거까지 한국어로 하면 안 된다: Wine이 단기 연호 이름을 빈 값으로 줘서 Inno Setup이 시작하다 죽는다(Runtime error 217).
korean() { WINE_LANG=ko_KR.UTF-8 WINE_LOCPATH=$work "$@"; }
localedef -i ko_KR -f UTF-8 "$work/ko_KR.UTF-8" >/dev/null 2>&1 || { echo "주의: 한국어 로캘을 만들지 못해 영어 환경으로 시험합니다."; korean() { "$@"; }; }

home=$WINEPREFIX/drive_c/users/$(id -un)
local_data=$home/AppData/Local
dir=${dir:-C:\\users\\$(id -un)\\AppData\\Local\\Programs\\DocConv}
app=$WINEPREFIX/drive_c/$(printf '%s' "${dir#?:\\}" | tr '\\' /)
classes='HKCU\Software\Classes'
desktop=$home/Desktop/"서류 변환.lnk"
start=$home/AppData/Roaming/Microsoft/Windows/"Start Menu"/Programs/"서류 변환"/"서류 변환.lnk"
sendto=$home/AppData/Roaming/Microsoft/Windows/SendTo/"서류 변환.lnk"

echo "== 설치: $dir"
seconds wine_run "$(wine_path "$setup")" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /TASKS=explorer,desktopicon "/DIR=$dir" "/LOG=C:\\install.log"
rc=$?; wine_wait
echo "  ${took}ms, 종료 코드 $rc"
[ $rc = 0 ] && ok "설치" || { bad "설치"; tail -20 "$WINEPREFIX/drive_c/install.log"; exit 1; }
for f in DocConv.App.exe DocConv.Cli.exe DocConv.OfficeWorker.exe DocConv.HwpWorker.exe HwpGate.dll rhwp/rhwp_bg.wasm engine/libreoffice/program/soffice.com engine/jre/bin/server/jvm.dll engine/qpdf/qpdf30.dll \
  engine/fonts/batang.ttf engine/libreoffice/share/fonts/truetype/batang.ttf licenses/THIRD_PARTY.md unins000.exe; do check "있음 $f" test -f "$app/$f"; done
check "시작 메뉴" test -f "$start"; check "바탕 화면" test -f "$desktop"; check "보내기" test -f "$sendto"
wine_run reg export "$classes\\DocConv.Menu.Document\\shell\\1pdf\\command" 'C:\menu.reg' /y >/dev/null 2>&1
command=$(iconv -f UTF-16 -t UTF-8 "$WINEPREFIX/drive_c/menu.reg" | tr -d '\r' | grep '^@=' | sed 's/\\\(.\)/\1/g')
[[ $command == "@=\"\"$dir\\DocConv.App.exe\" --convert pdf \"%1\"\"" ]] && ok "오른쪽 단추 명령" || bad "오른쪽 단추 명령: $command"
for e in hwp jpg pdf; do check "오른쪽 단추 .$e" has_key "$classes\\SystemFileAssociations\\.$e\\shell\\DocConv"; done
longest=$(cd "$app" && find . -type f | awk '{ if (length($0) > n) n = length($0) } END { print n - 1 }')
echo "  설치 크기 $(du -sm --apparent-size "$app" | cut -f1) MB, 가장 긴 안쪽 경로 $longest자"

echo "== 변환"
in="$work/입력 폴더"; out="$work/결과 폴더"; mkdir -p "$out"
dotnet run --project "$root/tools/PackTool" -c Release -- samples "$in" || bad "견본 만들기"
# LibreOffice에 이 PC의 18765번 주소를 열라고 해 본다. 접속하면 기록이 남는다(차단하지 않은 LibreOffice는 접속하는 것을 확인했다)
(cd "$in" && exec python3 -I -m http.server 18765 --bind 127.0.0.1 >"$work/http.log" 2>&1) & server=$!

pdf_ok() { # 이름 파일
  local text; text=$(pdftotext -enc UTF-8 "$2" - 2>/dev/null)
  if [[ $text == *"서류 변환 시험 문서"* && $text == *"가나다 라마바 ABC 123"* ]]; then ok "$1 글자"; else bad "$1 글자: '${text:0:80}'"; fi
  if pdffonts "$2" 2>/dev/null | grep -qi batang; then ok "$1 바탕 글꼴"; else bad "$1 글꼴: $(pdffonts "$2" 2>&1 | tail -n +3 | head -3)"; fi
}
office() { # 결과 폴더, 파일들. 자바 위치를 알려 주지 않아도 내장 자바를 써야 한다
  local to=$1; shift; mkdir -p "$to"
  WINE_TIMEOUT=240 korean wine_run "$dir\\engine\\libreoffice\\program\\soffice.com" \
    "-env:UserInstallation=file:///C:/smoke-profile" --headless --norestore --convert-to pdf --outdir "$(wine_path "$to")" "$@" >"$work/soffice.txt" 2>&1
}
for kind in hwpx docx; do
  seconds office "$out/$kind" "$(wine_path "$in/견본 문서.$kind")"; wine_wait
  echo "  LibreOffice $kind → PDF ${took}ms"
  # HWP 확장은 드물게 이유 없이 실패한다. 프로그램도 한 번 더 해 본다(설계서 6절).
  if [ $kind = hwpx ] && [ ! -s "$out/$kind/견본 문서.pdf" ]; then echo "  다시 한 번"; office "$out/$kind" "$(wine_path "$in/견본 문서.$kind")"; wine_wait; fi
  pdf_ok "LibreOffice $kind" "$out/$kind/견본 문서.pdf"
done
check "시험용 웹 서버" curl -fsS --noproxy '*' http://127.0.0.1:18765/web.html
: >"$work/http.log"
office "$out/web" http://127.0.0.1:18765/web.html; wine_wait
check "LibreOffice가 네트워크에 접속하지 않음" no grep -q web.html "$work/http.log"

# 우리 프로그램으로. HWPX는 내장 HWP 엔진(HwpWorker), DOCX는 LibreOffice가 맡는다
cli() { local to=$1; shift; mkdir -p "$to"; WINE_TIMEOUT=240 korean wine_run "$dir\\DocConv.Cli.exe" --out "$(wine_path "$to")" "$@" >"$to.txt" 2>&1; }
wine_run "$dir\\DocConv.Cli.exe" --engines 2>/dev/null | tr -d '\r' | sed 's/^/    /'; wine_wait
for kind in hwpx docx; do
  seconds cli "$out/cli-$kind" "$(wine_path "$in/견본 문서.$kind")"; rc=$?; wine_wait
  echo "  DocConv.Cli $kind → PDF ${took}ms, 종료 코드 $rc (0 정상, 1 확인 필요)"
  [ $rc -le 1 ] && ok "DocConv.Cli $kind" || { bad "DocConv.Cli $kind"; tail -5 "$out/cli-$kind.txt"; }
  pdf_ok "DocConv.Cli $kind" "$out/cli-$kind/견본 문서.pdf"
done

echo "== 제거"
# 프로그램이 남겼을 법한 것과, 지우면 안 되는 남의 것을 함께 둔다
mkdir -p "$local_data/DocConv/work/1-a" "$local_data/DocConv/engine/session-1" "$WINEPREFIX/drive_c/ProgramData/DocConv/work/1-b"
echo x | tee "$local_data/DocConv/work/1-a/x" "$local_data/DocConv/engine/session-1/x" "$local_data/DocConv/settings.json" "$WINEPREFIX/drive_c/ProgramData/DocConv/work/1-b/x" >/dev/null
modules='HKCU\Software\HNC\HwpAutomation\Modules'
wine_run reg add "$modules" /v DocConvGate /d "$dir\\HwpGate.dll" /f >/dev/null 2>&1
wine_run reg add "$modules" /v Other /d 'C:\Other\Gate.dll' /f >/dev/null 2>&1
wine_run reg add "$classes\\SystemFileAssociations\\.hwp\\shell\\OtherApp" /ve /d other /f >/dev/null 2>&1

# 실행 중이면 지우지 않아야 한다 (자바 도구를 잠깐 띄워 둔다)
wine_run "$dir\\engine\\libreoffice\\program\\soffice.exe" "-env:UserInstallation=file:///C:/smoke-profile" --headless --norestore >/dev/null 2>&1 &
sleep 12
wine_run "$dir\\unins000.exe" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART >/dev/null 2>&1; sleep 3
check "실행 중이면 제거하지 않음" test -f "$app/engine/libreoffice/program/soffice.bin"
wine_server -k # 이 시험용 Wine만 끝낸다
wine_wait

seconds wine_run "$dir\\unins000.exe" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART "/LOG=C:\\uninstall.log"; rc=$?; wine_wait
echo "  ${took}ms, 종료 코드 $rc"
if [ -e "$app" ]; then bad "프로그램 폴더 남음: $(find "$app" | head -5 | tr '\n' ' ')"; else ok "프로그램 폴더 없음"; fi
for f in "$start" "$desktop" "$sendto" "$local_data/DocConv/work" "$local_data/DocConv/engine" "$WINEPREFIX/drive_c/ProgramData/DocConv"; do check "없음 ${f#"$WINEPREFIX"/drive_c/}" no test -e "$f"; done
check "설정은 남김" test -f "$local_data/DocConv/settings.json"
for k in DocConv.Menu.Document DocConv.Menu.Image DocConv.Menu.Pdf 'SystemFileAssociations\.jpg\shell\DocConv' 'SystemFileAssociations\.hwp\shell\DocConv'; do check "레지스트리 없음 $k" no has_key "$classes\\$k"; done
check "다른 프로그램 메뉴는 남김" has_key "$classes\\SystemFileAssociations\\.hwp\\shell\\OtherApp"
values=$(wine_run reg query "$modules" 2>/dev/null)
[[ $values == *Other* && $values != *DocConvGate* ]] && ok "한글 승인 등록은 우리 것만 지움" || bad "한글 승인 등록: $values"

echo; if [ $fails = 0 ]; then echo "모두 통과"; else echo "실패 $fails건"; exit 1; fi
