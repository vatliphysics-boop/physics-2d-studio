#!/usr/bin/env python3
"""
Phase C Studio-Grade RGBA Sprite Extractor & Alpha Matting Pipeline
-------------------------------------------------------------------
Slices multi-pose hand-drawn gouache/ink sprite sheets into clean, registered,
anti-aliased RGBA PNG cels with color decontamination (zero white halos and
100% opaque warm-ivory lab coats, sclera, and highlights).

Also generates a dark-checkerboard QA contact sheet (`_qa_rgba_checkerboard.jpg`)
and sprite metadata (`sprite-metrics.json`) for exact pivot/anchor rigging.
"""

from __future__ import annotations
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

BRAIN_DIR = Path("/Users/vodoandangkhoi/.gemini/antigravity/brain/563509b4-0279-4e24-b83e-c427e21fd548")
STUDIO_DIR = Path("/Users/vodoandangkhoi/Documents/VIDEO KHOA HỌC NGẮN/physics-2d-studio")
OUT_DIR = STUDIO_DIR / "public" / "art-direction" / "phase-c-sprites"


def extract_clean_rgba(
    rgb_crop: np.ndarray,
    keep_mask_hint: np.ndarray | None = None,
    cut_interior_holes: bool = True,
    aggressive_interior_white: bool = False,
) -> np.ndarray:
    """
    Convert an RGB sprite crop on #FFFFFF background into clean premultiplied-free RGBA:
    1. Flood-fill pure neutral white from crop borders (protects warm cream lab coats & sclera).
    2. Optionally detect enclosed pure-#FFFFFF background holes bounded by dark ink lines
       (e.g. gap between walking legs or bent arm and torso).
    3. Compute sub-pixel soft alpha along a 2.5px boundary band and unmix #FFFFFF fringe.
    """
    h, w, _ = rgb_crop.shape
    arr = rgb_crop.astype(np.float32)

    if keep_mask_hint is not None:
        # Force pixels outside the connected component hint to pure white before matting
        outside = ~ndimage.binary_dilation(keep_mask_hint, iterations=3)
        arr[outside] = 255.0

    max_c = arr.max(axis=2)
    min_c = arr.min(axis=2)
    chroma = max_c - min_c
    luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    # Pure neutral paper background candidate (protects warm ivory coat where R-B >= 6 or luma < 247)
    bg_cand = (min_c >= 246.0) & (chroma <= 10.0) & (luma >= 248.5)

    # Label connected white regions
    labeled_bg, num_bg = ndimage.label(bg_cand)
    border_labels = set(
        np.unique(
            np.concatenate([
                labeled_bg[0, :],
                labeled_bg[-1, :],
                labeled_bg[:, 0],
                labeled_bg[:, -1],
            ])
        )
    )
    border_labels.discard(0)
    exterior_bg = np.isin(labeled_bg, list(border_labels))

    # Check interior enclosed pure-white holes (e.g., space between walking legs or bent arm)
    if cut_interior_holes:
        for lbl in range(1, num_bg + 1):
            if lbl in border_labels:
                continue
            region = labeled_bg == lbl
            area = int(region.sum())
            if area < 90:
                continue  # Never cut small eye catchlights, teeth, or button highlights!
            # Check mean color of region (must be stark #FEFEFE/#FFFFFF) and dark ink boundary
            reg_min = float(min_c[region].mean())
            reg_chroma = float(chroma[region].mean())
            dil = ndimage.binary_dilation(region, iterations=2) & (~region)
            border_luma = float(luma[dil].mean()) if dil.any() else 255.0
            # Lab coat panels have warm cream tint (reg_chroma > 3.5 or reg_min < 250.5);
            # true background cutouts between limbs are stark neutral white (>252.5, chroma < 2.2)
            if aggressive_interior_white:
                # Golden character (Alpha): only protect small eyes/teeth (<180 px) or warm tints; cut arm/leg gaps!
                if area >= 180 and reg_min >= 247.0 and reg_chroma <= 8.0:
                    exterior_bg |= region
            elif reg_min >= 252.5 and reg_chroma <= 2.2 and border_luma < 155.0:
                exterior_bg |= region

    # Soft anti-aliased edge matting along 2px transition ring around exterior_bg
    fg_hard = ~exterior_bg
    edge_band = ndimage.binary_dilation(exterior_bg, iterations=2) & fg_hard

    alpha = np.where(fg_hard, 1.0, 0.0).astype(np.float32)

    # Inside edge_band, estimate alpha from distance to white (255, 255, 255)
    dist_from_white = np.max(255.0 - arr, axis=2) / 255.0
    # Boost ink outlines so dark lines stay crisp while pale anti-aliased pixels ramp smoothly
    soft_a = np.clip(dist_from_white * 3.2, 0.0, 1.0)
    alpha = np.where(edge_band, np.minimum(alpha, soft_a), alpha)

    # Slight 0.6px Gaussian polish on alpha edge only to prevent staircase jaggies
    alpha_blur = ndimage.gaussian_filter(alpha, sigma=0.55)
    alpha = np.where(edge_band, alpha_blur, alpha)
    alpha[alpha < 0.02] = 0.0
    alpha[alpha > 0.985] = 1.0

    # Color decontamination (unmix white background from semi-transparent edge pixels)
    out_rgb = arr.copy()
    semi = (alpha > 0.02) & (alpha < 0.99)
    a_exp = alpha[:, :, None]
    unmixed = (arr - (1.0 - a_exp) * 255.0) / np.maximum(a_exp, 0.15)
    out_rgb = np.where(semi[:, :, None], np.clip(unmixed, 0.0, 255.0), out_rgb)
    out_rgb[alpha == 0.0] = 0.0

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.round(out_rgb).astype(np.uint8)
    rgba[:, :, 3] = np.round(alpha * 255.0).astype(np.uint8)
    return rgba


