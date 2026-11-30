#!/usr/bin/env node
/**
 * Master 26-Scene 4-Track Cinematic Audio, 9-Theme Score, Lip-Sync & WebVTT Builder
 * =================================================================================
 * Reads `public/audio/bai-21-master/master26-voice-manifest.json` and builds:
 *   1. `dialogue-stem.wav`  (48kHz stereo — Thái Sơn, Mỹ Duyên, Adam)
 *   2. `music-stem.wav`     (48kHz stereo — 9 original acoustic-orchestral themes + auto sidechain ducking)
 *   3. `sfx-stem.wav`       (48kHz stereo — footsteps, page turns, ZnS chimes, Coulomb recoil, zoom cues)
 *   4. `ambience-stem.wav`  (48kHz stereo — sunlit lab room tone, 1909 room, darkroom, subatomic air)
 *   5. `full-master-mix.wav`(48kHz stereo — mastered to ~ -14.0 LUFS EBU R128)
 *   6. `out/bai-21-master/BAI21-CINEMATIC-FULL.vtt` (Standard UTF-8 WebVTT subtitles)
 *   7. `src/lessons/bai-21-master/master26-timeline-data.ts` (26 scenes, 9 chapters, isolated 24fps lip-sync)
 */

import {execFileSync, spawnSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

const SR = 48000;
const FPS = 24;
const SAMPLES_PER_FRAME = SR / FPS; // Exact 2000 samples/frame

function resolveBin(name) {
  for (const c of [
    path.join(os.homedir(), ".local", "bin", name),
    `/opt/homebrew/bin/${name}`,
    `/usr/local/bin/${name}`,
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return name;
}
const FFMPEG = resolveBin("ffmpeg");

const manifestPath = path.join(PROJECT_ROOT, "public", "audio", "bai-21-master", "master26-voice-manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error(`Missing voice manifest: ${manifestPath}`);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const TOTAL_FRAMES = manifest.totalFrames;
const TOTAL_SAMPLES = TOTAL_FRAMES * SAMPLES_PER_FRAME;

const outPublicAudio = path.join(PROJECT_ROOT, "public", "audio", "bai-21-master", "stems");
const outDeliverableDir = path.join(PROJECT_ROOT, "out", "bai-21-master");
const outDeliverableStems = path.join(outDeliverableDir, "stems");
fs.mkdirSync(outPublicAudio, {recursive: true});
fs.mkdirSync(outDeliverableStems, {recursive: true});

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const dbToLin = (db) => Math.pow(10, db / 20);

function panGains(pan) {
  const c = Math.max(-1, Math.min(1, pan));
  const a = ((c + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
}

function readMonoFloat48k(wavPath) {
  const pcm = execFileSync(
    FFMPEG,
    ["-v", "error", "-i", wavPath, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"],
    {maxBuffer: 64 * 1024 * 1024}
  );
  const n = Math.floor(pcm.length / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = pcm.readInt16LE(i * 2) / 32768;
  return out;
}

function writeStereoWav16(filePath, L, R) {
  const n = Math.min(L.length, R.length);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + n * 4, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(n * 4, 40);

  const fd = fs.openSync(filePath, "w");
  fs.writeSync(fd, header);
  const chunkFrames = 65536;
  const chunkBuf = Buffer.alloc(chunkFrames * 4);
  for (let offset = 0; offset < n; offset += chunkFrames) {
    const count = Math.min(chunkFrames, n - offset);
    for (let i = 0; i < count; i++) {
      const l = Math.max(-1, Math.min(1, L[offset + i]));
      const r = Math.max(-1, Math.min(1, R[offset + i]));
      chunkBuf.writeInt16LE(Math.round(l * 32767), i * 4);
      chunkBuf.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
    }
    fs.writeSync(fd, chunkBuf, 0, count * 4);
  }
  fs.closeSync(fd);
}

// ============================================================================
// 1. DIALOGUE STEM + ISOLATED 24FPS CHARACTER LIP-SYNC + VTT SUBTITLES
// ============================================================================
console.log("🎙️ [1/5] Assembling 48kHz Dialogue Stem & Isolated 24fps Lip-Sync...");
const dlgL = new Float32Array(TOTAL_SAMPLES);
const dlgR = new Float32Array(TOTAL_SAMPLES);
const linhMono = new Float32Array(TOTAL_SAMPLES);
const alphaMono = new Float32Array(TOTAL_SAMPLES);
const speechPresenceFrame = new Float32Array(TOTAL_FRAMES); // 0..1 for sidechain ducking

const subtitlesOut = [];
const silenceWindowsSec = [];

for (const sc of manifest.scenes) {
  // Check deliberate dramatic silence before first line (e.g. Scene 12 Position (2) shock!)
  if (sc.silenceBeforeFirstLineSec > 0 && sc.lines.length > 0) {
    const firstStartSec = sc.lines[0].globalStartFrame / FPS;
    silenceWindowsSec.push([firstStartSec - sc.silenceBeforeFirstLineSec, firstStartSec - 0.04]);
  }

  for (const line of sc.lines) {
    const wavPath = path.join(PROJECT_ROOT, "public", line.selectedFile);
    const mono = readMonoFloat48k(wavPath);
    const s0 = line.globalStartFrame * SAMPLES_PER_FRAME;
    const pan = line.role === "linh" ? -0.08 : line.role === "alpha" ? 0.10 : 0.0;
    const [pL, pR] = panGains(pan);

    const copyLen = Math.min(mono.length, TOTAL_SAMPLES - s0);
    for (let i = 0; i < copyLen; i++) {
      const v = mono[i];
      dlgL[s0 + i] += v * pL;
      dlgR[s0 + i] += v * pR;
      if (line.role === "linh") linhMono[s0 + i] += v;
      else if (line.role === "alpha") alphaMono[s0 + i] += v;
    }

    for (let f = line.globalStartFrame; f <= Math.min(TOTAL_FRAMES - 1, line.globalEndFrame); f++) {
      speechPresenceFrame[f] = 1.0;
    }

    if (line.silenceInGapAfterSec > 0) {
      const gapT0 = line.globalEndFrame / FPS + 0.05;
      silenceWindowsSec.push([gapT0, gapT0 + line.silenceInGapAfterSec]);
    }

    subtitlesOut.push({
      id: line.id,
      scene: sc.scene,
      speaker: line.role === "linh" ? "Linh" : line.role === "alpha" ? "Alpha" : "Narrator",
      startFrame: line.globalStartFrame,
      endFrame: line.globalEndFrame,
      text: line.captionText,
    });
  }
}

function extractCompactLipSync(monoBuf) {
  // Compact encoding: "rest"=0, "m"=1, "e"=2, "a"=3, "o"=4, and open 0..100 integer
  // Guarantee: silent frames (< -41 dBFS = 0.009 RMS) ALWAYS produce 0 (rest), open=0!
  let maxRms = 0.01;
  const rmsArr = new Float32Array(TOTAL_FRAMES);
  const zcrArr = new Float32Array(TOTAL_FRAMES);

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const s0 = f * SAMPLES_PER_FRAME;
    let sumSq = 0;
    let zc = 0;
    let prev = monoBuf[s0] || 0;
    for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
      const v = monoBuf[s0 + i];
      sumSq += v * v;
      if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) zc++;
      prev = v;
    }
    const rms = Math.sqrt(sumSq / SAMPLES_PER_FRAME);
    rmsArr[f] = rms;
    zcrArr[f] = zc / SAMPLES_PER_FRAME;
    if (rms > maxRms) maxRms = rms;
  }

  const codes = new Uint8Array(TOTAL_FRAMES);
  const opens = new Uint8Array(TOTAL_FRAMES);
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const rms = rmsArr[f];
    if (rms < 0.009) continue; // Strictly rest (0, 0)
    const norm = Math.min(1, rms / (maxRms * 0.76));
    if (norm < 0.11) continue;
    let code = 4; // 'o'
    if (norm < 0.28) code = 1; // 'm'
    else if (zcrArr[f] > 0.115) code = 2; // 'e'
    else if (norm > 0.63) code = 3; // 'a'
    codes[f] = code;
    opens[f] = Math.round(norm * 100);
  }
  return {codes: Array.from(codes), opens: Array.from(opens)};
}

const linhLip = extractCompactLipSync(linhMono);
const alphaLip = extractCompactLipSync(alphaMono);

// ============================================================================
// 2. ORIGINAL 9-THEME ACOUSTIC-ORCHESTRAL SCORE + AUTO SIDECHAIN DUCKING
// ============================================================================
console.log("🎻 [2/5] Synthesizing 9 Original Musical Themes & Auto-Ducking...");
const musL = new Float32Array(TOTAL_SAMPLES);
const musR = new Float32Array(TOTAL_SAMPLES);

function addHarpOrPianoNote(L, R, t0, dur, midi, amp, pan = 0, bright = 1.0) {
  const f0 = midiToHz(midi);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  if (len <= 0) return;
  const [pL, pR] = panGains(pan);
  const w1 = (2 * Math.PI * f0) / SR;
  const decayRate = 2.4 / Math.max(0.45, dur * 0.7);
  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const att = k < 320 ? k / 320 : 1.0;
    const rel = k > len - 2400 ? (len - k) / 2400 : 1.0;
    const env = att * rel * Math.exp(-dt * decayRate);
    const ph = w1 * k;
    const sig =
      (0.74 * Math.sin(ph) +
        0.19 * bright * Math.sin(2.0004 * ph + 0.3) * Math.exp(-dt * 4.5) +
        0.07 * bright * Math.sin(3.0012 * ph + 0.7) * Math.exp(-dt * 9.0)) *
      env *
      amp;
    L[s0 + k] += sig * pL;
    R[s0 + k] += sig * pR;
  }
}

function addWarmStringsPad(L, R, t0, dur, midiNotes, amp) {
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  if (len <= 0) return;
  const attSamples = Math.min(Math.floor(len * 0.35), Math.floor(0.65 * SR));
  const relSamples = Math.min(Math.floor(len * 0.35), Math.floor(0.75 * SR));

  midiNotes.forEach((m, idx) => {
    const f0 = midiToHz(m);
    const pan = -0.35 + (idx / Math.max(1, midiNotes.length - 1)) * 0.7;
    const [pL, pR] = panGains(pan);
    let ph = idx * 0.8;
    const vibRate = 4.6 + idx * 0.3;
    for (let k = 0; k < len; k++) {
      const dt = k / SR;
      const att = k < attSamples ? 0.5 - 0.5 * Math.cos((Math.PI * k) / attSamples) : 1.0;
      const rel =
        k > len - relSamples
          ? 0.5 * (1 + Math.cos((Math.PI * (k - (len - relSamples))) / relSamples))
          : 1.0;
      const freq = f0 * (1 + 0.0028 * Math.sin(2 * Math.PI * vibRate * dt));
      ph += (2 * Math.PI * freq) / SR;
      const sig = (0.68 * Math.sin(ph) + 0.24 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph)) * att * rel * amp;
      L[s0 + k] += sig * pL;
      R[s0 + k] += sig * pR;
    }
  });
}

// 9 Distinct Original Themes mapped to each scene's dramatic role!
const THEME_PALETTES = {
  "mystery-intro": {chords: [[50, 57, 62, 65], [48, 55, 60, 64]], arp: [62, 65, 69, 74, 72, 69], tempoSec: 0.62, padAmp: 0.038, arpAmp: 0.048},
  "time-travel": {chords: [[52, 59, 64, 67], [50, 57, 62, 66]], arp: [64, 67, 71, 74, 76, 71], tempoSec: 0.48, padAmp: 0.035, arpAmp: 0.046},
  "prep-discovery": {chords: [[50, 57, 62, 66], [55, 62, 67, 71]], arp: [62, 66, 69, 74, 73, 69], tempoSec: 0.52, padAmp: 0.036, arpAmp: 0.044},
  "experiment-active": {chords: [[55, 62, 67, 71], [57, 64, 69, 73]], arp: [67, 71, 74, 79, 76, 71], tempoSec: 0.42, padAmp: 0.036, arpAmp: 0.048},
  "suspense-inquiry": {chords: [[47, 54, 59, 62], [45, 52, 57, 61]], arp: [59, 62, 66, 67, 66, 62], tempoSec: 0.58, padAmp: 0.042, arpAmp: 0.038},
  "unexpected-result": {chords: [[46, 53, 58, 62], [45, 52, 57, 61]], arp: [62, 65, 70, 69, 65, 62], tempoSec: 0.55, padAmp: 0.040, arpAmp: 0.042},
  "nucleus-eureka": {chords: [[50, 57, 62, 66, 74], [55, 62, 67, 71, 74], [57, 64, 69, 73, 76]], arp: [66, 69, 74, 78, 81, 78], tempoSec: 0.38, padAmp: 0.052, arpAmp: 0.058},
  "subatomic-journey": {chords: [[48, 55, 62, 67], [50, 57, 64, 69]], arp: [64, 67, 72, 74, 79, 74], tempoSec: 0.54, padAmp: 0.040, arpAmp: 0.044},
  "inspiring-finale": {chords: [[50, 57, 62, 66, 74], [55, 62, 67, 71, 79], [50, 57, 62, 69, 74]], arp: [62, 66, 69, 74, 78, 81], tempoSec: 0.40, padAmp: 0.054, arpAmp: 0.060},
};

for (const sc of manifest.scenes) {
  const pal = THEME_PALETTES[sc.theme] || THEME_PALETTES["prep-discovery"];
  const scStartSec = sc.startFrame / FPS;
  const scDurSec = sc.durationFrames / FPS;
  const halfDur = scDurSec / pal.chords.length;

  pal.chords.forEach((chord, cIdx) => {
    addWarmStringsPad(musL, musR, scStartSec + cIdx * halfDur, halfDur + 0.35, chord, pal.padAmp);
  });

  let noteCursor = scStartSec + 0.15;
  let stepIdx = 0;
  while (noteCursor < scStartSec + scDurSec - 0.35) {
    const midi = pal.arp[stepIdx % pal.arp.length];
    const pan = ((stepIdx % 5) - 2) * 0.18;
    addHarpOrPianoNote(musL, musR, noteCursor, pal.tempoSec * 1.65, midi, pal.arpAmp, pan, 1.05);
    noteCursor += pal.tempoSec;
    stepIdx++;
  }
}

// Smooth Sidechain Ducking Envelope (-7.2 dB under active dialogue, smooth 180ms attack / 380ms release)
const duckGainPerFrame = new Float32Array(TOTAL_FRAMES);
let curDuck = 1.0;
const targetSpeechGain = dbToLin(-7.2);
for (let f = 0; f < TOTAL_FRAMES; f++) {
  const target = speechPresenceFrame[f] > 0.5 ? targetSpeechGain : 1.0;
  const rate = target < curDuck ? 0.24 : 0.09;
  curDuck += (target - curDuck) * rate;
  duckGainPerFrame[f] = curDuck;
}
for (let f = 0; f < TOTAL_FRAMES; f++) {
  const g0 = duckGainPerFrame[f];
  const g1 = duckGainPerFrame[Math.min(TOTAL_FRAMES - 1, f + 1)];
  const sBase = f * SAMPLES_PER_FRAME;
  for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
    const g = g0 + ((g1 - g0) * i) / SAMPLES_PER_FRAME;
    musL[sBase + i] *= g;
    musR[sBase + i] *= g;
  }
}

// ============================================================================
// 3. STORYTELLING SFX STEM & INDEPENDENT AMBIENCE STEM
// ============================================================================
console.log("✨ [3/5] Synthesizing Independent Ambience Stem & Narrative SFX Stem...");
const ambL = new Float32Array(TOTAL_SAMPLES);
const ambR = new Float32Array(TOTAL_SAMPLES);
const sfxL = new Float32Array(TOTAL_SAMPLES);
const sfxR = new Float32Array(TOTAL_SAMPLES);

// Deterministic soft room/cosmos ambience bed across scenes
let prngState = 0x13579bdf;
const nextRand = () => {
  prngState = (Math.imul(prngState, 1664525) + 1013904223) >>> 0;
  return (prngState / 4294967296) * 2 - 1;
};

let lpL = 0;
let lpR = 0;
for (const sc of manifest.scenes) {
  const s0 = sc.startFrame * SAMPLES_PER_FRAME;
  const s1 = sc.endFrame * SAMPLES_PER_FRAME;
  const isSubatomic = sc.theme === "subatomic-journey" || sc.scene === 13 || sc.scene === 14 || sc.scene === 16;
  const ambGain = isSubatomic ? 0.0085 : 0.0055;
  for (let i = s0; i < s1 && i < TOTAL_SAMPLES; i++) {
    lpL = lpL * 0.985 + nextRand() * 0.015;
    lpR = lpR * 0.985 + nextRand() * 0.015;
    const shimmer = isSubatomic ? Math.sin((2 * Math.PI * 110 * i) / SR) * 0.004 : 0;
    ambL[i] = lpL * ambGain + shimmer;
    ambR[i] = lpR * ambGain + shimmer;
  }
}

// Helper SFX primitives
function addCrystalChime(tSec, freq = 1318.5, amp = 0.085, pan = 0.15) {
  addHarpOrPianoNote(sfxL, sfxR, tSec, 0.95, 12 * Math.log2(freq / 440) + 69, amp, pan, 1.5);
}

function addSoftFootstep(tSec, pan = 0.1) {
  const s0 = Math.floor(tSec * SR);
  const len = Math.floor(0.09 * SR);
  const [pL, pR] = panGains(pan);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 48);
    const thud = Math.sin(2 * Math.PI * (135 - dt * 500) * dt) * env * 0.11;
    sfxL[s0 + i] += thud * pL;
    sfxR[s0 + i] += thud * pR;
  }
}

