#!/usr/bin/env python3
"""
Master Mouthless-Base & Pose-Anchored Viseme Pipeline (V2.1 — Complete Cast)
----------------------------------------------------------------------------
Fixes 100% of the "mouth shifted onto nose / double mouth" artifact across ALL
9 Linh speaking poses and ALL 6 Alpha narrative speaking poses:
1. Strictly preserves all nose ink & nostril shading (y <= nose_safe_y is untouched).
2. Pre-cleans any dark hair/outline pixels from the exterior Dirichlet boundary so zero
   dark hair smudge can ever bleed into the cheek during harmonic Laplace inpainting.
3. Completely erases the native painted mouth on each speaking pose, saving
   `*-mouthless.png` sprites in `public/art-direction/master-sprites/`.
4. Generates clean, color-calibrated viseme sets (`rest`, `m`, `a`, `e`, `o`, `smile`)
   for `sunlit` (Linh Concept A1), `darkroom` (Linh Concept A2), and `solar` (Alpha).
5. Exports `mouth-anchors.json` with verified `mouthTopY > noseInkBottomY` assertions
   and builds 300%-zoom visual QA proof sheets (`mouth_fix_qa_linh.jpg`, `mouth_fix_qa_alpha.jpg`).
"""

from __future__ import annotations
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

STUDIO_DIR = Path("/Users/vodoandangkhoi/Documents/VIDEO KHOA HỌC NGẮN/physics-2d-studio")
PHASE_C_SPRITES = STUDIO_DIR / "public" / "art-direction" / "phase-c-sprites"
MASTER_SPRITES = STUDIO_DIR / "public" / "art-direction" / "master-sprites"
QA_DIR = Path("/Users/vodoandangkhoi/.gemini/antigravity/brain/bd062b19-b7fc-4310-b973-0a9021c9875b/scratch/mouth_audit")


def harmonic_erase_mouth(
    rgba: np.ndarray,
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    nose_safe_y: int,
    chin_safe_x_right: int | None = None,
    chin_safe_y_bottom: int | None = None,
    seed: int = 2101,
) -> np.ndarray:
    """
    Erase native painted mouth inside an elliptical mask centered at (cx, cy) with radii (rx, ry),
    clamped strictly to y >= nose_safe_y (never touching nose tip/nostrils) and inside skin.
    """
    out = rgba.copy().astype(np.float32)
    h, w, _ = out.shape
    yy, xx = np.mgrid[0:h, 0:w]

    norm_d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    interior_opaque = ndimage.binary_erosion(out[:, :, 3] > 200, iterations=4)
    mask = (norm_d <= 1.0) & (yy >= nose_safe_y) & interior_opaque

    if chin_safe_x_right is not None:
        mask &= xx <= chin_safe_x_right
    if chin_safe_y_bottom is not None:
        mask &= yy <= chin_safe_y_bottom

    if not mask.any():
        return rgba.copy()

    solve_mask = ndimage.binary_dilation(mask, iterations=1) & (yy >= nose_safe_y) & interior_opaque
    if chin_safe_x_right is not None:
        solve_mask &= xx <= chin_safe_x_right
    if chin_safe_y_bottom is not None:
        solve_mask &= yy <= chin_safe_y_bottom

    # Sample clean skin pixels in a 5px exterior ring (excluding dark hair/ink lines with luma < 122)
    ring = ndimage.binary_dilation(solve_mask, iterations=5) & (~solve_mask) & (out[:, :, 3] > 220)
    luma = 0.299 * out[:, :, 0] + 0.587 * out[:, :, 1] + 0.114 * out[:, :, 2]
    clean_ring = ring & (luma > 122)
    if clean_ring.sum() > 8:
        med_rgb = np.median(out[clean_ring, :3], axis=0)
    else:
        med_rgb = np.median(out[ring, :3], axis=0)

    # Create a solver working copy where ANY dark hair/ink pixels touching the exterior boundary
    # are temporarily clamped to med_rgb so dark hair NEVER bleeds into the Laplace solution!
    work_rgb = out[:, :, :3].copy()
    near_boundary_dark = (
        ndimage.binary_dilation(solve_mask, iterations=3)
        & (~solve_mask)
        & ((luma < 122) | (out[:, :, 3] <= 200))
    )
    work_rgb[near_boundary_dark] = med_rgb
    work_rgb[solve_mask] = med_rgb

    ys, xs = np.where(solve_mask)
    y0, y1 = max(1, int(ys.min()) - 2), min(h - 2, int(ys.max()) + 2)
    x0, x1 = max(1, int(xs.min()) - 2), min(w - 2, int(xs.max()) + 2)

    sub_rgb = work_rgb[y0 : y1 + 1, x0 : x1 + 1].copy()
    sub_m = solve_mask[y0 : y1 + 1, x0 : x1 + 1]

    for _ in range(700):
        avg = 0.25 * (
            np.roll(sub_rgb, 1, axis=0)
            + np.roll(sub_rgb, -1, axis=0)
            + np.roll(sub_rgb, 1, axis=1)
            + np.roll(sub_rgb, -1, axis=1)
        )
        sub_rgb[sub_m] = avg[sub_m]

    rng = np.random.default_rng(seed)
    grain = rng.normal(0.0, 1.35, size=(sub_rgb.shape[0], sub_rgb.shape[1], 1)).astype(np.float32)
    sub_rgb[sub_m] = np.clip(sub_rgb[sub_m] + grain[sub_m], 0.0, 255.0)

    # Smooth 2px feathered blend strictly inside solve_mask (never altering hair/nose outside!)
    dist_in = ndimage.distance_transform_edt(sub_m)
    blend = np.clip(dist_in / 2.0, 0.0, 1.0)[:, :, None]
    orig_sub = out[y0 : y1 + 1, x0 : x1 + 1, :3]
    out[y0 : y1 + 1, x0 : x1 + 1, :3] = orig_sub * (1.0 - blend) + sub_rgb * blend

    return np.round(out).astype(np.uint8)


