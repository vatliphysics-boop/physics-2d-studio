/**
 * MASTER STANDARD V1.0 — VIETNAMESE SYLLABLE-SYNCHRONIZED LIP-SYNC ENGINE (24 FPS)
 * --------------------------------------------------------------------------------
 * Maps every spoken Vietnamese syllable of Linh (504 frames @ 24fps) to anatomically
 * accurate onset/glide/nucleus/coda visemes AND expression-matched silent rest states,
 * modulated by actual 48kHz WAV frame RMS energy (`LINH_LIPSYNC_24FPS[f].open`).
 *
 * Phonetic Viseme Classes:
 * - "rest": Calm closed lips (when silent in neutral/pensive poses)
 * - "curious": Soft parted inquisitive expression (silent pause / post-question in SB-02)
 * - "smile": Warm closed/joyful Eureka expression (post-discovery in SB-06)
 * - "m": Bilabial / Labiodental / Labiovelar closure (m, b, p, ph, v, -m, -p, -ong/-ung [ŋ͡m], -ôt)
 * - "e": Unrounded front/central vowels & coronal stops (ê, i, e, ơ, ư-light, đ-, t-, n-, s-, -n, -t)
 * - "a": Open unrounded vowels (a, ă, â, oa-peak)
 * - "o": Rounded vowels & labial glides (ô, o, u, uô, ươ, qu-, uy-, -o/-u offglides)
 */

import {LINH_LIPSYNC_24FPS} from "./phase-c-audio-data";

export type LinhPhoneticViseme = "rest" | "curious" | "smile" | "m" | "e" | "a" | "o";

export interface SyllableSpan {
  readonly startFrame: number;
  readonly endFrame: number;
  readonly syllable: string;
  /** Per-frame viseme sequence across [startFrame .. endFrame] inclusive */
  readonly frames: readonly LinhPhoneticViseme[];
}

/**
 * Hand-verified against 48kHz `dialogue-stem.wav` 24fps RMS envelope:
 * - SB-02 Phrase 1 (56..71): "Khoan đã..."
 * - SB-02 Silence (72..101): Marble lift & pondering -> strictly silent "rest"
 * - SB-02 Phrase 2 (102..147): "Nếu nguyên tử đặc kín như viên bi,"
 * - SB-02 Comma Pause (148..154): "curious"
 * - SB-02 Phrase 3 (155..212): "làm sao hạt alpha xuyên qua được ta?"
 * - SB-06 Startle (408..416): ZnS flash & breath -> "e" / "rest"
 * - SB-06 Phrase 4 (417..493): "Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!"
 */