function addWhooshSweep(tSec, durSec, fStart, fEnd, amp = 0.065) {
  const s0 = Math.floor(tSec * SR);
  const len = Math.floor(durSec * SR);
  let ph = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u);
    const f = fStart + (fEnd - fStart) * u * u;
    ph += (2 * Math.PI * f) / SR;
    const sig = (Math.sin(ph) * 0.7 + nextRand() * 0.18) * env * amp;
    sfxL[s0 + i] += sig * (1 - u * 0.4);
    sfxR[s0 + i] += sig * (0.6 + u * 0.4);
  }
}

// Place purposeful story SFX cues per scene!
for (const sc of manifest.scenes) {
  const scStart = sc.startFrame / FPS;
  const scEnd = sc.endFrame / FPS;
  if (sc.scene === 1) {
    addWhooshSweep(scStart + (scEnd - scStart) * 0.48, 1.35, 180, 620, 0.055);
  } else if (sc.scene === 2) {
    // Historical page turns at end of Scene 02
    addWhooshSweep(scEnd - 1.3, 0.45, 420, 920, 0.04);
    addWhooshSweep(scEnd - 0.85, 0.45, 480, 980, 0.04);
  } else if (sc.scene === 5) {
    // 4 wooden floor footsteps as Linh walks to the Rutherford workbench
    [0.3, 0.78, 1.26, 1.72].forEach((dt, idx) => addSoftFootstep(scStart + dt, 0.25 - idx * 0.08));
  } else if (sc.scene === 8) {
    addCrystalChime(scStart + 1.4, 1568, 0.07, 0.22);
    addCrystalChime(scStart + 3.4, 1568, 0.06, 0.22);
  } else if (sc.scene === 10) {
    // Rapid ZnS scintillation chimes at Position (1)
    for (let k = 0; k < 6; k++) {
      addCrystalChime(scStart + 0.6 + k * 0.52, 1480 + (k % 3) * 110, 0.045, 0.3);
    }
  } else if (sc.scene === 12) {
    // Sudden dramatic emerald ZnS flash chime right after the 0.80s silence!
    const flashSec = sc.lines[0].globalStartFrame / FPS - 0.08;
    addCrystalChime(flashSec, 1760, 0.12, 0.28);
  } else if (sc.scene === 14) {
    // Non-contact Coulomb electrostatic deflection impact right before Alpha's shocked line!
    const recoilSec = sc.lines[1].globalStartFrame / FPS - 0.14;
    addWhooshSweep(recoilSec, 0.52, 740, 165, 0.11);
  } else if (sc.scene === 16) {
    // Radiant Nucleus Eureka shimmer
    addCrystalChime(sc.lines[1].globalStartFrame / FPS, 1174.66, 0.095, 0.0);
    addCrystalChime(sc.lines[1].globalStartFrame / FPS + 0.14, 1760.0, 0.085, 0.1);
  } else if (sc.scene === 24) {
    // Answer reveal chime after student thinking pause
    addCrystalChime(sc.lines[1].globalStartFrame / FPS - 0.05, 1567.98, 0.08, 0.12);
  }
}