def extract_clean_viseme_lips_only(src_rgba: np.ndarray, mode: str = "sunlit") -> Image.Image:
    arr = src_rgba.astype(np.float32)
    h, w, _ = arr.shape
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3] / 255.0

    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    rad = np.sqrt(((xx - cx) / (w * 0.45)) ** 2 + ((yy - cy) / (h * 0.45)) ** 2)
    skin_ring = (rad > 0.62) & (rad < 0.92) & (a > 0.2)
    skin_rgb = np.median(arr[skin_ring, :3], axis=0) if skin_ring.sum() > 8 else np.array([224.0, 173.0, 134.0])

    color_diff = np.linalg.norm(arr[:, :, :3] - skin_rgb[None, None, :], axis=2)
    lip_core = np.clip((color_diff - 8.0) / 22.0, 0.0, 1.0)
    center_ell = np.clip(1.0 - np.sqrt(((xx - cx) / (w * 0.44)) ** 2 + ((yy - cy) / (h * 0.40)) ** 2), 0.0, 1.0)
    new_a = a * np.clip(lip_core * 0.88 + (center_ell ** 1.35) * 0.55, 0.0, 1.0)
    new_a = ndimage.gaussian_filter(new_a, sigma=0.65)
    new_a = np.clip(new_a * 1.15, 0.0, 1.0)

    rgb = arr[:, :, :3].copy()
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    is_teeth = (luma > 205) & (chroma < 38)

    if mode == "darkroom":
        graded = np.stack([rgb[:, :, 0] * 0.87, rgb[:, :, 1] * 0.79, rgb[:, :, 2] * 0.71], axis=2)
        teeth_rgb = np.stack([rgb[:, :, 0] * 0.90, rgb[:, :, 1] * 0.92, rgb[:, :, 2] * 0.88], axis=2)
        rgb = np.where(is_teeth[:, :, None], teeth_rgb, graded)

    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[:, :, :3] = np.clip(np.round(rgb), 0, 255).astype(np.uint8)
    out[:, :, 3] = np.clip(np.round(new_a * 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(out)


def build_alpha_boy_visemes(out_dir: Path) -> None:
    """
    Paint crisp, expressive hand-inked gouache boy visemes (64x44 RGBA) for Alpha's golden solar face
    (warm dark-umber ink #4A250B, coral-terracotta oral cavity #8C2D19, warm tongue #D96B43, ivory upper teeth #FFFDF5)
    — zero female lipstick contour!
    """
    from PIL import ImageFilter

    W, H = 96, 64  # Draw at 1.5x supersampled resolution then downsample smoothly

    def new_canvas():
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        return im, ImageDraw.Draw(im)

    ink = (72, 34, 10, 245)
    cavity = (122, 36, 22, 245)
    tongue = (214, 98, 64, 240)
    teeth = (255, 251, 235, 248)
    lip_shadow = (196, 118, 42, 145)

    # 1. rest: clean warm confident boyish slight closed grin line + subtle lower lip shadow
    im, d = new_canvas()
    d.arc([18, 16, 78, 38], start=12, end=168, fill=ink, width=4)
    d.arc([34, 34, 62, 45], start=20, end=160, fill=lip_shadow, width=3)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-rest.png"
    )

    # 2. smile: brighter upward boyish smile
    im, d = new_canvas()
    d.arc([14, 10, 82, 40], start=10, end=170, fill=ink, width=4)
    d.arc([34, 35, 62, 46], start=20, end=160, fill=lip_shadow, width=3)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-smile.png"
    )

    # 3. m: pressed bilabial consonant line
    im, d = new_canvas()
    d.line([(20, 31), (48, 33), (76, 31)], fill=ink, width=4)
    d.ellipse([17, 28, 23, 34], fill=ink)
    d.ellipse([73, 28, 79, 34], fill=ink)
    d.arc([36, 34, 60, 44], start=15, end=165, fill=lip_shadow, width=3)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-m.png"
    )

    # 4. e: wide open cheerful speaking vowel with upper teeth bar
    im, d = new_canvas()
    d.chord([16, 14, 80, 50], start=0, end=180, fill=cavity, outline=ink, width=4)
    d.polygon([(20, 29), (76, 29), (72, 36), (24, 36)], fill=teeth)
    d.ellipse([28, 39, 68, 50], fill=tongue)
    d.chord([16, 14, 80, 50], start=0, end=180, fill=None, outline=ink, width=4)
    d.line([(16, 31), (80, 31)], fill=ink, width=4)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-e.png"
    )

    # 5. a: tall open energetic vowel ('a' / laugh / exclamation)
    im, d = new_canvas()
    d.rounded_rectangle([20, 14, 76, 54], radius=16, fill=cavity, outline=ink, width=4)
    d.polygon([(25, 17), (71, 17), (68, 25), (28, 25)], fill=teeth)
    d.ellipse([28, 36, 68, 52], fill=tongue)
    d.rounded_rectangle([20, 14, 76, 54], radius=16, fill=None, outline=ink, width=4)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-a.png"
    )

    # 6. o: rounded surprised / 'o' / 'u' vowel
    im, d = new_canvas()
    d.ellipse([29, 15, 67, 51], fill=cavity, outline=ink, width=4)
    d.ellipse([35, 35, 61, 49], fill=tongue)
    d.ellipse([29, 15, 67, 51], fill=None, outline=ink, width=4)
    im.filter(ImageFilter.GaussianBlur(0.35)).resize((64, 42), Image.Resampling.LANCZOS).save(
        out_dir / "alpha-solar-mouth-o.png"
    )