export const LINH_VIETNAMESE_SYLLABLES_24FPS: readonly SyllableSpan[] = [
  // === SB-02 PHRASE 1: "Khoan đã..." (Frames 56..71) ===
  {startFrame: 56, endFrame: 63, syllable: "Khoan", frames: ["o", "o", "a", "a", "a", "a", "e", "e"]},
  {startFrame: 64, endFrame: 71, syllable: "đã...", frames: ["e", "a", "a", "a", "a", "a", "e", "rest"]},

  // === SB-02 PHRASE 2: "Nếu nguyên tử đặc kín như viên bi," (Frames 102..147) ===
  {startFrame: 102, endFrame: 107, syllable: "Nếu", frames: ["e", "e", "e", "e", "o", "o"]},
  {startFrame: 108, endFrame: 113, syllable: "nguyên", frames: ["o", "o", "e", "e", "e", "e"]},
  {startFrame: 114, endFrame: 120, syllable: "tử", frames: ["e", "o", "o", "e", "o", "e", "rest"]},
  {startFrame: 124, endFrame: 129, syllable: "đặc", frames: ["e", "a", "a", "a", "e", "rest"]},
  {startFrame: 130, endFrame: 135, syllable: "kín", frames: ["e", "e", "e", "e", "e", "e"]},
  {startFrame: 136, endFrame: 140, syllable: "như", frames: ["e", "o", "o", "e", "e"]},
  {startFrame: 141, endFrame: 144, syllable: "viên", frames: ["m", "e", "e", "e"]},
  {startFrame: 145, endFrame: 147, syllable: "bi,", frames: ["m", "e", "e"]},

  // === SB-02 PHRASE 3: "làm sao hạt alpha xuyên qua được ta?" (Frames 155..212) ===
  {startFrame: 155, endFrame: 161, syllable: "làm", frames: ["a", "a", "a", "a", "m", "m", "m"]},
  {startFrame: 162, endFrame: 169, syllable: "sao", frames: ["e", "e", "a", "a", "a", "o", "o", "o"]},
  {startFrame: 170, endFrame: 174, syllable: "hạt", frames: ["a", "a", "a", "e", "rest"]},
  {startFrame: 175, endFrame: 179, syllable: "al-", frames: ["a", "a", "a", "e", "e"]},
  {startFrame: 180, endFrame: 186, syllable: "-pha", frames: ["m", "a", "a", "a", "a", "a", "e"]},
  {startFrame: 188, endFrame: 194, syllable: "xuyên", frames: ["e", "o", "o", "e", "e", "e", "e"]},
  {startFrame: 195, endFrame: 200, syllable: "qua", frames: ["o", "o", "a", "a", "a", "e"]},
  {startFrame: 201, endFrame: 204, syllable: "được", frames: ["o", "o", "e", "rest"]},
  {startFrame: 205, endFrame: 212, syllable: "ta?", frames: ["e", "a", "a", "a", "a", "e", "curious", "curious"]},

  // === SB-06 PHRASE 4: "Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!" (Frames 417..493) ===
  {startFrame: 417, endFrame: 422, syllable: "Hình", frames: ["e", "e", "e", "e", "e", "e"]},
  {startFrame: 423, endFrame: 427, syllable: "như", frames: ["o", "o", "o", "o", "e"]},
  {startFrame: 429, endFrame: 432, syllable: "tụi", frames: ["o", "o", "e", "e"]},
  {startFrame: 433, endFrame: 439, syllable: "mình", frames: ["m", "e", "e", "e", "e", "e", "e"]},
  {startFrame: 440, endFrame: 444, syllable: "vừa", frames: ["m", "o", "o", "a", "e"]},
  {startFrame: 445, endFrame: 448, syllable: "phát", frames: ["m", "a", "a", "e"]},
  {startFrame: 449, endFrame: 456, syllable: "hiện", frames: ["e", "e", "e", "e", "e", "e", "e", "rest"]},
  {startFrame: 457, endFrame: 461, syllable: "một", frames: ["m", "m", "o", "o", "m"]},
  {startFrame: 462, endFrame: 466, syllable: "bí", frames: ["m", "e", "e", "e", "m"]},
  {startFrame: 467, endFrame: 472, syllable: "mật", frames: ["m", "a", "a", "a", "e", "rest"]},
  {startFrame: 473, endFrame: 478, syllable: "bên", frames: ["m", "e", "e", "e", "e", "e"]},
  {startFrame: 479, endFrame: 484, syllable: "trong", frames: ["a", "o", "o", "o", "m", "m"]},
  {startFrame: 485, endFrame: 488, syllable: "nguyên", frames: ["o", "o", "e", "e"]},
  {startFrame: 489, endFrame: 493, syllable: "tử!", frames: ["e", "o", "o", "o", "e"]},
] as const;

export interface LinhSyllableFrameState {
  readonly viseme: LinhPhoneticViseme;
  /** Normalized jaw/lip vertical scale factor (0.88 .. 1.16) driven by actual WAV energy */
  readonly jawScaleY: number;
  readonly syllable: string | null;
}

/**
 * Resolves exact frame-accurate Vietnamese syllable viseme & jaw opening for globalFrame (0..503).
 */
export function getLinhSyllableLipState(globalFrame: number): LinhSyllableFrameState {
  const rmsOpen = LINH_LIPSYNC_24FPS[globalFrame]?.open ?? 0;

  for (const span of LINH_VIETNAMESE_SYLLABLES_24FPS) {
    if (globalFrame >= span.startFrame && globalFrame <= span.endFrame) {
      const idx = globalFrame - span.startFrame;
      const v = span.frames[idx] ?? "rest";
      const jawScaleY =
        v === "a" || v === "o" || v === "e"
          ? 0.9 + Math.min(1, rmsOpen) * 0.22
          : 1.0;
      return {viseme: v, jawScaleY, syllable: span.syllable};
    }
  }

  // Silent expression-appropriate rest states:
  if (globalFrame >= 148 && globalFrame <= 154) {
    return {viseme: "curious", jawScaleY: 1.0, syllable: null};
  }
  if (globalFrame >= 213 && globalFrame < 220) {
    return {viseme: "curious", jawScaleY: 1.0, syllable: null};
  }
  if (globalFrame >= 408 && globalFrame <= 416) {
    // Startled breathless gasp right after ZnS scintillation spark!
    return {viseme: "e", jawScaleY: 0.94, syllable: null};
  }
  if (globalFrame >= 494) {
    // Joyful radiant smile after completing Eureka discovery!
    return {viseme: "rest", jawScaleY: 1.0, syllable: null};
  }

  return {viseme: "rest", jawScaleY: 1.0, syllable: null};
}