// Enforce STRICT ZERO (-inf dBFS) across ALL stems during deliberate dramatic silences!
function applySilenceWindows(L, R) {
  const fadeLen = Math.floor(0.025 * SR);
  for (const [t0, t1] of silenceWindowsSec) {
    const s0 = Math.max(0, Math.floor(t0 * SR));
    const s1 = Math.min(TOTAL_SAMPLES, Math.ceil(t1 * SR));
    for (let k = 0; k < fadeLen && s0 - fadeLen + k >= 0; k++) {
      const w = 0.5 * (1 + Math.cos((Math.PI * k) / fadeLen));
      L[s0 - fadeLen + k] *= w;
      R[s0 - fadeLen + k] *= w;
    }
    for (let i = s0; i < s1; i++) {
      L[i] = 0;
      R[i] = 0;
    }
  }
}

applySilenceWindows(musL, musR);
applySilenceWindows(ambL, ambR);
applySilenceWindows(sfxL, sfxR);

// ============================================================================
// 4. MASTER MIX CALIBRATION (-14.0 LUFS) & STEM EXPORT
// ============================================================================
console.log("🎚️ [4/5] Mixing, Calibrating EBU R128 (-14 LUFS) & Exporting 5 WAV Stems...");
const mixL = new Float32Array(TOTAL_SAMPLES);
const mixR = new Float32Array(TOTAL_SAMPLES);
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  mixL[i] = dlgL[i] + musL[i] + sfxL[i] + ambL[i];
  mixR[i] = dlgR[i] + musR[i] + sfxR[i] + ambR[i];
}

