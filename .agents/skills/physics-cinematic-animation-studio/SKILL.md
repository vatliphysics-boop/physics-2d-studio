---
name: physics-cinematic-animation-studio
description: >-
  Official Master Standard V1.0 production skill for the Vietnamese Grade 12 Physics
  (SGK Kết nối tri thức) 2D hand-drawn gouache cinematic science animation series in
  physics-2d-studio. MUST activate whenever producing, editing, rigging, lip-syncing,
  scoring, or rendering any Physics animation episode, character scene (Linh & Alpha),
  or scientific visualization in this project.
---

# Physics Cinematic 2D Animation Studio (Master Standard V1.0)

This skill locks the approved artistic, scientific, phonetic lip-sync, and audio-mastering standards established by the golden reference film **`BAI21-CINEMATIC-MASTER-V1.0.mp4`**. Never deviate from this style across episodes.

## 1. Mandatory Pre-Flight Reading

Before designing or writing code for any new scene or episode inside `physics-2d-studio/`, read the relevant Series Bibles in `physics-2d-studio/series-standard/`:

1. [ANIMATION_STYLE_BIBLE.md](../../../physics-2d-studio/series-standard/ANIMATION_STYLE_BIBLE.md) — Gouache & colored-pencil art direction (Concepts A1 + A2 + A3), 24 fps motion rules, parallax planes, and zero-tolerance visual prohibitions.
2. [CHARACTER_BIBLE.md](../../../physics-2d-studio/series-standard/CHARACTER_BIBLE.md) — Locked design & acting rules for **Linh** (17yo Vietnamese THPT student) and **Alpha** (Dual-Form narrative spirit vs. pure 4-nucleon physical model).
3. [LIP_SYNC_STANDARD.md](../../../physics-2d-studio/series-standard/LIP_SYNC_STANDARD.md) — Mouthless base heads (`*-mouthless.png`), per-pose head-relative `MouthAnchor`s, and 24 fps Vietnamese syllable-to-viseme rules.
4. [SCIENTIFIC_VISUAL_GUIDELINES.md](../../../physics-2d-studio/series-standard/SCIENTIFIC_VISUAL_GUIDELINES.md) — SGK Vật lí 12 (Kết nối tri thức) accuracy invariants, non-contact field interactions, statistical distributions, and scale disclaimers.
5. [VOICE_ACTING_BIBLE.md](../../../physics-2d-studio/series-standard/VOICE_ACTING_BIBLE.md) & [CINEMATIC_SOUND_GUIDELINES.md](../../../physics-2d-studio/series-standard/CINEMATIC_SOUND_GUIDELINES.md) — Saigon natural acting, zero paid API calls without permission, 5-stem 48 kHz architecture, pre-climax silence, and `-14 LUFS` EBU R128 mastering.
6. [QUALITY_ACCEPTANCE_CHECKLIST.md](../../../physics-2d-studio/series-standard/QUALITY_ACCEPTANCE_CHECKLIST.md) — Final gate before user review.

Import shared constants, palettes, camera curves, parallax ratios, and audio targets directly from [series-presets.ts](../../../physics-2d-studio/src/series-standard/series-presets.ts).

---

## 2. Core Non-Negotiable Production Rules

### A. Visual & Motion Integrity (`1920×1080 @ 24 fps`)
- **Reference Benchmark:** Always treat `physics-2d-studio/out/bai-21-phase-c/BAI21-CINEMATIC-MASTER-V1.0.mp4` and `src/lessons/bai-21-phase-c/` as the canonical visual and technical template.
- **Forbidden Styles:** Never use e-commerce/Shopee commercial graphics, flat corporate vectors, mascot stickers, Ken-Burns zoom/pan on static storyboards, fixed corner lesson badges, dashboard UI boxes, or multicolored karaoke subtitles.
- **Multi-Layer Parallax & Rigging:** Separate RGBA sprites cleanly (`scripts/extract-phase-c-rgba-sprites.py`) with flood-fill + color decontamination so white lab coats remain 100% opaque with zero white edge halos. Compose every shot with at least 3 parallax depth planes and Canvas 2D secondary motion (hair, coat hem, scarf ribbons, eye catchlights, breathing).

### B. Zero Double-Mouth Vietnamese Lip-Sync Architecture
- **Never overlay visemes onto an uncleaned face.** Generate `*-mouthless.png` via skin-only boundary harmonic inpainting (`scripts/build-mouthless-and-visemes.py`) so 100% of the original mouth is replaced by clean cheek/chin skin (protecting nostrils above, chin crease below, and dark hair beside).
- **Per-Pose Head-Relative Anchors:** Define a distinct `MouthAnchor { cx, cy, width, height, rotDeg, prefix }` and `EyeAnchor` per head pose inside the head's local transform group. If fingers cross near the chin/mouth, isolate them into a foreground `*-hand-fg.png` layer above the mouth slot.
- **Stepped Pose Transitions:** Switch between head poses on a crisp 1-frame cel swap aligned with a blink or anticipation dip—never slow-dissolve two head angles at 50% opacity.
- **Vietnamese Syllable Synchronization:** Drive visemes (`rest`, `curious`, `smile`, `m`, `e`, `a`, `o`) by Vietnamese phonetic syllable structure (including bilabial `m/b/p/ph/v`, labiovelar `-ong/-ung [ŋ͡m]`, and rounded glides `oa/uy/qu`) modulated by 48 kHz WAV RMS energy, returning to an expression-matched rest state during silence.

### C. Textbook Physics Rigor (Vật lí 12 — Kết nối tri thức)
- Verify exact particle counts (e.g., $\alpha = \text{}_{2}^{4}\text{He}^{2+}$ strictly has **2 crimson `+` protons + 2 slate neutrons = 4 nucleons**; Gold nucleus = `+79e`), non-contact field trajectories, realistic experimental scattering ratios, and include a discreet italic bottom-right scale disclaimer whenever subatomic scales are compressed for visibility.

### D. Audio Mastering & System Safety
- Never invoke paid TTS/music APIs without explicit user permission; use local `VieNeu-TTS v3 Turbo` (`~/VieNeu-TTS/.venv`) or imported Google AI Studio WAVs (`scripts/import-ai-studio-wav.mjs`).
- Export 5 sample-locked `48 kHz` stereo WAV stems (`dialogue`, `adventure-music`, `foley-sfx`, `no-music-dialogue-eval`, `full-master-mix` at `-14.0 LUFS`).
- Never modify the standalone Rutherford V3 simulation, the NCKH website outside `physics-2d-studio/`, or previously approved episode renders.

---

## 3. Mandatory Verification Workflow Before Delivery

1. **400% Zoom Facial QA:** Generate and inspect a zoomed face contact sheet across all speaking poses (`m`, `e`, `a`, `o`, `rest`) via `read_file` to confirm **zero double mouths and zero nose overlap**.
2. **Static Analysis:** Run `cd physics-2d-studio && npm run lint` (`eslint src && tsc` must exit `0`).
3. **Render & FFprobe:** Render `1920×1080 @ 24 fps` H.264 (`--crf=18 --audio-bitrate=320k`), verify streams/duration with `ffprobe`, extract a multi-frame Contact Sheet (`ffmpeg`), inspect it visually via `read_file`, and confirm live playback in Remotion Studio (`http://localhost:3000`).