def make_wide_e_and_smile_visemes(mouth_a: Image.Image, mouth_rest: Image.Image) -> tuple[Image.Image, Image.Image]:
    ew = int(round(mouth_a.width * 1.08))
    eh = int(round(mouth_a.height * 0.74))
    vis_e = mouth_a.resize((ew, eh), Image.Resampling.LANCZOS)

    arr = np.array(mouth_rest).astype(np.float32)
    h, w, _ = arr.shape
    cx = (w - 1) / 2.0
    warped = np.zeros_like(arr)
    for x in range(w):
        nx = (x - cx) / max(1.0, cx)
        shift_y = (nx * nx) * 3.4
        for y in range(h):
            sy = y + shift_y
            y0 = int(np.floor(sy))
            y1 = y0 + 1
            wy = sy - y0
            if 0 <= y0 < h - 1:
                warped[y, x] = arr[y0, x] * (1 - wy) + arr[y1, x] * wy
            elif 0 <= y0 < h:
                warped[y, x] = arr[y0, x]
    vis_smile = Image.fromarray(np.clip(np.round(warped), 0, 255).astype(np.uint8))
    return vis_e, vis_smile


def render_qa_sheet(title_out: Path, rows_data: list[tuple[str, float, list[Image.Image], tuple[int, int, int, int]]]) -> None:
    qa_cols = 7
    cell_w, cell_h = 210, 195
    qa_sheet = Image.new("RGB", (qa_cols * cell_w, len(rows_data) * cell_h + 42), (20, 24, 32))
    qdraw = ImageDraw.Draw(qa_sheet)
    headers = ["1. Native Sprite", "2. Mouthless Base", "3. rest", "4. m", "5. e", "6. a", "7. o"]
    for c_idx, h_text in enumerate(headers):
        qdraw.text((c_idx * cell_w + 12, 12), h_text, fill=(254, 240, 138))

    for r_idx, (pose_id, clearance_px, variants, (x0, y0, x1, y1)) in enumerate(rows_data):
        for c_idx, var_im in enumerate(variants):
            bg = Image.new("RGBA", var_im.size, (38, 44, 56, 255))
            bg.alpha_composite(var_im)
            crop = bg.crop((x0, y0, x1, y1)).convert("RGB")
            scale = min((cell_w - 14) / crop.width, (cell_h - 28) / crop.height)
            nw, nh = int(crop.width * scale), int(crop.height * scale)
            zoom = crop.resize((nw, nh), Image.Resampling.LANCZOS)
            ox = c_idx * cell_w + (cell_w - nw) // 2
            oy = 42 + r_idx * cell_h + (cell_h - 20 - nh) // 2
            qa_sheet.paste(zoom, (ox, oy))
            if c_idx == 0:
                qdraw.text((ox, oy + nh + 2), f"{pose_id} (+{clearance_px}px)", fill=(200, 230, 255))
    qa_sheet.save(title_out, quality=95)


