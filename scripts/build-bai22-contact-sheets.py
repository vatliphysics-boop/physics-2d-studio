#!/usr/bin/env python3
"""
Builds 30-Scene Storyboard Contact Sheets & Close-Up Lip-Sync Verification Sheet for Bài 22
with native macOS TrueType Vietnamese typography!
"""

from __future__ import annotations
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "public" / "audio" / "bai22" / "bai22-voice-manifest.json"
FRAMES_DIR = ROOT / "output" / "bai22" / "qa-30-scenes"
OUT_DIR = ROOT / "output" / "bai22"
DOCS_DIR = OUT_DIR / "docs"


def load_vn_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/System/Library/Fonts/HelveticaNeue.ttc",
        ]
        if bold
        else [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/HelveticaNeue.ttc",
        ]
    )
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def make_grid(items: list[tuple[str, Image.Image]], cols: int, cell_w: int, cell_h: int, header_text: str, out_path: Path) -> None:
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w + 24, rows * cell_h + 62), (12, 17, 28))
    draw = ImageDraw.Draw(sheet)
    h_font = load_vn_font(20, bold=True)
    c_font = load_vn_font(15, bold=False)
    draw.text((20, 18), header_text, fill=(253, 224, 71), font=h_font)

    for idx, (caption, im) in enumerate(items):
        r = idx // cols
        c = idx % cols
        ox = 12 + c * cell_w
        oy = 54 + r * cell_h
        thumb = im.convert("RGB").resize((cell_w - 16, cell_h - 36), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (ox + 8, oy + 4))
        draw.text((ox + 10, oy + cell_h - 27), caption, fill=(226, 232, 240), font=c_font)

    sheet.save(out_path, quality=94)


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    pngs = sorted(FRAMES_DIR.glob("*.png"))
    if len(pngs) < 30:
        raise RuntimeError(f"Expected 30 scene frames in {FRAMES_DIR}, found {len(pngs)}")

    all_items: list[tuple[str, Image.Image]] = []
    for idx, sc in enumerate(manifest["scenes"]):
        im = Image.open(pngs[idx])
        t_start = sc["startFrame"] / 24.0
        mm = int(t_start // 60)
        ss = int(t_start % 60)
        label = f"{sc['code']} ({mm:02d}:{ss:02d}) {sc['title']}"
        all_items.append((label, im))

    make_grid(
        all_items,
        cols=5,
        cell_w=384,
        cell_h=248,
        header_text="HÀNH TRÌNH KHÁM PHÁ VẬT LÍ — TẬP 02 (BÀI 22): STORYBOARD 30 PHÂN CẢNH CHÍNH THỨC",
        out_path=OUT_DIR / "STORYBOARD-30-SCENES.jpg",
    )
    make_grid(
        all_items[:15],
        cols=3,
        cell_w=632,
        cell_h=390,
        header_text="STORYBOARD CHI TIẾT PHẦN 1 (CẢNH 01 – CẢNH 15): RUTHERFORD, BUỒNG SƯƠNG BLACKETT & BẢO TOÀN",
        out_path=OUT_DIR / "STORYBOARD-PART1-C01-C15.jpg",
    )
    make_grid(
        all_items[15:],
        cols=3,
        cell_w=632,
        cell_h=390,
        header_text="STORYBOARD CHI TIẾT PHẦN 2 (CẢNH 16 – CẢNH 30): LỰC HẠT NHÂN, ĐỘ HỤT KHỐI, PHÂN HẠCH & TỔNG HỢP",
        out_path=OUT_DIR / "STORYBOARD-PART2-C16-C30.jpg",
    )

    closeup_indices = [0, 1, 6, 8, 9, 14, 18, 19, 21, 29]
    crop_items: list[tuple[str, Image.Image]] = []
    for idx in closeup_indices:
        sc = manifest["scenes"][idx]
        im = Image.open(pngs[idx]).convert("RGB")
        crop = im.crop((20, 160, 620, 620))
        crop_items.append((f"{sc['code']} - {sc['title']} (Cận mặt QA)", crop))

    make_grid(
        crop_items,
        cols=5,
        cell_w=380,
        cell_h=318,
        header_text="KIỂM ĐỊNH CẬN MẶT TRỰC TIẾP TRÊN KHUNG HÌNH RENDER 1080p — 1 MIỆNG DUY NHẤT, KHÔNG CHỒNG MŨI",
        out_path=DOCS_DIR / "closeup_scenes_mouth_sheet.jpg",
    )
    print("✅ Saved Unicode Vietnamese STORYBOARD-30-SCENES.jpg, PART1/PART2, and closeup_scenes_mouth_sheet.jpg")


if __name__ == "__main__":
    main()
