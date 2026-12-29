# 리눅스에서 윈도우 프로그램을 돌리는 공통 함수. source로 불러 쓴다. (필요: wine 11, xvfb-run)
# 부르는 쪽이 WINEPREFIX(새 폴더)를 정한다.
# 배포판에 든 옛 wine(9)에서는 내장 LibreOffice가 멈춘다. WineHQ의 11을 먼저 찾는다.
if [ -z "${WINE:-}" ]; then
  for WINE in /opt/wine-stable/bin/wine "$(command -v wine || true)"; do [ -x "$WINE" ] && break; done
fi

wine_ready() {
  [ -x "$WINE" ] && command -v xvfb-run >/dev/null || { echo "오류: wine 11과 xvfb가 필요합니다." >&2; return 1; }
  local version; version=$("$WINE" --version 2>/dev/null)
  [[ $version =~ ^wine-([0-9]+) && ${BASH_REMATCH[1]} -ge 11 ]] || { echo "오류: wine 11 이상이 필요합니다 (지금: ${version:-없음})." >&2; return 1; }
  mkdir -p "$WINEPREFIX"
  # mscoree를 끄지 않으면 wine-mono를 받겠느냐는 창이 떠서 멈춘다. 닷넷 프로그램을 돌릴 때는 켜져 있어야 한다.
  WINE_DLLS="mscoree=" wine_run wineboot -u >/dev/null 2>&1
  wine_wait
}

# 물려받은 환경 변수가 많으면 wine이 죽는 일이 있어 비운 환경에서 돌린다. 멈춘 프로그램은 제한 시간 뒤에 끝낸다.
wine_run() {
  timeout -k 5 "${WINE_TIMEOUT:-600}" env -i PATH="$(dirname "$WINE"):/usr/local/bin:/usr/bin:/bin" HOME="$HOME" LANG="${WINE_LANG:-C.UTF-8}" LC_ALL="${WINE_LANG:-C.UTF-8}" LOCPATH="${WINE_LOCPATH:-}" \
    WINEPREFIX="$WINEPREFIX" WINEDEBUG="${WINEDEBUG:--all}" WINEDLLOVERRIDES="mshtml=;winemenubuilder.exe=;winedbg.exe=;${WINE_DLLS:-}" \
    xvfb-run -a "$WINE" "$@"
}

# 이 WINEPREFIX의 프로그램이 모두 끝날 때까지 기다린다. 끝나지 않으면 이 WINEPREFIX만 끝낸다.
wine_wait() { wine_server -w || wine_server -k; }
wine_server() { timeout 120 env -i PATH=/usr/bin:/bin HOME="$HOME" WINEPREFIX="$WINEPREFIX" "$(dirname "$WINE")/wineserver" "$1"; }

wine_path() { printf 'Z:%s' "$(realpath -m "$1" | tr / '\\')"; }
