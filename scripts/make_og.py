#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rundown 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
OK = (28, 92, 70)
SIGNAL = (161, 63, 38)
AMBER = (125, 98, 8)
PLUM = (107, 74, 122)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size): return _font(FONT_SANS, size)
def sans_b(size): return _font(FONT_SANS_B, size)
def serif_b(size): return _font(FONT_SERIF_B, size)
def mono(size): return _font(FONT_MONO, size)


def icons() -> None:
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Rundown">
<rect width="64" height="64" rx="13" fill="#22304d"/>
<rect x="14" y="17" width="22" height="7" rx="2" fill="#f6f3e9"/>
<rect x="38" y="17" width="12" height="7" rx="2" fill="#c45c3a"/>
<rect x="14" y="28" width="14" height="7" rx="2" fill="#f6f3e9"/>
<rect x="30" y="28" width="20" height="7" rx="2" fill="#3f8a6c"/>
<rect x="14" y="39" width="27" height="7" rx="2" fill="#f6f3e9"/>
<rect x="43" y="39" width="7" height="7" rx="2" fill="#c45c3a"/>
</svg>
"""
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    def draw(d, s):
        def r(x, y, w, h, rad, color):
            d.rounded_rectangle([x * s, y * s, (x + w) * s, (y + h) * s], radius=rad * s, fill=color)
        r(14, 17, 22, 7, 2, CARD)
        r(38, 17, 12, 7, 2, SIGNAL)
        r(14, 28, 14, 7, 2, CARD)
        r(30, 28, 20, 7, 2, (63, 138, 108))
        r(14, 39, 27, 7, 2, CARD)
        r(43, 39, 7, 7, 2, SIGNAL)

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        draw(d, size / 64)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.text((73, 70), "RD", font=mono(24), fill=(243, 244, 248))
    d.text((136, 58), "Rundown", font=serif_b(40), fill=INK)
    d.text((138, 104), "연수 시간 설계 · a day in minutes", font=sans(19), fill=MUT)

    d.text((64, 168), "4시간 연수,", font=serif_b(58), fill=INK)
    d.text((64, 240), "시간은 어디로 갔나", font=serif_b(58), fill=INK)
    d.text((64, 330), "세션을 한 줄씩 적으면 진행표가 되고, 가용 시간·실습 비율·연속 강의·", font=sans(23), fill=INK2)
    d.text((64, 366), "휴식·목표 커버를 함께 셉니다. 입력은 브라우저를 떠나지 않습니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([764, 150, 1136, 470], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((792, 174), "표본 · 하루 연수", font=sans_b(20), fill=INK)
    d.rounded_rectangle([792, 210, 864, 282], radius=12, fill=(247, 230, 224), outline=(168, 52, 31), width=2)
    d.text((806, 226), "F", font=serif_b(40), fill=SIGNAL)
    d.text((882, 218), "43.0", font=serif_b(52), fill=NAVY)
    d.text((992, 248), "/ 100", font=mono(21), fill=FAINT)
    y = 306
    for label, mins, color in [("강의", 10, NAVY), ("강의", 100, NAVY), ("강의", 95, NAVY), ("휴식", 40, (201, 194, 174)), ("발표", 95, PLUM), ("토론", 40, AMBER)]:
        width = int(mins * 1.5)
        d.rounded_rectangle([792, y, min(1112, 792 + width), y + 14], radius=4, fill=color)
        d.text((792 + min(1112, 792 + width) + 8 if 792 + width < 1090 else 1096, y - 4), str(mins), font=mono(12), fill=MUT)
        y += 22
    d.text((792, 436), "가용 480분 · 배정 500분 (20분 초과)", font=sans(15), fill=SIGNAL)
    d.text((64, 536), "changgi.github.io/rundown · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
