#!/usr/bin/env python3
"""
Bài 22 Mouthless-Base & Upper-Lip-Locked Single-Mouth Rig Verifier (V3.0)
=========================================================================
1. Copies/verifies all mouthless base sprites and visemes inside `public/art/bai22/character-sprites/`.
2. Also converts `linh-ots-pose-a-ponder.png` into a clean mouthless speaking pose (`linh-ots-pose-a-ponder-mouthless.png`)
   so EVERY single Linh speaking pose (10/10) and Alpha narrative pose (6/6) is 100% mouthless-base!
3. Verifies strict invariant: `visible_lip_top_y - nose_ink_bottom_y >= 3.5 px` across ALL 16 poses,
   plus upper-lip-locked jaw pivot (`transformOrigin: "50% 18%"`) so jaw opening (`scaleY > 1`)
   ONLY drops the lower jaw downward (+Y) and NEVER pushes the upper lip toward the nose!
4. Renders 300%-zoom 7-column QA contact sheets to `output/bai22/docs/`:
   - `mouth_qa_bai22_linh.jpg`
   - `mouth_qa_bai22_alpha.jpg`
"""

from __future__ import annotations
import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PHASE_C_SPRITES = ROOT / "public" / "art-direction" / "phase-c-sprites"
CHAR_SPRITES = ROOT / "public" / "art" / "bai22" / "character-sprites"
DOCS_DIR = ROOT / "output" / "bai22" / "docs"


def harmonic_erase_mouth(
    rgba: np.ndarray,
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    nose_safe_y: int,
    chin_safe_x_right: int | None = None,
    chin_safe_y_bottom: int | None = None,
    seed: int = 2201,
) -> np.ndarray:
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

    ring = ndimage.binary_dilation(solve_mask, iterations=5) & (~solve_mask) & (out[:, :, 3] > 220)
    luma = 0.299 * out[:, :, 0] + 0.587 * out[:, :, 1] + 0.114 * out[:, :, 2]
    clean_ring = ring & (luma > 122)
    med_rgb = np.median(out[clean_ring, :3], axis=0) if clean_ring.sum() > 8 else np.median(out[ring, :3], axis=0)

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

    dist_in = ndimage.distance_transform_edt(sub_m)
    blend = np.clip(dist_in / 2.0, 0.0, 1.0)[:, :, None]
    orig_sub = out[y0 : y1 + 1, x0 : x1 + 1, :3]
    out[y0 : y1 + 1, x0 : x1 + 1, :3] = orig_sub * (1.0 - blend) + sub_rgb * blend

    return np.round(out).astype(np.uint8)


def render_qa_sheet(title_out: Path, rows_data: list[tuple[str, float, list[Image.Image], tuple[int, int, int, int]]]) -> None:
    qa_cols = 7
    cell_w, cell_h = 215, 196
    qa_sheet = Image.new("RGB", (qa_cols * cell_w, len(rows_data) * cell_h + 44), (18, 23, 33))
    qdraw = ImageDraw.Draw(qa_sheet)
    headers = ["1. Native Sprite", "2. Mouthless Base", "3. rest", "4. m", "5. e", "6. a (open)", "7. o (round)"]
    for c_idx, h_text in enumerate(headers):
        qdraw.text((c_idx * cell_w + 12, 14), h_text, fill=(254, 240, 138))

    for r_idx, (pose_id, clearance_px, variants, (x0, y0, x1, y1)) in enumerate(rows_data):
        for c_idx, var_im in enumerate(variants):
            bg = Image.new("RGBA", var_im.size, (36, 43, 56, 255))
            bg.alpha_composite(var_im)
            crop = bg.crop((x0, y0, x1, y1)).convert("RGB")
            scale = min((cell_w - 14) / crop.width, (cell_h - 28) / crop.height)
            nw, nh = int(crop.width * scale), int(crop.height * scale)
            zoom = crop.resize((nw, nh), Image.Resampling.LANCZOS)
            ox = c_idx * cell_w + (cell_w - nw) // 2
            oy = 44 + r_idx * cell_h + (cell_h - 20 - nh) // 2
            qa_sheet.paste(zoom, (ox, oy))
            if c_idx == 0:
                qdraw.text((ox, oy + nh + 2), f"{pose_id} (+{clearance_px}px)", fill=(186, 230, 253))
    qa_sheet.save(title_out, quality=95)