def make_feathered_skin_patch(rgb_crop: np.ndarray, rx_pad: float = 0.94, ry_pad: float = 0.92) -> np.ndarray:
    """
    Create a soft elliptical-feathered RGBA facial patch (for mouth visemes & eyelid blink)
    so overlaying it on Linh's painted face has zero rectangular seam.
    """
    rgba = extract_clean_rgba(rgb_crop, cut_interior_holes=False)
    h, w, _ = rgba.shape
    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    nx = (xx - cx) / max(cx * rx_pad, 1.0)
    ny = (yy - cy) / max(ry_pad * cy, 1.0)
    r = np.sqrt(nx * nx + ny * ny)
    # Smooth cosine falloff from r=0.62 to r=1.0
    t = np.clip((r - 0.60) / 0.40, 0.0, 1.0)
    feather = 0.5 * (1.0 + np.cos(np.pi * t))
    base_a = rgba[:, :, 3].astype(np.float32) / 255.0
    rgba[:, :, 3] = np.round(base_a * feather * 255.0).astype(np.uint8)
    return rgba


def get_sorted_components(im_rgb: np.ndarray, min_area: int = 400):
    fg = np.any(im_rgb < 246, axis=2)
    fg_closed = ndimage.binary_closing(fg, structure=np.ones((5, 5)))
    labeled, n = ndimage.label(fg_closed)
    comps = []
    for i in range(1, n + 1):
        mask = labeled == i
        area = int(mask.sum())
        if area >= min_area:
            ys, xs = np.where(mask)
            comps.append({
                "id": i,
                "bbox": (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())),
                "area": area,
                "mask": mask,
            })
    comps.sort(key=lambda c: (c["bbox"][0], c["bbox"][1]))
    return comps, fg_closed


