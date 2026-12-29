"""마지막 대체 글꼴 만들기: 옛한글 조합, 상용 한글, 기호. 앱의 글꼴 폴더에 없는 글자만 이 글꼴로 그린다.

쓰는 법: python -I build_fallback.py <저장할 폴더> <noto-sans-kr-0.4.4.tgz> <noto-sans-symbols-2-0.4.1.tgz> <noto-sans-math-0.4.2.tgz>
필요한 것: fonttools 4.69.1. 받은 파일의 SHA-256은 ../assets.lock과 같아야 한다.
세 글꼴 모두 SIL OFL 1.1이고, 고친 글꼴이라 이름을 바꾼다.
"""
import io
import os
import sys
import tarfile

from fontTools import subset
from fontTools.ttLib import TTFont

FIXED_TIME = 3600000000  # 만들 때마다 같은 파일이 나오게 한다(1904년 기준 초)
KEEP_NAMES = {0, 7, 8, 9, 11, 13, 14}


def ranges(*pairs):
    return {c for a, b in pairs for c in range(a, b + 1)}


def ksx1001():
    """상용 한글 2,350자"""
    return {ord(bytes([a, b]).decode("euc-kr")) for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}


def build(tgz, member, family, wanted, features, out, alias=()):
    with tarfile.open(tgz) as tar:
        font = TTFont(io.BytesIO(tar.extractfile(member).read()), recalcTimestamp=False)
    for new, old in alias:
        for table in font["cmap"].tables:
            if old in table.cmap:
                table.cmap[new] = table.cmap[old]
    options = subset.Options(notdef_outline=True, hinting=False, layout_features=features, name_IDs=["*"], name_languages=["*"])
    options.drop_tables += ["vhea", "vmtx", "VORG", "BASE", "MATH", "DSIG"]
    sub = subset.Subsetter(options)
    sub.populate(unicodes=wanted & set(font.getBestCmap()))
    sub.subset(font)
    name = font["name"]
    name.names = [n for n in name.names if n.nameID in KEEP_NAMES]
    for i, text in {1: family, 2: "Regular", 3: family + " 1.0", 4: family, 5: "Version 1.0", 6: family.replace(" ", "")}.items():
        name.setName(text, i, 3, 1, 0x409)
    font["head"].created = font["head"].modified = FIXED_TIME
    path = os.path.join(out, family.replace(" ", "-") + ".ttf")
    font.save(path)
    print(f"{path}: 글자 {len(font.getBestCmap())}개, {os.path.getsize(path):,}바이트")


def main():
    out, korean, symbols, math = sys.argv[1:]
    # 한글 문서는 U+2027을 폭이 좁은 가운뎃점으로 쓴다. Noto Sans KR의 것은 한 글자 폭이라 옆 글자를 덮는다.
    marks = ranges((0x2000, 0x2BFF), (0x3000, 0x33FF), (0xFE30, 0xFE4F), (0xFF00, 0xFFEF))
    jamo = ranges((0x1100, 0x11FF), (0xA960, 0xA97F), (0xD7B0, 0xD7FF))
    build(korean, "package/400Regular/NotoSansKR_400Regular.ttf", "DocConv Fallback Korean",
          ranges((0x20, 0x24F), (0x2B0, 0x4FF)) | marks - {0x2027} | jamo | ksx1001(), ["ljmo", "vjmo", "tjmo", "ccmp"], out)
    build(symbols, "package/400Regular/NotoSansSymbols2_400Regular.ttf", "DocConv Fallback Symbols", ranges((0x2000, 0x2BFF), (0x1F000, 0x1FAFF)), [], out, [(0x2027, 0x22C5)])
    build(math, "package/400Regular/NotoSansMath_400Regular.ttf", "DocConv Fallback Math", ranges((0x300, 0x3FF), (0x2000, 0x2BFF), (0x1D400, 0x1D7FF)), [], out)


if __name__ == "__main__":
    main()
