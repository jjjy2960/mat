"""프로그램 아이콘(assets/app.ico) 그리기: 귀퉁이를 접은 종이와 오른쪽 화살표.

쓰는 법: python3 tools/make_icon.py     (Pillow 필요. 아이콘을 고칠 때만)
좌표는 16칸 모눈 기준이고 크기마다 픽셀에 맞춰 반올림한다. 그래서 16픽셀에서도 선이 흐려지지 않는다.
"""
import io
import struct
import sys
from pathlib import Path

from PIL import Image, ImageDraw

BLUE = (0x0F, 0x56, 0x83, 255)
FOLD = (0xBF, 0xD9, 0xE8, 255)
WHITE = (255, 255, 255, 255)
SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256]
OVER = 8  # 비스듬한 선만 부드럽게 하려고 크게 그려 줄인다


def draw(size):
    u = size / 16
    image = Image.new("RGBA", (size * OVER, size * OVER))
    d = ImageDraw.Draw(image)

    def shape(points, color):
        """픽셀 좌표의 다각형. Pillow는 오른쪽·아래 끝 점까지 칠하므로 그만큼 뺀다."""
        cx = sum(x for x, _ in points) / len(points)
        cy = sum(y for _, y in points) / len(points)
        d.polygon([(x * OVER - (x > cx), y * OVER - (y > cy)) for x, y in points], fill=color)

    line = max(1, round(u))
    left, top, right, bottom, fold = round(1.4 * u), 0, size - round(1.4 * u), size, round(5 * u)
    cut = round(line * 0.6)  # 비스듬한 선도 같은 두께로 보이게

    shape([(left, top), (right - fold, top), (right, top + fold), (right, bottom), (left, bottom)], BLUE)
    shape([(left + line, top + line), (right - fold - cut, top + line), (right - line, top + fold + cut),
           (right - line, bottom - line), (left + line, bottom - line)], WHITE)
    shape([(right - fold - cut, top), (right - fold, top), (right, top + fold), (right, top + fold + cut), (right - fold - cut, top + fold + cut)], BLUE)
    if size >= 32:
        shape([(right - fold - cut + line, top + line * 2), (right - line * 2, top + fold + cut - line), (right - fold - cut + line, top + fold + cut - line)], FOLD)

    # 화살표: 몸통은 픽셀에 맞춘 네모, 머리는 45도 세모
    half = max(1, round(0.95 * u))
    middle, head = round(10.5 * u), round(3 * u)
    tail, tip = left + line + round(1.6 * u), right - line - round(1.4 * u)
    shape([(tail, middle - half), (tip - head, middle - half), (tip - head, middle + half), (tail, middle + half)], BLUE)
    shape([(tip - head, middle - head), (tip, middle), (tip - head, middle + head)], BLUE)
    return image.resize((size, size), Image.BOX)


def bitmap(im):
    """아이콘 안의 32비트 비트맵. 작은 크기를 PNG로 넣으면 읽지 못하는 프로그램이 있다."""
    pixels = im.transpose(Image.FLIP_TOP_BOTTOM).tobytes("raw", "BGRA")
    mask = bytes((im.width + 31) // 32 * 4 * im.height)
    return struct.pack("<IiiHHIIiiII", 40, im.width, im.height * 2, 1, 32, 0, len(pixels) + len(mask), 0, 0, 0, 0) + pixels + mask


def png(im):
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    return b.getvalue()


def write_ico(images, path):
    parts = [png(im) if im.width == 256 else bitmap(im) for im in images]
    offset = 6 + 16 * len(parts)
    head = struct.pack("<HHH", 0, 1, len(parts))
    for im, data in zip(images, parts):
        side = im.width % 256  # 256은 0으로 적는다
        head += struct.pack("<BBBBHHII", side, side, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    path.write_bytes(head + b"".join(parts))


def main():
    images = [draw(s) for s in SIZES]
    write_ico(images, Path(__file__).resolve().parent.parent / "assets" / "app.ico")
    if len(sys.argv) > 1:  # 확인용 그림
        sheet = Image.new("RGB", (1160, 560), (243, 243, 243))
        ImageDraw.Draw(sheet).rectangle([0, 280, 1160, 560], fill=(32, 32, 32))
        for y in (0, 280):
            x = 10
            for im in images:
                big = im.resize((im.width * 10, im.height * 10), Image.NEAREST) if im.width == 16 else im
                sheet.paste(big, (x, y + 10), big)
                x += big.width + 14
        sheet.save(sys.argv[1])


if __name__ == "__main__":
    main()
