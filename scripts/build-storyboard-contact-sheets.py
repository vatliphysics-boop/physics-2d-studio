#!/usr/bin/env python3
"""
Builds Storyboard Contact Sheets from the 26 rendered midpoint PNG frames of BAI21-CINEMATIC-FULL:
- `out/bai-21-master/STORYBOARD-26-SCENES.jpg` (Full 26-scene overview board)
- `out/bai-21-master/STORYBOARD-PART1-C01-C13.jpg` (1920x1080 HD Sheet 1: Scenes 01..13)
- `out/bai-21-master/STORYBOARD-PART2-C14-C26.jpg` (1920x1080 HD Sheet 2: Scenes 14..26)
"""

from __future__ import annotations
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

STUDIO_DIR = Path("/Users/vodoandangkhoi/Documents/VIDEO KHOA HỌC NGẮN/physics-2d-studio")
OUT_DIR = STUDIO_DIR / "out" / "bai-21-master"
QA_FRAMES_DIR = OUT_DIR / "qa-26-scenes"
MANIFEST_PATH = STUDIO_DIR / "public" / "audio" / "bai-21-master" / "master26-voice-manifest.json"


def load_vn_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/Library/Fonts/Arial Bold.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ]
        if bold
        else [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/Library/Fonts/Arial.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
        ]
    )
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def fmt_mmss(sec: float) -> str:
    m = int(sec // 60)
    s = int(round(sec % 60))
    if s == 60:
        m += 1
        s = 0
    return f"{m:02d}:{s:02d}"


def make_13_scene_hd_board(items: list[tuple[dict, Image.Image]], header_title: str, out_path: Path) -> None:
    board = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(board)
    header_font = load_vn_font(22, bold=True)
    cell_font = load_vn_font(12, bold=False)
    draw.text((38, 18), header_title, fill=(254, 240, 138), font=header_font)

    # 4 columns x 4 rows (13 scenes + summary slot)
    cols = 4
    cell_w, cell_h = 456, 246
    for idx, (sc, im) in enumerate(items):
        c = idx % cols
        r = idx // cols
        ox = 36 + c * cell_w
        oy = 62 + r * cell_h
        thumb = im.resize((436, 212), Image.Resampling.LANCZOS)
        board.paste(thumb, (ox, oy))
        t0 = fmt_mmss(sc["startFrame"] / 24.0)
        t1 = fmt_mmss(sc["endFrame"] / 24.0)
        label = f"{sc['code']} ({t0}-{t1}) {sc['title']}"
        if len(label) > 62:
            label = label[:60] + "…"
        draw.text((ox + 2, oy + 218), label, fill=(226, 232, 240), font=cell_font)

    board.save(out_path, quality=94)


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    pngs = sorted(QA_FRAMES_DIR.glob("element-*.png"))
    assert len(pngs) == len(manifest["scenes"]), f"Expected {len(manifest['scenes'])} frames, got {len(pngs)}"

    paired = list(zip(manifest["scenes"], [Image.open(p).convert("RGB") for p in pngs]))

    make_13_scene_hd_board(
        paired[:13],
        "STORYBOARD TẬP 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ — PHẦN 1 (CẢNH 01 → CẢNH 13)",
        OUT_DIR / "STORYBOARD-PART1-C01-C13.jpg",
    )
    make_13_scene_hd_board(
        paired[13:],
        "STORYBOARD TẬP 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ — PHẦN 2 (CẢNH 14 → CẢNH 26)",
        OUT_DIR / "STORYBOARD-PART2-C14-C26.jpg",
    )

    # Full 26-scene master sheet (4 cols x 7 rows)
    cols = 4
    rows = 7
    cw, ch = 460, 278
    full = Image.new("RGB", (cols * cw + 48, rows * ch + 76), (14, 18, 26))
    fdraw = ImageDraw.Draw(full)
    full_header_font = load_vn_font(25, bold=True)
    full_cell_font = load_vn_font(12, bold=False)
    fdraw.text(
        (32, 20),
        "MASTER STORYBOARD 26 PHÂN CẢNH — BÀI 21: CẤU TRÚC HẠT NHÂN (1920×1080 @ 24 FPS)",
        fill=(254, 240, 138),
        font=full_header_font,
    )
    for idx, (sc, im) in enumerate(paired):
        c = idx % cols
        r = idx // cols
        ox = 28 + c * cw
        oy = 68 + r * ch
        thumb = im.resize((440, 247), Image.Resampling.LANCZOS)
        full.paste(thumb, (ox, oy))
        t0 = fmt_mmss(sc["startFrame"] / 24.0)
        t1 = fmt_mmss(sc["endFrame"] / 24.0)
        flabel = f"{sc['code']} [{t0}-{t1}] {sc['title']}"
        if len(flabel) > 64:
            flabel = flabel[:62] + "…"
        fdraw.text(
            (ox + 2, oy + 252),
            flabel,
            fill=(226, 232, 240),
            font=full_cell_font,
        )

    full.save(OUT_DIR / "STORYBOARD-26-SCENES.jpg", quality=94)
    print("✅ Saved STORYBOARD-PART1, STORYBOARD-PART2, and STORYBOARD-26-SCENES.jpg")


if __name__ == "__main__":
    main()