def main() -> None:
    MASTER_SPRITES.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    raw_visemes = {
        "rest": np.array(Image.open(PHASE_C_SPRITES / "linh-mouth-rest.png").convert("RGBA")),
        "m": np.array(Image.open(PHASE_C_SPRITES / "linh-mouth-m.png").convert("RGBA")),
        "a": np.array(Image.open(PHASE_C_SPRITES / "linh-mouth-a.png").convert("RGBA")),
        "o": np.array(Image.open(PHASE_C_SPRITES / "linh-mouth-o.png").convert("RGBA")),
    }

    for palette in ("sunlit", "darkroom"):
        prefix = f"linh-{palette}"
        v_rest = extract_clean_viseme_lips_only(raw_visemes["rest"], mode=palette)
        v_m = extract_clean_viseme_lips_only(raw_visemes["m"], mode=palette)
        v_a = extract_clean_viseme_lips_only(raw_visemes["a"], mode=palette)
        v_o = extract_clean_viseme_lips_only(raw_visemes["o"], mode=palette)
        v_e, v_smile = make_wide_e_and_smile_visemes(v_a, v_rest)

        v_rest.save(MASTER_SPRITES / f"{prefix}-mouth-rest.png")
        v_m.save(MASTER_SPRITES / f"{prefix}-mouth-m.png")
        v_a.save(MASTER_SPRITES / f"{prefix}-mouth-a.png")
        v_o.save(MASTER_SPRITES / f"{prefix}-mouth-o.png")
        v_e.save(MASTER_SPRITES / f"{prefix}-mouth-e.png")
        v_smile.save(MASTER_SPRITES / f"{prefix}-mouth-smile.png")

    build_alpha_boy_visemes(MASTER_SPRITES)

    pose_specs = {
        # --- LINH PHASE C POSES (5) ---
        "linh-ots-pose-b-lift-marble": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ots-pose-b-lift-marble.png",
            "nose_ink_bottom_y": 170,
            "nose_safe_y": 175,
            "erase": (232.0, 187.5, 20.5, 12.5),
            "chin_safe_x_right": 251,
            "anchor": {"x": 232, "y": 187, "width": 44, "height": 29, "angleDeg": -5.0, "palette": "sunlit"},
            "qa_crop": (185, 138, 275, 218),
        },
        "linh-ots-pose-c-question": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ots-pose-c-question.png",
            "nose_ink_bottom_y": 172,
            "nose_safe_y": 177,
            "erase": (225.0, 191.0, 19.5, 13.5),
            "chin_safe_x_right": 244,
            "anchor": {"x": 225, "y": 190, "width": 44, "height": 29, "angleDeg": -1.5, "palette": "sunlit"},
            "qa_crop": (180, 138, 270, 218),
        },
        "linh-ecu-1-focus": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ecu-1-focus.png",
            "nose_ink_bottom_y": 260,
            "nose_safe_y": 266,
            "erase": (250.0, 282.5, 30.0, 15.5),
            "chin_safe_x_right": 276,
            "anchor": {"x": 252, "y": 282, "width": 68, "height": 44, "angleDeg": 2.0, "palette": "darkroom"},
            "qa_crop": (195, 218, 310, 315),
        },
        "linh-ecu-2-startle": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ecu-2-startle.png",
            "nose_ink_bottom_y": 229,
            "nose_safe_y": 236,
            "erase": (255.5, 256.5, 24.5, 18.5),
            "chin_safe_x_right": 280,
            "anchor": {"x": 256, "y": 256, "width": 62, "height": 42, "angleDeg": -1.5, "palette": "darkroom"},
            "qa_crop": (195, 190, 310, 290),
        },
        "linh-ecu-3-eureka": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ecu-3-eureka.png",
            "nose_ink_bottom_y": 231,
            "nose_safe_y": 238,
            "erase": (246.5, 259.0, 39.5, 20.5),
            "chin_safe_x_right": 283,
            "anchor": {"x": 249, "y": 257, "width": 72, "height": 46, "angleDeg": 3.5, "palette": "darkroom"},
            "qa_crop": (190, 190, 310, 292),
        },
        # --- LINH MASTER NEW POSES (4) ---
        "linh-master-1-microscope": {
            "char": "linh",
            "src": MASTER_SPRITES / "linh-master-1-microscope.png",
            "nose_ink_bottom_y": 152,
            "nose_safe_y": 157,
            "erase": (248.5, 169.0, 16.5, 10.5),
            "chin_safe_x_right": 263,
            "anchor": {"x": 249, "y": 169, "width": 36, "height": 24, "angleDeg": 4.0, "palette": "sunlit"},
            "qa_crop": (205, 118, 285, 196),
        },
        "linh-master-2-notebook": {
            "char": "linh",
            "src": MASTER_SPRITES / "linh-master-2-notebook.png",
            "nose_ink_bottom_y": 158,
            "nose_safe_y": 162,
            "erase": (234.5, 173.0, 22.0, 10.5),
            "chin_safe_x_right": 255,
            "anchor": {"x": 235, "y": 173, "width": 42, "height": 27, "angleDeg": 2.0, "palette": "sunlit"},
            "qa_crop": (190, 122, 275, 202),
        },
        "linh-master-3-explain": {
            "char": "linh",
            "src": MASTER_SPRITES / "linh-master-3-explain.png",
            "nose_ink_bottom_y": 148,
            "nose_safe_y": 153,
            "erase": (244.5, 165.5, 27.0, 11.5),
            "chin_safe_x_right": 272,
            "anchor": {"x": 245, "y": 166, "width": 48, "height": 30, "angleDeg": 0.0, "palette": "sunlit"},
            "qa_crop": (195, 112, 290, 195),
        },
        "linh-master-4-viewer": {
            "char": "linh",
            "src": MASTER_SPRITES / "linh-master-4-viewer.png",
            "nose_ink_bottom_y": 151,
            "nose_safe_y": 156,
            "erase": (224.0, 168.0, 27.5, 11.5),
            "chin_safe_x_right": 256,
            "anchor": {"x": 224, "y": 168, "width": 48, "height": 30, "angleDeg": 0.0, "palette": "sunlit"},
            "qa_crop": (175, 115, 272, 198),
        },
        # --- ALPHA SPEAKING POSES (6) ---
        "alpha-pose-1-wave": {
            "char": "alpha",
            "src": PHASE_C_SPRITES / "alpha-pose-1-wave.png",
            "nose_ink_bottom_y": 154,
            "nose_safe_y": 157,
            "erase": (292.0, 167.0, 22.5, 13.5),
            "chin_safe_x_right": 312,
            "anchor": {"x": 291, "y": 167, "width": 31, "height": 20, "angleDeg": -8.0, "palette": "solar"},
            "qa_crop": (250, 120, 326, 192),
        },
        "alpha-pose-4-shock": {
            "char": "alpha",
            "src": PHASE_C_SPRITES / "alpha-pose-4-shock.png",
            "nose_ink_bottom_y": 122,
            "nose_safe_y": 126,
            "erase": (321.5, 141.0, 18.5, 16.0),
            "chin_safe_x_right": 340,
            "anchor": {"x": 321, "y": 141, "width": 34, "height": 24, "angleDeg": 0.0, "palette": "solar"},
            "qa_crop": (280, 92, 362, 168),
        },
        "alpha-master-1-timetravel": {
            "char": "alpha",
            "src": MASTER_SPRITES / "alpha-master-1-timetravel.png",
            "nose_ink_bottom_y": 70,
            "nose_safe_y": 74,
            "erase": (294.5, 81.0, 19.5, 8.5),
            "chin_safe_x_right": 312,
            "anchor": {"x": 295, "y": 81, "width": 30, "height": 19, "angleDeg": -3.0, "palette": "solar"},
            "qa_crop": (250, 42, 326, 108),
        },
        "alpha-master-2-count22": {
            "char": "alpha",
            "src": MASTER_SPRITES / "alpha-master-2-count22.png",
            "nose_ink_bottom_y": 54,
            "nose_safe_y": 58,
            "erase": (260.5, 65.0, 19.5, 8.5),
            "chin_safe_x_right": 281,
            "anchor": {"x": 261, "y": 65, "width": 29, "height": 19, "angleDeg": -2.0, "palette": "solar"},
            "qa_crop": (222, 26, 298, 92),
        },
        "alpha-master-3-ponder": {
            "char": "alpha",
            "src": MASTER_SPRITES / "alpha-master-3-ponder.png",
            "nose_ink_bottom_y": 174,
            "nose_safe_y": 177,
            "erase": (215.5, 182.5, 15.0, 5.5),
            "chin_safe_x_right": 231,
            "chin_safe_y_bottom": 185,
            "anchor": {"x": 215, "y": 182, "width": 25, "height": 16, "angleDeg": 4.0, "palette": "solar"},
            "qa_crop": (175, 142, 255, 208),
        },
        "alpha-master-4-invite": {
            "char": "alpha",
            "src": MASTER_SPRITES / "alpha-master-4-invite.png",
            "nose_ink_bottom_y": 58,
            "nose_safe_y": 62,
            "erase": (272.5, 69.0, 19.5, 8.5),
            "chin_safe_x_right": 293,
            "anchor": {"x": 272, "y": 69, "width": 30, "height": 19, "angleDeg": 0.0, "palette": "solar"},
            "qa_crop": (234, 30, 310, 96),
        },
    }

    anchors_manifest: dict[str, dict] = {}
    linh_rows = []
    alpha_rows = []

    for idx, (pose_id, spec) in enumerate(pose_specs.items()):
        orig_im = Image.open(spec["src"]).convert("RGBA")
        orig_arr = np.array(orig_im)
        ecx, ecy, erx, ery = spec["erase"]
        mouthless_arr = harmonic_erase_mouth(
            orig_arr,
            cx=ecx,
            cy=ecy,
            rx=erx,
            ry=ery,
            nose_safe_y=spec["nose_safe_y"],
            chin_safe_x_right=spec.get("chin_safe_x_right"),
            chin_safe_y_bottom=spec.get("chin_safe_y_bottom"),
            seed=2200 + idx,
        )
        mouthless_im = Image.fromarray(mouthless_arr)
        out_name = f"{pose_id}-mouthless.png"
        mouthless_im.save(MASTER_SPRITES / out_name)

        anc = spec["anchor"]
        visible_lip_top_y = anc["y"] - anc["height"] * 0.28
        clearance_px = round(visible_lip_top_y - spec["nose_ink_bottom_y"], 2)
        assert clearance_px >= 2.5, (
            f"MOUTH ANCHOR TOO CLOSE TO NOSE on {pose_id}: lip_top={visible_lip_top_y}, nose={spec['nose_ink_bottom_y']}"
        )

        prefix = "alpha-solar" if anc["palette"] == "solar" else f"linh-{anc['palette']}"
        anchors_manifest[pose_id] = {
            "character": spec["char"],
            "canvasSize": [orig_im.width, orig_im.height],
            "nativeSprite": str(spec["src"].relative_to(STUDIO_DIR / "public")),
            "mouthlessSprite": f"art-direction/master-sprites/{out_name}",
            "visemePrefix": f"art-direction/master-sprites/{prefix}-mouth",
            "noseInkBottomY": spec["nose_ink_bottom_y"],
            "noseSafeFloorY": spec["nose_safe_y"],
            "visibleLipClearancePx": clearance_px,
            **anc,
        }

        variants = [orig_im, mouthless_im]
        for v_code in ("rest", "m", "e", "a", "o"):
            comp = mouthless_im.copy()
            v_im = Image.open(MASTER_SPRITES / f"{prefix}-mouth-{v_code}.png").convert("RGBA")
            v_scaled = v_im.resize((anc["width"], anc["height"]), Image.Resampling.LANCZOS)
            v_rot = v_scaled.rotate(-anc["angleDeg"], resample=Image.Resampling.BICUBIC, expand=True)
            px = int(round(anc["x"] - v_rot.width / 2.0))
            py = int(round(anc["y"] - v_rot.height / 2.0))
            comp.alpha_composite(v_rot, dest=(px, py))
            variants.append(comp)

        row_tuple = (pose_id, clearance_px, variants, spec["qa_crop"])
        if spec["char"] == "linh":
            linh_rows.append(row_tuple)
        else:
            alpha_rows.append(row_tuple)

    manifest_path = MASTER_SPRITES / "mouth-anchors.json"
    manifest_path.write_text(json.dumps(anchors_manifest, indent=2), encoding="utf-8")
    render_qa_sheet(QA_DIR / "mouth_fix_qa_linh.jpg", linh_rows)
    render_qa_sheet(QA_DIR / "mouth_fix_qa_alpha.jpg", alpha_rows)
    print(f"✅ Processed {len(pose_specs)} poses (9 Linh + 6 Alpha) -> {manifest_path}")


if __name__ == "__main__":
    main()
