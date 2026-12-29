#!/bin/bash
# 엔진 → 시험 → 게시 → 한 폴더로 모으기 → DLL 검사 → 설치 파일(dist/). 리눅스용. 윈도우는 build_all.ps1.
# 쓰는 법: tools/build_all.sh [--skip-tests] [--keep-stage]
# 먼저 필요한 것: engine/out (없으면 engine/fetch.sh와 engine/build_engine.sh를 대신 돌린다)
set -euo pipefail
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
. "$root/tools/wine_env.sh"
export DOTNET_CLI_TELEMETRY_OPTOUT=1

tests=1 keep=0
for a in "$@"; do case $a in
  --skip-tests) tests=0 ;;
  --keep-stage) keep=1 ;;
  *) sed -n 2,4p "$0"; exit 2 ;;
esac; done

step() { printf '\n== %s (%s초)\n' "$1" "$SECONDS"; }
version=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' "$root/Directory.Build.props")
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "오류: Directory.Build.props의 Version이 잘못되었습니다: '$version'" >&2; exit 1; }
dist=$root/dist work=$root/dist/work stage=$root/dist/work/stage setup=$root/dist/DocConv-Setup-$version.exe
pack() { dotnet "$root/tools/PackTool/bin/Release/net10.0/PackTool.dll" "$@"; }
trap '[ $keep = 1 ] || rm -rf "$work"' EXIT
rm -rf "$work" "$setup" "$setup.sha256"; mkdir -p "$work/publish" "$stage"

step "엔진"
dotnet build "$root/tools/PackTool" -c Release --nologo -v q
if [ ! -f "$root/engine/out/engine.json" ]; then "$root/engine/fetch.sh"; "$root/engine/build_engine.sh"; fi
tr -d '\n' < "$root/engine/out/engine.json"; echo

[ -f "$root/src/DocConv.HwpWorker/rhwp/rhwp_bg.wasm" ] || "$root/src/DocConv.HwpWorker/fetch-rhwp.sh"

if [ $tests = 1 ]; then
  step "시험"
  # 윈도우용 엔진은 여기서 돌지 않는다. LibreOffice 시험은 DOCCONV_ENGINE이나 깔린 soffice로 한다.
  for p in "$root"/tests/*/*.csproj "$root"/tools/PackTool.Tests/*.csproj; do dotnet test "$p" --nologo; done
fi

step "게시 (win-x64, 닷넷 포함)"
names=(App Cli OfficeWorker HwpWorker) # 앞의 것이 이긴다(merge)
for name in "${names[@]}"; do
  # 잠금 파일을 따로 두어 저장소의 packages.lock.json이 윈도우용 내용으로 바뀌지 않게 한다
  dotnet publish "$root/src/DocConv.$name" -c Release -r win-x64 --self-contained true --nologo -v q \
    -p:PublishTrimmed=false -p:PublishSingleFile=false -p:DebugType=none -p:NuGetLockFilePath=obj/publish.lock.json \
    -p:ApplicationIcon="$root/assets/app.ico" -o "$work/publish/$name"
done

step "모으기"
pack merge "$stage" "${names[@]/#/$work/publish/}"
rm -rf "$work/publish"
if command -v i686-w64-mingw32-gcc >/dev/null; then "$root/native/HwpGate/build.sh" >/dev/null; fi
gate=$root/native/HwpGate/bin/HwpGate.dll
if [ -f "$gate" ]; then cp "$gate" "$stage/"; else echo "  주의: HwpGate.dll이 없어 한글 자동 변환 승인 기능이 빠집니다. (apt install gcc-mingw-w64-i686)"; fi
pack fill "$stage" "$root/engine/out/vcruntime"
cp -al "$root/engine/out" "$stage/engine" 2>/dev/null || { rm -rf "$stage/engine"; cp -a "$root/engine/out" "$stage/engine"; }
rm -rf "$stage/engine/vcruntime"
cp -a "$root/licenses" "$stage/licenses"

step "DLL 검사"
pack check "$stage" --x86 HwpGate.dll

step "설치 파일"
export WINEPREFIX=$work/wine
wine_ready
(cd "$work" && 7z x -y -bd -oinno "$root/engine/cache/$(sed -n '/^\[innosetup\]/,/^\[/s/^file = //p' "$root/engine/versions.lock")" >/dev/null)
wine_run "$(wine_path "$work/inno/tools/ISCC.exe")" /Qp "/DVersion=$version" "/DStage=$(wine_path "$stage")" "/DOutDir=$(wine_path "$dist")" "$(wine_path "$root/installer/setup.iss")" | tr -d '\r'
wine_wait
[ -f "$setup" ] || { echo "오류: 설치 파일이 만들어지지 않았습니다." >&2; exit 1; }
(cd "$dist" && sha256sum "$(basename "$setup")" | tee "$(basename "$setup").sha256")
printf '설치할 폴더 %s MB, 설치 파일 %s MB, 모두 %s초\n' "$(du -sm --apparent-size "$stage" | cut -f1)" "$(($(stat -c%s "$setup") / 1000000))" "$SECONDS"