def place_on_canvas(
    rgba: np.ndarray,
    canvas_w: int,
    canvas_h: int,
    anchor_src_x: int,
    anchor_src_y: int,
    anchor_dst_x: int,
    anchor_dst_y: int,
    flip_x: bool = False,
) -> Image.Image:
    pil = Image.fromarray(rgba, mode="RGBA")
    if flip_x:
        pil = pil.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        anchor_src_x = rgba.shape[1] - 1 - anchor_src_x
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    paste_x = int(anchor_dst_x - anchor_src_x)
    paste_y = int(anchor_dst_y - anchor_src_y)
    canvas.alpha_composite(pil, dest=(paste_x, paste_y))
    return canvas


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    metrics: dict[str, dict] = {}
    saved_images: list[tuple[str, Image.Image]] = []

    # =========================================================================
    # 1. SHOT 1: LINH 4-POSE WALK & ARRIVAL SHEET (flipped horizontally -> walks LEFT)
    # =========================================================================
    walk_path = BRAIN_DIR / "linh_walk_arrival_sprite_sheet_v3_1795706648678.jpg"
    walk_rgb = np.array(Image.open(walk_path).convert("RGB"))
    walk_comps, _ = get_sorted_components(walk_rgb, min_area=20000)
    assert len(walk_comps) == 4, f"Expected 4 walk poses, got {len(walk_comps)}"

    walk_names = [
        "linh-walk-cel-1-contact.png",
        "linh-walk-cel-2-down.png",
        "linh-walk-cel-3-passing.png",
        "linh-walk-cel-4-arrive.png",
    ]
    for idx, (comp, fname) in enumerate(zip(walk_comps, walk_names)):
        x0, y0, x1, y1 = comp["bbox"]
        pad = 8
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        cx1, cy1 = min(walk_rgb.shape[1], x1 + pad), min(walk_rgb.shape[0], y1 + pad)
        crop = walk_rgb[cy0:cy1, cx0:cx1]
        hint = comp["mask"][cy0:cy1, cx0:cx1]
        rgba = extract_clean_rgba(crop, keep_mask_hint=hint, cut_interior_holes=True)

        # Anchor horizontally by upper-torso/neck centerline (top 35% of sprite) so leg swing doesn't jitter torso!
        upper_h = int(rgba.shape[0] * 0.38)
        alpha_upper = rgba[:upper_h, :, 3] > 128
        _, uxs = np.where(alpha_upper)
        torso_cx = int(np.median(uxs))
        # Anchor vertically at lowest shoe sole pixel
        ays, _ = np.where(rgba[:, :, 3] > 128)
        sole_y = int(ays.max())

        # Normalize onto 380x700 canvas, sole anchored at y=676, torso center at x=190, flipped to face LEFT
        canvas = place_on_canvas(
            rgba,
            canvas_w=380,
            canvas_h=700,
            anchor_src_x=torso_cx,
            anchor_src_y=sole_y,
            anchor_dst_x=190,
            anchor_dst_y=676,
            flip_x=True,
        )
        out_p = OUT_DIR / fname
        canvas.save(out_p)
        saved_images.append((fname, canvas))
        metrics[fname] = {"size": [380, 700], "pivot": [190, 676], "orig_bbox": [x0, y0, x1, y1]}

    # =========================================================================
    # 2. SHOT 2: LINH OTS ACTING POSES + MARBLE + MOUTH VISEMES + BLINK EYELIDS
    # =========================================================================
    ots_path = BRAIN_DIR / "linh_modular_acting_sprite_sheet_shot2_v3_1795706653661.jpg"
    ots_rgb = np.array(Image.open(ots_path).convert("RGB"))
    ots_comps, _ = get_sorted_components(ots_rgb, min_area=2000)

    # First 3 largest components are Pose A, Pose B, Pose C
    poses_ots = sorted(ots_comps, key=lambda c: c["area"], reverse=True)[:3]
    poses_ots.sort(key=lambda c: c["bbox"][0])

    ots_pose_names = [
        "linh-ots-pose-a-ponder.png",
        "linh-ots-pose-b-lift-marble.png",
        "linh-ots-pose-c-question.png",
    ]
    for comp, fname in zip(poses_ots, ots_pose_names):
        x0, y0, x1, y1 = comp["bbox"]
        pad = 8
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        cx1, cy1 = min(ots_rgb.shape[1], x1 + pad), min(ots_rgb.shape[0], y1 + pad)
        crop = ots_rgb[cy0:cy1, cx0:cx1]
        hint = comp["mask"][cy0:cy1, cx0:cx1]
        rgba = extract_clean_rgba(crop, keep_mask_hint=hint, cut_interior_holes=True)

        # Register head crown top & upper hair dome ONLY (top 68px, strictly above Pose B's raised marble hand!)
        ays, _ = np.where(rgba[:, :, 3] > 128)
        crown_y = int(ays.min())
        head_band = rgba[crown_y : crown_y + 68, :, 3] > 128
        _, hxs = np.where(head_band)
        head_cx = int((hxs.min() + hxs.max()) * 0.5)

        # Normalize onto 480x660 canvas with crown at y=24, head_cx at x=195
        canvas = place_on_canvas(
            rgba,
            canvas_w=480,
            canvas_h=660,
            anchor_src_x=head_cx,
            anchor_src_y=crown_y,
            anchor_dst_x=195,
            anchor_dst_y=24,
            flip_x=False,
        )
        out_p = OUT_DIR / fname
        canvas.save(out_p)
        saved_images.append((fname, canvas))
        metrics[fname] = {
            "size": [480, 660],
            "head_crown": [195, 24],
            "orig_bbox": [x0, y0, x1, y1],
        }

    # Right-column modular cutouts (x > 1150), sorted top-to-bottom by y0:
    # 0: marble, 1: mouth-rest, 2: mouth-m, 3: mouth-a, 4: mouth-o, 5: blink-closed
    right_cutouts = [c for c in ots_comps if c["bbox"][0] > 1150]
    right_cutouts.sort(key=lambda c: c["bbox"][1])
    assert len(right_cutouts) == 6, f"Expected 6 right-column cutouts, got {len(right_cutouts)}"

    cutout_specs = [
        ("prop-glass-marble.png", False),
        ("linh-mouth-rest.png", True),
        ("linh-mouth-m.png", True),
        ("linh-mouth-a.png", True),
        ("linh-mouth-o.png", True),
        ("linh-blink-closed.png", True),
    ]
    for comp, (fname, is_skin_patch) in zip(right_cutouts, cutout_specs):
        x0, y0, x1, y1 = comp["bbox"]
        pad = 4 if not is_skin_patch else 0
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        cx1, cy1 = min(ots_rgb.shape[1], x1 + pad), min(ots_rgb.shape[0], y1 + pad)
        crop = ots_rgb[cy0:cy1, cx0:cx1]
        if is_skin_patch:
            # Trim 2px outer border before elliptical feathering so edge ink artifacts disappear
            crop_inner = crop[2:-2, 2:-2]
            rgba = make_feathered_skin_patch(crop_inner)
        else:
            rgba = extract_clean_rgba(crop, keep_mask_hint=comp["mask"][cy0:cy1, cx0:cx1], cut_interior_holes=False)
        pil = Image.fromarray(rgba, mode="RGBA")
        pil.save(OUT_DIR / fname)
        saved_images.append((fname, pil))
        metrics[fname] = {"size": [pil.width, pil.height], "orig_bbox": [x0, y0, x1, y1]}

    # =========================================================================
    # 3. SHOTS 3 & 5: ALPHA 4-POSE NARRATIVE ACTION & COMEDIC SHOCK SHEET (v2)
    # =========================================================================
    alpha_path = BRAIN_DIR / "alpha_4pose_action_shock_sheet_v2_1795706639663.jpg"
    alpha_rgb = np.array(Image.open(alpha_path).convert("RGB"))
    alpha_comps, alpha_fg_all = get_sorted_components(alpha_rgb, min_area=15000)
    assert len(alpha_comps) == 4, f"Expected 4 Alpha poses, got {len(alpha_comps)}"
    alpha_comps.sort(key=lambda c: c["bbox"][0])

    alpha_names = [
        "alpha-pose-1-wave.png",
        "alpha-pose-2-coil.png",
        "alpha-pose-3-launch.png",
        "alpha-pose-4-shock.png",
    ]
    for idx, (comp, fname) in enumerate(zip(alpha_comps, alpha_names)):
        x0, y0, x1, y1 = comp["bbox"]
        pad = 12
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        cx1, cy1 = min(alpha_rgb.shape[1], x1 + pad), min(alpha_rgb.shape[0], y1 + pad)
        crop = alpha_rgb[cy0:cy1, cx0:cx1]
        hint = comp["mask"][cy0:cy1, cx0:cx1].copy()
        # For Pose 3 (launch), include nearby small golden trailing motes that aren't part of other 3 main poses
        if idx == 2:
            other_main = np.zeros_like(alpha_fg_all)
            for j, oc in enumerate(alpha_comps):
                if j != idx:
                    other_main |= ndimage.binary_dilation(oc["mask"], iterations=4)
            motes = alpha_fg_all[cy0:cy1, cx0:cx1] & (~other_main[cy0:cy1, cx0:cx1])
            hint |= motes

        rgba = extract_clean_rgba(
            crop,
            keep_mask_hint=hint,
            cut_interior_holes=True,
            aggressive_interior_white=True,
        )
        ays, axs = np.where(rgba[:, :, 3] > 64)
        mid_x = int((axs.min() + axs.max()) * 0.5)
        mid_y = int((ays.min() + ays.max()) * 0.5)
        canvas = place_on_canvas(
            rgba,
            canvas_w=480,
            canvas_h=520,
            anchor_src_x=mid_x,
            anchor_src_y=mid_y,
            anchor_dst_x=240,
            anchor_dst_y=260,
            flip_x=False,
        )
        canvas.save(OUT_DIR / fname)
        saved_images.append((fname, canvas))
        metrics[fname] = {"size": [480, 520], "center": [240, 260], "orig_bbox": [x0, y0, x1, y1]}

    # =========================================================================
    # 4. SHOT 6: LINH DARKROOM ECU 3 REACTION BUSTS + BRASS EYEPIECE PROP (v2)
    # =========================================================================
    ecu_path = BRAIN_DIR / "shot6_reaction_prop_spritesheet_v2_1795706655687.jpg"
    ecu_rgb = np.array(Image.open(ecu_path).convert("RGB"))
    ecu_comps, _ = get_sorted_components(ecu_rgb, min_area=15000)
    assert len(ecu_comps) == 4, f"Expected 4 ECU components, got {len(ecu_comps)}"
    ecu_comps.sort(key=lambda c: c["bbox"][0])

    ecu_names = [
        "linh-ecu-1-focus.png",
        "linh-ecu-2-startle.png",
        "linh-ecu-3-eureka.png",
        "prop-brass-eyepiece.png",
    ]
    for idx, (comp, fname) in enumerate(zip(ecu_comps, ecu_names)):
        x0, y0, x1, y1 = comp["bbox"]
        pad = 10
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        cx1, cy1 = min(ecu_rgb.shape[1], x1 + pad), min(ecu_rgb.shape[0], y1 + pad)
        crop = ecu_rgb[cy0:cy1, cx0:cx1]
        hint = comp["mask"][cy0:cy1, cx0:cx1]
        rgba = extract_clean_rgba(crop, keep_mask_hint=hint, cut_interior_holes=True)

        if idx < 3:
            # Register all 3 ECU busts by head crown top & upper-cranium X center so recoil/expression swap aligns!
            ays, _ = np.where(rgba[:, :, 3] > 128)
            crown_y = int(ays.min())
            head_band = rgba[crown_y : crown_y + 180, :, 3] > 128
            _, hxs = np.where(head_band)
            head_cx = int((hxs.min() + hxs.max()) * 0.5)
            canvas = place_on_canvas(
                rgba,
                canvas_w=440,
                canvas_h=560,
                anchor_src_x=head_cx,
                anchor_src_y=crown_y,
                anchor_dst_x=200,
                anchor_dst_y=24,
                flip_x=False,
            )
            metrics[fname] = {"size": [440, 560], "head_crown": [200, 24], "orig_bbox": [x0, y0, x1, y1]}
        else:
            # Brass eyepiece prop centered on 360x360 canvas
            ays, axs = np.where(rgba[:, :, 3] > 128)
            mid_x = int((axs.min() + axs.max()) * 0.5)
            mid_y = int((ays.min() + ays.max()) * 0.5)
            canvas = place_on_canvas(
                rgba,
                canvas_w=360,
                canvas_h=360,
                anchor_src_x=mid_x,
                anchor_src_y=mid_y,
                anchor_dst_x=180,
                anchor_dst_y=180,
                flip_x=False,
            )
            metrics[fname] = {"size": [360, 360], "center": [180, 180], "orig_bbox": [x0, y0, x1, y1]}

        canvas.save(OUT_DIR / fname)
        saved_images.append((fname, canvas))

    # Save metrics JSON
    metrics_path = OUT_DIR / "sprite-metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    # =========================================================================
    # 5. BUILD DARK CHECKERBOARD QA SHEET TO VERIFY ZERO WHITE HALOS / ZERO COAT HOLES
    # =========================================================================
    cols = 6
    rows = (len(saved_images) + cols - 1) // cols
    cell_w, cell_h = 280, 320
    qa_w, qa_h = cols * cell_w, rows * cell_h
    qa = Image.new("RGBA", (qa_w, qa_h), (24, 32, 46, 255))
    draw = ImageDraw.Draw(qa)
    # Draw subtle dark checkerboard
    sq = 20
    for ry in range(0, qa_h, sq):
        for rx in range(0, qa_w, sq):
            if ((rx // sq) + (ry // sq)) % 2 == 1:
                draw.rectangle([rx, ry, rx + sq - 1, ry + sq - 1], fill=(36, 47, 66, 255))

    for i, (fname, img) in enumerate(saved_images):
        c = i % cols
        r = i // cols
        ox, oy = c * cell_w, r * cell_h
        # Fit sprite inside cell
        scale = min((cell_w - 24) / img.width, (cell_h - 36) / img.height, 2.0)
        nw, nh = max(1, int(img.width * scale)), max(1, int(img.height * scale))
        thumb = img.resize((nw, nh), Image.Resampling.LANCZOS)
        px = ox + (cell_w - nw) // 2
        py = oy + 8 + (cell_h - 32 - nh) // 2
        qa.alpha_composite(thumb, dest=(px, py))
        draw.text((ox + 8, oy + cell_h - 20), fname.replace(".png", ""), fill=(230, 238, 250, 255))

    qa_out = BRAIN_DIR / "scratch" / "phase-c-sprites-qa-checkerboard.jpg"
    qa_out.parent.mkdir(parents=True, exist_ok=True)
    qa.convert("RGB").save(qa_out, quality=92)
    print(f"Extracted {len(saved_images)} RGBA PNG sprites to {OUT_DIR}")
    print(f"QA checkerboard saved to {qa_out}")


if __name__ == "__main__":
    main()