// Measure uncalibrated LUFS via temporary WAV, then normalize cleanly to -14.0 LUFS
const tmpMixPath = path.join(outPublicAudio, "_tmp_pre_lufs.wav");
writeStereoWav16(tmpMixPath, mixL, mixR);
const ebuRes = spawnSync(
  FFMPEG,
  ["-hide_banner", "-nostats", "-i", tmpMixPath, "-af", "ebur128=peak=true", "-f", "null", "-"],
  {encoding: "utf8"}
);
fs.rmSync(tmpMixPath, {force: true});
const summaryBlock = (ebuRes.stderr || "").slice(Math.max(0, (ebuRes.stderr || "").lastIndexOf("Summary:")));
const lufsMatch = /I:\s*(-?[\d.]+)\s*LUFS/.exec(summaryBlock);
const measuredLufs = lufsMatch ? Number(lufsMatch[1]) : -16.5;
const masterGain = dbToLin(Math.max(-6, Math.min(8, -14.0 - measuredLufs)));

const softLimit = (x) => {
  const ceiling = 0.89;
  const ax = Math.abs(x);
  if (ax <= 0.75) return x;
  return Math.sign(x) * Math.min(ceiling, 0.75 + (ceiling - 0.75) * Math.tanh((ax - 0.75) / (ceiling - 0.75)));
};
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  mixL[i] = softLimit(mixL[i] * masterGain);
  mixR[i] = softLimit(mixR[i] * masterGain);
}

