"""내장 글꼴 만들기: 나눔(데비안 묶음에서 그대로), 바탕·돋움·굴림·궁서(조각난 woff2를 ttf 하나로 합침).

쓰는 법: python -I build_fonts.py <저장할 폴더> <fonts-nanum.deb> <batang.tgz> <dotum.tgz> <gulim.tgz> <gungsuh.tgz>
모두 SIL OFL 1.1. 합치는 네 글꼴에는 예약된 이름(Reserved Font Name)이 없어 같은 이름을 쓸 수 있다.
"""
import io
import os
import re
import sys
import tarfile
import tempfile

from fontTools import subset
from fontTools.merge import Merger, Options
from fontTools.ttLib import TTFont

NANUM = ["NanumGothic.ttf", "NanumGothicBold.ttf", "NanumMyeongjo.ttf", "NanumMyeongjoBold.ttf"]
FIXED_TIME = 3600000000  # 만들 때마다 같은 파일이 나오게 하는 고정 시각(1904년 기준 초)
DROP = ("GSUB", "GPOS", "GDEF", "vhea", "vmtx", "VORG", "DSIG", "BASE")


def deb_members(path):
    """deb(ar 묶음)에서 (이름, 내용)을 꺼낸다."""
    with open(path, "rb") as f:
        if f.read(8) != b"!<arch>\n":
            raise SystemExit(f"deb 파일이 아닙니다: {path}")
        while header := f.read(60):
            size = int(header[48:58])
            yield header[:16].decode().strip().rstrip("/"), f.read(size)
            f.read(size % 2)


def nanum(deb, out):
    data = next(d for n, d in deb_members(deb) if n.startswith("data.tar"))
    left = set(NANUM)
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        for m in tar:
            name = os.path.basename(m.name)
            if m.isfile() and name in left:
                with open(os.path.join(out, name), "wb") as f:
                    f.write(tar.extractfile(m).read())
                left.discard(name)
    if left:
        raise SystemExit(f"나눔 글꼴이 묶음에 없습니다: {sorted(left)}")


def merge(tgz, out):
    family = re.search(r"fontsource-([a-z]+)-", os.path.basename(tgz)).group(1)
    with tarfile.open(tgz) as tar, tempfile.TemporaryDirectory() as tmp:
        parts = sorted((m for m in tar if m.isfile() and re.search(r"-400-normal(-\d+)?\.woff2$", m.name)), key=lambda m: m.name)
        files, seen = [], set()
        for i, m in enumerate(parts):
            font = TTFont(io.BytesIO(tar.extractfile(m).read()), recalcTimestamp=False)
            # 조각끼리 글자가 겹친다. 겹친 것을 빼지 않으면 파일이 두 배가 된다.
            new = set(font.getBestCmap()) - seen
            if not new:
                continue
            seen |= new
            sub = subset.Subsetter(subset.Options(notdef_outline=True, name_IDs=["*"], name_languages=["*"], layout_features=[], hinting=False))
            sub.populate(unicodes=new)
            sub.subset(font)
            font.flavor = None
            for tag in DROP:
                if tag in font:
                    del font[tag]
            files.append(os.path.join(tmp, f"{i}.ttf"))
            font.save(files[-1])
        merged = Merger(options=Options(drop_tables=["prep", "fpgm", "cvt ", "gasp"])).merge(files)
        merged["head"].created = merged["head"].modified = FIXED_TIME
        merged.recalcTimestamp = False
        path = os.path.join(out, family + ".ttf")
        merged.save(path)
    font = TTFont(path)
    cmap = font.getBestCmap()
    missing = [c for c in range(0xAC00, 0xD7A4) if c not in cmap]
    if len(cmap) < 20000 or font["name"].getDebugName(1).lower() != family or missing:
        raise SystemExit(f"{family}: 이름이 다르거나 한글 {len(missing)}자가 빠졌습니다.")
    print(f"  {family}.ttf 조각 {len(parts)}개, 글자 {len(cmap)}개")


def main():
    out, deb, *packs = sys.argv[1:]
    nanum(deb, out)
    for p in packs:
        merge(p, out)


if __name__ == "__main__":
    main()