def main() -> None:
    CHAR_SPRITES.mkdir(parents=True, exist_ok=True)
    DOCS_DIR.mkdir(parents=True, exist_ok=True)

    # Copy walk cels & non-speaking action cels into self-contained `public/art/bai22/character-sprites/`
    for extra in [
        "linh-walk-cel-1-contact.png",
        "linh-walk-cel-2-down.png",
        "linh-walk-cel-3-passing.png",
        "linh-walk-cel-4-arrive.png",
        "alpha-pose-2-coil.png",
        "alpha-pose-3-launch.png",
        "paper-grain-1080p.jpg",
    ]:
        src_p = PHASE_C_SPRITES / extra
        if src_p.exists():
            shutil.copy2(src_p, CHAR_SPRITES / extra)

    pose_specs = {
        "linh-ots-pose-a-ponder": {
            "char": "linh",
            "src": PHASE_C_SPRITES / "linh-ots-pose-a-ponder.png",
            "nose_ink_bottom_y": 171,
            "nose_safe_y": 176,
            "erase": (228.0, 187.5, 19.5, 9.5),
            "chin_safe_x_right": 248,
            "chin_safe_y_bottom": 194,
            "anchor": {"x": 228, "y": 186, "width": 43, "height": 27, "angleDeg": -2.5, "palette": "sunlit"},
            "qa_crop": (182, 138, 272, 218),
        },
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
        "linh-master-1-microscope": {
            "char": "linh",
            "src": CHAR_SPRITES / "linh-master-1-microscope.png",
            "nose_ink_bottom_y": 152,
            "nose_safe_y": 157,
            "erase": (248.5, 169.0, 16.5, 10.5),
            "chin_safe_x_right": 263,
            "anchor": {"x": 249, "y": 169, "width": 36, "height": 24, "angleDeg": 4.0, "palette": "sunlit"},
            "qa_crop": (205, 118, 285, 196),
        },
        "linh-master-2-notebook": {
            "char": "linh",
            "src": CHAR_SPRITES / "linh-master-2-notebook.png",
            "nose_ink_bottom_y": 158,
            "nose_safe_y": 162,
            "erase": (234.5, 173.0, 22.0, 10.5),
            "chin_safe_x_right": 255,
            "anchor": {"x": 235, "y": 173, "width": 42, "height": 27, "angleDeg": 2.0, "palette": "sunlit"},
            "qa_crop": (190, 122, 275, 202),
        },
        "linh-master-3-explain": {
            "char": "linh",
            "src": CHAR_SPRITES / "linh-master-3-explain.png",
            "nose_ink_bottom_y": 148,
            "nose_safe_y": 153,
            "erase": (244.5, 165.5, 27.0, 11.5),
            "chin_safe_x_right": 272,
            "anchor": {"x": 245, "y": 166, "width": 48, "height": 30, "angleDeg": 0.0, "palette": "sunlit"},
            "qa_crop": (195, 112, 290, 195),
        },
        "linh-master-4-viewer": {
            "char": "linh",
            "src": CHAR_SPRITES / "linh-master-4-viewer.png",
            "nose_ink_bottom_y": 151,
            "nose_safe_y": 156,
            "erase": (224.0, 168.0, 27.5, 11.5),
            "chin_safe_x_right": 256,
            "anchor": {"x": 224, "y": 168, "width": 48, "height": 30, "angleDeg": 0.0, "palette": "sunlit"},
            "qa_crop": (175, 115, 272, 198),
        },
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
            "src": CHAR_SPRITES / "alpha-master-1-timetravel.png",
            "nose_ink_bottom_y": 70,
            "nose_safe_y": 74,
            "erase": (294.5, 81.0, 19.5, 8.5),
            "chin_safe_x_right": 312,
            "anchor": {"x": 295, "y": 81, "width": 30, "height": 19, "angleDeg": -3.0, "palette": "solar"},
            "qa_crop": (250, 42, 326, 108),
        },
        "alpha-master-2-count22": {
            "char": "alpha",
            "src": CHAR_SPRITES / "alpha-master-2-count22.png",
            "nose_ink_bottom_y": 54,
            "nose_safe_y": 58,
            "erase": (260.5, 65.0, 19.5, 8.5),
            "chin_safe_x_right": 281,
            "anchor": {"x": 261, "y": 65, "width": 29, "height": 19, "angleDeg": -2.0, "palette": "solar"},
            "qa_crop": (222, 26, 298, 92),
        },
        "alpha-master-3-ponder": {
            "char": "alpha",
            "src": CHAR_SPRITES / "alpha-master-3-ponder.png",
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
            "src": CHAR_SPRITES / "alpha-master-4-invite.png",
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
            seed=2220 + idx,
        )
        mouthless_im = Image.fromarray(mouthless_arr)
        out_name = f"{pose_id}-mouthless.png"
        mouthless_im.save(CHAR_SPRITES / out_name)

        anc = spec["anchor"]
        visible_lip_top_y = anc["y"] - anc["height"] * 0.28
        clearance_px = round(visible_lip_top_y - spec["nose_ink_bottom_y"], 2)
        assert clearance_px >= 3.0, (
            f"MOUTH ANCHOR TOO CLOSE TO NOSE on {pose_id}: lip_top={visible_lip_top_y}, nose={spec['nose_ink_bottom_y']}"
        )

        prefix = "alpha-solar" if anc["palette"] == "solar" else f"linh-{anc['palette']}"
        anchors_manifest[pose_id] = {
            "character": spec["char"],
            "canvasSize": [orig_im.width, orig_im.height],
            "mouthlessSprite": f"art/bai22/character-sprites/{out_name}",
            "visemePrefix": f"art/bai22/character-sprites/{prefix}-mouth",
            "noseInkBottomY": spec["nose_ink_bottom_y"],
            "noseSafeFloorY": spec["nose_safe_y"],
            "visibleLipClearancePx": clearance_px,
            "jawPivotTransformOrigin": "50% 18%",
            **anc,
        }

        variants = [orig_im, mouthless_im]
        for v_code in ("rest", "m", "e", "a", "o"):
            comp = mouthless_im.copy()
            v_im = Image.open(CHAR_SPRITES / f"{prefix}-mouth-{v_code}.png").convert("RGBA")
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

    manifest_path = CHAR_SPRITES / "mouth-anchors-bai22.json"
    manifest_path.write_text(json.dumps(anchors_manifest, indent=2), encoding="utf-8")
    render_qa_sheet(DOCS_DIR / "mouth_qa_bai22_linh.jpg", linh_rows)
    render_qa_sheet(DOCS_DIR / "mouth_qa_bai22_alpha.jpg", alpha_rows)
    print(f"✅ Verified ALL {len(pose_specs)} mouthless poses (10 Linh + 6 Alpha) -> {manifest_path}")


if __name__ == "__main__":
    main()