const stemFiles = [
  ["dialogue-stem.wav", dlgL, dlgR],
  ["music-stem.wav", musL, musR],
  ["sfx-stem.wav", sfxL, sfxR],
  ["ambience-stem.wav", ambL, ambR],
  ["full-master-mix.wav", mixL, mixR],
];

for (const [fname, L, R] of stemFiles) {
  const pubP = path.join(outPublicAudio, fname);
  const delivP = path.join(outDeliverableStems, fname);
  writeStereoWav16(pubP, L, R);
  fs.copyFileSync(pubP, delivP);
}

// ============================================================================
// 5. EXPORT WEBVTT SUBTITLES (.vtt) & TYPED REMOTION TIMELINE DATA (.ts)
// ============================================================================
console.log("📝 [5/5] Writing WebVTT Subtitles & Master Remotion Timeline Data...");

function formatVttTime(sec) {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const ms = totalMs % 1000;
  const totalS = Math.floor(totalMs / 1000);
  const s = totalS % 60;
  const m = Math.floor(totalS / 60) % 60;
  const h = Math.floor(totalS / 3600);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

const vttLines = ["WEBVTT", ""];
subtitlesOut.forEach((sub, idx) => {
  const t0 = formatVttTime(sub.startFrame / FPS);
  const t1 = formatVttTime(sub.endFrame / FPS);
  const prefix = sub.speaker === "Narrator" ? "" : `${sub.speaker}: `;
  vttLines.push(String(idx + 1));
  vttLines.push(`${t0} --> ${t1}`);
  vttLines.push(`${prefix}${sub.text}`);
  vttLines.push("");
});
const vttPath = path.join(outDeliverableDir, "BAI21-CINEMATIC-FULL.vtt");
fs.writeFileSync(vttPath, vttLines.join("\n"), "utf8");
fs.copyFileSync(vttPath, path.join(PROJECT_ROOT, "public", "audio", "bai-21-master", "BAI21-CINEMATIC-FULL.vtt"));

// Compute 9 Chapter frame boundaries for standalone Chapter compositions!
const chaptersMap = new Map();
const CHAPTER_TITLES = {
  1: "Chương 1: Bí ẩn của vật chất",
  2: "Chương 2: Giả thuyết đầu tiên",
  3: "Chương 3: Chuẩn bị thí nghiệm Rutherford",
  4: "Chương 4: Bắt đầu thí nghiệm",
  5: "Chương 5: Cuộc khám phá bên trong nguyên tử",
  6: "Chương 6: Khám phá bên trong hạt nhân",
  7: "Chương 7: Đọc mật mã hạt nhân",
  8: "Chương 8: Bí mật của các đồng vị",
  9: "Chương 9: Hành trình tiếp tục",
};
for (const sc of manifest.scenes) {
  if (!chaptersMap.has(sc.chapter)) {
    chaptersMap.set(sc.chapter, {
      chapter: sc.chapter,
      title: CHAPTER_TITLES[sc.chapter],
      startFrame: sc.startFrame,
      endFrame: sc.endFrame,
    });
  } else {
    chaptersMap.get(sc.chapter).endFrame = sc.endFrame;
  }
}
const chaptersOut = Array.from(chaptersMap.values()).map((c) => ({
  ...c,
  durationFrames: c.endFrame - c.startFrame,
}));

const tsOutPath = path.join(PROJECT_ROOT, "src", "lessons", "bai-21-master", "master26-timeline-data.ts");
const scenesCompact = manifest.scenes.map((s) => ({
  scene: s.scene,
  chapter: s.chapter,
  code: s.code,
  title: s.title,
  startFrame: s.startFrame,
  endFrame: s.endFrame,
  durationFrames: s.durationFrames,
  lines: s.lines.map((l) => ({
    id: l.id,
    role: l.role,
    localStartFrame: l.localStartFrame,
    localEndFrame: l.localEndFrame,
    globalStartFrame: l.globalStartFrame,
    globalEndFrame: l.globalEndFrame,
  })),
}));

const tsSource = `// AUTO-GENERATED BY scripts/build-master26-audio.mjs — DO NOT EDIT MANUALLY
import type {VisemeCode} from "./master-character-rigs";

export interface MasterSceneTiming {
  readonly scene: number;
  readonly chapter: number;
  readonly code: string;
  readonly title: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
  readonly lines: ReadonlyArray<{
    readonly id: string;
    readonly role: "narrator" | "linh" | "alpha";
    readonly localStartFrame: number;
    readonly localEndFrame: number;
    readonly globalStartFrame: number;
    readonly globalEndFrame: number;
  }>;
}

export interface MasterChapterTiming {
  readonly chapter: number;
  readonly title: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
}

export interface MasterSubtitleCue {
  readonly id: string;
  readonly scene: number;
  readonly speaker: "Linh" | "Alpha" | "Narrator";
  readonly startFrame: number;
  readonly endFrame: number;
  readonly text: string;
}

export const MASTER26_META = {
  fps: 24,
  totalFrames: ${TOTAL_FRAMES},
  totalDurationSec: ${manifest.totalDurationSec},
  stems: {
    dialogue: "audio/bai-21-master/stems/dialogue-stem.wav",
    music: "audio/bai-21-master/stems/music-stem.wav",
    sfx: "audio/bai-21-master/stems/sfx-stem.wav",
    ambience: "audio/bai-21-master/stems/ambience-stem.wav",
    fullMix: "audio/bai-21-master/stems/full-master-mix.wav",
  },
} as const;

export const MASTER26_SCENES: readonly MasterSceneTiming[] = ${JSON.stringify(scenesCompact, null, 2)};

export const MASTER26_CHAPTERS: readonly MasterChapterTiming[] = ${JSON.stringify(chaptersOut, null, 2)};

export const MASTER26_SUBTITLES: readonly MasterSubtitleCue[] = ${JSON.stringify(subtitlesOut, null, 2)};

const VISEME_TABLE: readonly VisemeCode[] = ["rest", "m", "e", "a", "o"];
const LINH_CODES = ${JSON.stringify(linhLip.codes)};
const LINH_OPENS = ${JSON.stringify(linhLip.opens)};
const ALPHA_CODES = ${JSON.stringify(alphaLip.codes)};
const ALPHA_OPENS = ${JSON.stringify(alphaLip.opens)};

export function getLinhLipSyncAtGlobalFrame(globalFrame: number): {viseme: VisemeCode; energy: number} {
  const code = LINH_CODES[globalFrame] ?? 0;
  const open = (LINH_OPENS[globalFrame] ?? 0) / 100;
  return {viseme: VISEME_TABLE[code] ?? "rest", energy: open};
}

export function getAlphaLipSyncAtGlobalFrame(globalFrame: number): {viseme: VisemeCode; energy: number} {
  const code = ALPHA_CODES[globalFrame] ?? 0;
  const open = (ALPHA_OPENS[globalFrame] ?? 0) / 100;
  return {viseme: VISEME_TABLE[code] ?? "rest", energy: open};
}
`;
fs.writeFileSync(tsOutPath, tsSource, "utf8");
console.log(`✅ Built 4 Independent Stems + Master Mix + WebVTT (${vttPath}) + ${tsOutPath}`);
