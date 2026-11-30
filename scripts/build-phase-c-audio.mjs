#!/usr/bin/env node
/**
 * Agent 4 — Phase C Voice Acting, Cinematic Orchestral-Acoustic Score & Organic Sound Design Builder
 *
 * Strictly offline, deterministic 48kHz / 16-bit stereo audio pipeline for Bài 21 (Phase C):
 *  - ZERO paid API calls (uses existing local 48kHz Saigon takes in public/audio/bai-21-cau-truc-hat-nhan/takes/)
 *  - Preserves legacy stems/outputs untouched
 *  - Locks to 24 fps, 504 frames = 21.000s (1,008,000 stereo samples @ 48,000 Hz)
 *  - Generates in public/audio/bai-21-phase-c/ AND copies stems to out/bai-21-phase-c/stems/:
 *      1. dialogue-stem.wav
 *      2. adventure-music-stem.wav (sidechain-ducked + -4.5dB @ 2.5kHz carved per deck-mix)
 *      3. foley-sfx-stem.wav
 *      4. full-master-mix.wav (calibrated to -14.0 LUFS EBU R128 video standard)
 *      5. no-music-dialogue-eval.wav (dialogue-stem + foley-sfx-stem ONLY, zero music)
 *  - Exports exact 24fps timing, isolated character lip-sync tracks (504 frames each),
 *    and clean theatrical phrase-level subtitles in src/lessons/bai-21-phase-c/phase-c-audio-data.ts
 */

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

const SR = 48000;
const FPS = 24;
const TOTAL_FRAMES = 504;
const TOTAL_DURATION_SEC = 21.0;
const TOTAL_SAMPLES = Math.round(TOTAL_DURATION_SEC * SR); // 1,008,000 samples
const SAMPLES_PER_FRAME = SR / FPS; // Exact 2,000 samples/frame

function resolveBin(name) {
  const candidates = [
    path.join(os.homedir(), ".local", "bin", name),
    `/opt/homebrew/bin/${name}`,
    `/usr/local/bin/${name}`,
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return name;
}

const FFMPEG = resolveBin("ffmpeg");

// ============================================================================
// 1. EXACT 24 FPS MASTER TIMING CONTRACT (504 frames = 21.00s)
// ============================================================================
const TIMING = {
  fps: FPS,
  sampleRate: SR,
  totalFrames: TOTAL_FRAMES,
  totalDurationSec: TOTAL_DURATION_SEC,

  // Shot boundaries (frames & seconds)
  shot1StartFrame: 0,
  shot1EndFrame: 52,
  shot1StartSec: 0.0,
  shot1EndSec: 2.17,

  shot2StartFrame: 52,
  shot2EndFrame: 220,
  shot2StartSec: 2.17,
  shot2EndSec: 9.17,

  shot3StartFrame: 220,
  shot3EndFrame: 288,
  shot3StartSec: 9.17,
  shot3EndSec: 12.0,

  shot4StartFrame: 288,
  shot4EndFrame: 342,
  shot4StartSec: 12.0,
  shot4EndSec: 14.25,

  shot5StartFrame: 342,
  shot5EndFrame: 404,
  shot5StartSec: 14.25,
  shot5EndSec: 16.83,

  shot6StartFrame: 404,
  shot6EndFrame: 504,
  shot6StartSec: 16.83,
  shot6EndSec: 21.0,

  // Key story, Foley & dialogue cues
  footstepTimesSec: [0.3, 0.78, 1.26, 1.72],
  footstepFrames: [7, 19, 30, 41],

  tLinh1Start: 2.3,
  frameLinh1Start: 55,
  tMarbleLiftChime: 3.45,
  frameMarbleLiftChime: 83,
  tLinh1QuestionResume: 4.23,
  frameLinh1QuestionResume: 102,
  tLinh1End: 9.0,
  frameLinh1End: 216,

  tOpticalDiveStart: 9.17,
  tOpticalDiveEnd: 9.55,
  frameOpticalDiveStart: 220,
  frameOpticalDiveEnd: 229,

  tAlpha2Start: 9.45,
  frameAlpha2Start: 227,
  tAlpha2End: 11.61,
  frameAlpha2End: 279,

  tLaunchStart: 11.55,
  tLaunchEnd: 12.05,
  frameLaunchStart: 277,
  frameLaunchEnd: 289,

  tTrackingTensionStart: 12.0,
  tTrackingTensionEnd: 13.79,
  frameTrackingTensionStart: 288,
  frameTrackingTensionEnd: 331,

  // COMPLETE DRAMATIC SILENCE BEFORE PERIAPSIS (0.46s)
  tSilenceStart: 13.79,
  tSilenceEnd: 14.25,
  silenceDurationSec: 0.46,
  frameSilenceStart: 331,
  frameSilenceEnd: 342,

  tCoulombDeflection: 14.25,
  frameCoulombDeflection: 342,

  tAlpha3Start: 14.58,
  frameAlpha3Start: 350,
  tAlpha3End: 16.41,
  frameAlpha3End: 394,

  tZnsFlash: 17.0,
  frameZnsFlash: 408,
  tStartledBreath: 17.09,
  frameStartledBreath: 410,

  tLinh4Start: 17.25,
  frameLinh4Start: 414,
  tLinh4End: 20.74,
  frameLinh4End: 498,
};

// ============================================================================
// 2. DSP & WAV UTILITIES
// ============================================================================
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const dbToLin = (db) => Math.pow(10, db / 20);

function panGains(pan) {
  const clamped = Math.max(-1, Math.min(1, pan));
  const angle = ((clamped + 1) * Math.PI) / 4;
  return [Math.cos(angle), Math.sin(angle)];
}

function softLimitSample(x, ceiling = 0.86) {
  const ax = Math.abs(x);
  if (ax <= ceiling * 0.85) return x;
  const knee = ceiling * 0.85;
  const excess = (ax - knee) / (ceiling - knee);
  const compressed = knee + (ceiling - knee) * Math.tanh(excess);
  return Math.sign(x) * Math.min(ceiling, compressed);
}

function writeStereoWav16(filePath, left, right, sampleRate = SR) {
  const n = Math.min(left.length, right.length);
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);

  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

function readStereoFloat48k(wavPath, expectedSamples = TOTAL_SAMPLES) {
  const pcm = execFileSync(
    FFMPEG,
    ["-v", "error", "-i", wavPath, "-ac", "2", "-ar", String(SR), "-f", "s16le", "-"],
    { maxBuffer: 128 * 1024 * 1024 },
  );
  const frameCount = Math.floor(pcm.length / 4);
  const L = new Float32Array(expectedSamples);
  const R = new Float32Array(expectedSamples);
  const copyN = Math.min(frameCount, expectedSamples);
  for (let i = 0; i < copyN; i++) {
    L[i] = pcm.readInt16LE(i * 4) / 32768;
    R[i] = pcm.readInt16LE(i * 4 + 2) / 32768;
  }
  return { L, R };
}

function readMonoFloat48k(wavPath, afChain = "") {
  const args = ["-v", "error", "-i", wavPath];
  if (afChain) {
    args.push("-af", afChain);
  }
  args.push("-ac", "1", "-ar", String(SR), "-f", "s16le", "-");
  const pcm = execFileSync(FFMPEG, args, { maxBuffer: 64 * 1024 * 1024 });
  const n = Math.floor(pcm.length / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = pcm.readInt16LE(i * 2) / 32768;
  }
  return out;
}

// Deterministic PRNG for organic noise synthesis
function createPrng(seed = 0x51f2a9c3) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

// Biquad filter (lowpass / bandpass / peaking) on mono Float32Array
function biquadFilter(input, type, freq, q = 0.707, gainDb = 0) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * freq) / SR;
  const cosw0 = Math.cos(w0);
  const sinw0 = Math.sin(w0);
  const alpha = sinw0 / (2 * q);
  const A = Math.pow(10, gainDb / 40);

  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === "lowpass") {
    b0 = (1 - cosw0) / 2;
    b1 = 1 - cosw0;
    b2 = (1 - cosw0) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw0;
    a2 = 1 - alpha;
  } else if (type === "highpass") {
    b0 = (1 + cosw0) / 2;
    b1 = -(1 + cosw0);
    b2 = (1 + cosw0) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw0;
    a2 = 1 - alpha;
  } else if (type === "bandpass") {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cosw0;
    a2 = 1 - alpha;
  } else if (type === "peaking") {
    b0 = 1 + alpha * A;
    b1 = -2 * cosw0;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cosw0;
    a2 = 1 - alpha / A;
  }

  const nb0 = b0 / a0;
  const nb1 = b1 / a0;
  const nb2 = b2 / a0;
  const na1 = a1 / a0;
  const na2 = a2 / a0;

  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    out[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
  return out;
}

// Warm concert chamber stereo reverb (4 parallel comb filters + 2 series allpass per channel)
function applyWarmChamberReverb(dryL, dryR, wetMix = 0.24, silenceIntervals = []) {
  const n = dryL.length;
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);

  const combDelaysL = [1597, 1901, 2237, 2557]; // ~33ms..53ms @ 48kHz
  const combDelaysR = [1637, 1949, 2281, 2609];
  const combFeedback = [0.76, 0.74, 0.72, 0.70];
  const damp = 0.34;

  function processChannel(dry, delays) {
    const wet = new Float32Array(n);
    for (let c = 0; c < delays.length; c++) {
      const d = delays[c];
      const fb = combFeedback[c];
      const buf = new Float32Array(d);
      let idx = 0;
      let store = 0;
      for (let i = 0; i < n; i++) {
        const delayed = buf[idx];
        store = delayed * (1 - damp) + store * damp;
        buf[idx] = dry[i] + store * fb;
        wet[i] += delayed * 0.25;
        idx++;
        if (idx >= d) idx = 0;
      }
    }
    // Two series allpass diffusers
    for (const apDelay of [347, 113]) {
      const buf = new Float32Array(apDelay);
      let idx = 0;
      const g = 0.5;
      for (let i = 0; i < n; i++) {
        const bufOut = buf[idx];
        const x = wet[i];
        const v = x + bufOut * g;
        buf[idx] = v;
        wet[i] = bufOut - v * g;
        idx++;
        if (idx >= apDelay) idx = 0;
      }
    }
    return wet;
  }

  const wetL = processChannel(dryL, combDelaysL);
  const wetR = processChannel(dryR, combDelaysR);

  for (let i = 0; i < n; i++) {
    outL[i] = dryL[i] * (1 - wetMix * 0.35) + wetL[i] * wetMix;
    outR[i] = dryR[i] * (1 - wetMix * 0.35) + wetR[i] * wetMix;
  }

  // Enforce dramatic silence intervals with smooth 22ms fade-in/out edges
  for (const [t0, t1] of silenceIntervals) {
    const s0 = Math.floor(t0 * SR);
    const s1 = Math.ceil(t1 * SR);
    const fadeSamples = Math.floor(0.022 * SR);
    for (let k = 0; k < fadeSamples; k++) {
      const pos = s0 - fadeSamples + k;
      if (pos >= 0 && pos < n) {
        const g = 0.5 * (1 + Math.cos((Math.PI * k) / fadeSamples));
        outL[pos] *= g;
        outR[pos] *= g;
      }
    }
    for (let i = Math.max(0, s0); i < Math.min(n, s1); i++) {
      outL[i] = 0;
      outR[i] = 0;
    }
  }
  return { L: outL, R: outR };
}

function enforceExactSilenceWindow(L, R, t0, t1, preFadeSec = 0.02) {
  const n = L.length;
  const s0 = Math.floor(t0 * SR);
  const s1 = Math.ceil(t1 * SR);
  const fadeLen = Math.floor(preFadeSec * SR);
  for (let k = 0; k < fadeLen; k++) {
    const idx = s0 - fadeLen + k;
    if (idx >= 0 && idx < n) {
      const w = 0.5 * (1 + Math.cos((Math.PI * k) / fadeLen));
      L[idx] *= w;
      R[idx] *= w;
    }
  }
  for (let i = Math.max(0, s0); i < Math.min(n, s1); i++) {
    L[i] = 0;
    R[i] = 0;
  }
}

function measureEbuR128(wavPath) {
  const res = spawnSync(
    FFMPEG,
    ["-hide_banner", "-nostats", "-i", wavPath, "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const stderr = res.stderr || "";
  const summaryIdx = stderr.lastIndexOf("Summary:");
  const block = summaryIdx >= 0 ? stderr.slice(summaryIdx) : stderr;
  const iMatch = /I:\s*(-?[\d.]+)\s*LUFS/.exec(block);
  const lraMatch = /LRA:\s*(-?[\d.]+)\s*LU/.exec(block);
  const tpMatch = /Peak:\s*(-?[\d.]+)\s*dBFS/.exec(block);
  return {
    integratedLufs: iMatch ? Number(iMatch[1]) : NaN,
    lraLu: lraMatch ? Number(lraMatch[1]) : NaN,
    truePeakDbtp: tpMatch ? Number(tpMatch[1]) : NaN,
  };
}

// ============================================================================
// 3. DIALOGUE STEM & EXPRESSIVE SAIGON VOICE SHAPING + 24FPS LIP-SYNC
// ============================================================================
const takesRoot = path.join(PROJECT_ROOT, "public", "audio", "bai-21-cau-truc-hat-nhan");
const reportPath = path.join(takesRoot, "takes-report.json");
if (!fs.existsSync(reportPath)) {
  console.error(`Missing takes-report.json at ${reportPath}`);
  process.exit(1);
}
const takesReport = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const takesById = Object.fromEntries(takesReport.map((entry) => [entry.id, entry]));

function resolveTakePath(lineId, takeNumber) {
  const entry = takesById[lineId];
  if (!entry) throw new Error(`Line ID not found in takes-report.json: ${lineId}`);
  const found = entry.takes.find((t) => t.take === takeNumber);
  if (!found) throw new Error(`Take ${takeNumber} not found for ${lineId}`);
  return path.join(PROJECT_ROOT, "public", found.file);
}

// Smooth piecewise gain envelope helper (tSec relative to clip start)
function applyExpressiveEnvelope(samples, controlPoints, quietWindows = []) {
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SR;
    // Interpolate dB gain from controlPoints: [[t0, db0], [t1, db1], ...]
    let db = controlPoints[0][1];
    if (t >= controlPoints[controlPoints.length - 1][0]) {
      db = controlPoints[controlPoints.length - 1][1];
    } else {
      for (let k = 0; k < controlPoints.length - 1; k++) {
        const [ta, dba] = controlPoints[k];
        const [tb, dbb] = controlPoints[k + 1];
        if (t >= ta && t <= tb) {
          const u = (t - ta) / Math.max(1e-6, tb - ta);
          const smoothU = 0.5 - 0.5 * Math.cos(Math.PI * u);
          db = dba + (dbb - dba) * smoothU;
          break;
        }
      }
    }
    let gain = dbToLin(db);

    // Clean internal TTS noise floor in pondering/comma pauses with 18ms cosine edges
    for (const [q0, q1] of quietWindows) {
      if (t >= q0 && t <= q1) {
        const edge = 0.018;
        if (t < q0 + edge) {
          gain *= 0.5 * (1 + Math.cos((Math.PI * (t - q0)) / edge));
        } else if (t > q1 - edge) {
          gain *= 0.5 * (1 + Math.cos((Math.PI * (q1 - t)) / edge));
        } else {
          gain = 0;
        }
      }
    }
    out[i] = samples[i] * gain;
  }
  return out;
}

// Synthesize an ultra-subtle, natural breathy pre-phonation inhale (never stock-library loud)
function addMicroBreath(monoBuf, tStartSec, durSec, amp, prng, isFemale = true) {
  const n = Math.floor(durSec * SR);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const env = Math.sin(Math.PI * Math.pow(u, 0.85)) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 3.5 * u));
    raw[i] = prng() * env;
  }
  const f1 = biquadFilter(raw, "bandpass", isFemale ? 680 : 540, 2.2);
  const f2 = biquadFilter(raw, "bandpass", isFemale ? 1720 : 1420, 2.8);
  const f3 = biquadFilter(raw, "bandpass", isFemale ? 2950 : 2550, 3.2);
  const s0 = Math.round(tStartSec * SR);
  for (let i = 0; i < n && s0 + i < monoBuf.length; i++) {
    monoBuf[s0 + i] += (f1[i] * 0.45 + f2[i] * 0.35 + f3[i] * 0.2) * amp;
  }
}

const dlgL = new Float32Array(TOTAL_SAMPLES);
const dlgR = new Float32Array(TOTAL_SAMPLES);
const linhSpeechMono = new Float32Array(TOTAL_SAMPLES);
const alphaSpeechMono = new Float32Array(TOTAL_SAMPLES);
const breathPrng = createPrng(0x2468ace1);

// --- Line 1: Linh Shot 2 (`linh-01-curious_take1.wav` @ 2.30s, Frame 55) ---
{
  const wavPath = resolveTakePath("linh-01-curious", 1);
  // Warm proximity + gentle upper-mid clarity for inquisitive Saigon phrasing
  const raw = readMonoFloat48k(
    wavPath,
    "highpass=f=85,equalizer=f=240:t=q:w=1.1:g=1.2,equalizer=f=3300:t=q:w=1.2:g=1.5",
  );
  // Expressive shaping:
  // 0.00..0.72s ("Khoan đã..."): intimate pondering (-1.5dB)
  // 0.74..1.90s: silent pondering pause around 3.45s glass-marble chime (1.15s in clip = 3.45s timeline)
  // 1.92..3.85s ("Nếu nguyên tử đặc kín như viên bi,"): warm curiosity (0.0dB -> +0.8dB)
  // 3.86..4.12s: clean natural comma pause
  // 4.13..6.70s ("làm sao hạt alpha xuyên qua được ta?"): rising inquisitive curiosity (+0.8dB -> +1.8dB)
  const shaped = applyExpressiveEnvelope(
    raw,
    [
      [0.0, -1.6],
      [0.35, -1.2],
      [0.72, -2.2],
      [1.92, -0.2],
      [3.75, 0.9],
      [4.15, 0.7],
      [5.6, 1.4],
      [6.45, 1.9],
      [6.7, 0.0],
    ],
    [
      [0.74, 1.9], // Clean pondering pause so 3.45s marble chime rings purely & mouth rests!
      [3.86, 4.12], // Clean comma pause
      [6.54, 6.72], // Clean tail
    ],
  );

  const s0 = Math.round(TIMING.tLinh1Start * SR);
  const [pL, pR] = panGains(-0.1);
  for (let i = 0; i < shaped.length && s0 + i < TOTAL_SAMPLES; i++) {
    linhSpeechMono[s0 + i] += shaped[i];
    dlgL[s0 + i] += shaped[i] * pL;
    dlgR[s0 + i] += shaped[i] * pR;
  }
  // Subtle natural pre-question micro-inhale right at 4.08s..4.20s (after marble chime, before "Nếu nguyên tử...")
  const microBuf = new Float32Array(TOTAL_SAMPLES);
  addMicroBreath(microBuf, 4.08, 0.12, 0.022, breathPrng, true);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    if (microBuf[i] !== 0) {
      dlgL[i] += microBuf[i] * pL;
      dlgR[i] += microBuf[i] * pR;
    }
  }
}

// --- Line 2: Alpha Shot 3 (`alpha-02-confident_take1.wav` @ 9.45s, Frame 227) ---
{
  const wavPath = resolveTakePath("alpha-02-confident", 1);
  const raw = readMonoFloat48k(
    wavPath,
    "highpass=f=95,equalizer=f=2800:t=q:w=1.2:g=1.4",
  );
  // 0.00..0.24s: playful chuckle [cười] (-1.2dB natural balance)
  // 0.25..0.38s: crisp pause
  // 0.39..0.94s: "Chuyện nhỏ!" (+0.7dB)
  // 0.95..1.12s: pause
  // 1.13..2.16s: "Để tui thử cho coi!" (+1.3dB eager launch energy)
  const shaped = applyExpressiveEnvelope(
    raw,
    [
      [0.0, -1.2],
      [0.22, -1.5],
      [0.4, 0.7],
      [0.92, 0.5],
      [1.15, 1.0],
      [1.95, 1.5],
      [2.16, 0.0],
    ],
    [
      [0.24, 0.38],
      [0.95, 1.12],
    ],
  );
  const s0 = Math.round(TIMING.tAlpha2Start * SR);
  const [pL, pR] = panGains(0.12);
  for (let i = 0; i < shaped.length && s0 + i < TOTAL_SAMPLES; i++) {
    alphaSpeechMono[s0 + i] += shaped[i];
    dlgL[s0 + i] += shaped[i] * pL;
    dlgR[s0 + i] += shaped[i] * pR;
  }
}

// --- Line 3: Alpha Shot 5 (`alpha-03-shocked_take1.wav` @ 14.58s, Frame 350) ---
{
  const wavPath = resolveTakePath("alpha-03-shocked", 1);
  // Pitch-preserving comedic startled energy boost: crisp transient punch + upper-mid presence
  const raw = readMonoFloat48k(
    wavPath,
    "highpass=f=100,equalizer=f=2950:t=q:w=1.15:g=2.2,acompressor=threshold=-20dB:ratio=2.4:attack=6:release=90:makeup=1.5dB",
  );
  const shaped = applyExpressiveEnvelope(
    raw,
    [
      [0.0, 1.6], // "Ủa trời?!" startled comedic pop!
      [0.48, 1.1],
      [0.75, 0.9], // "Cái gì vừa đẩy tui vậy?"
      [1.55, 1.5],
      [1.83, 0.0],
    ],
    [[0.53, 0.73]],
  );
  const s0 = Math.round(TIMING.tAlpha3Start * SR);
  const [pL, pR] = panGains(-0.14); // Rebounded toward left/camera!
  for (let i = 0; i < shaped.length && s0 + i < TOTAL_SAMPLES; i++) {
    alphaSpeechMono[s0 + i] += shaped[i];
    dlgL[s0 + i] += shaped[i] * pL;
    dlgR[s0 + i] += shaped[i] * pR;
  }
}

// --- Line 4: Linh Shot 6 (`linh-04-discovery_take2.wav` @ 17.25s, Frame 414) ---
{
  const wavPath = resolveTakePath("linh-04-discovery", 2);
  // Breathless excited Saigon discovery with warm airy sheen
  const raw = readMonoFloat48k(
    wavPath,
    "highpass=f=85,equalizer=f=3400:t=q:w=1.1:g=1.6,equalizer=f=5200:t=q:w=1.4:g=1.2",
  );
  const shaped = applyExpressiveEnvelope(
    raw,
    [
      [0.0, -0.4],
      [0.45, 0.6],
      [1.4, 0.9],
      [2.45, 1.5], // "...một bí mật bên trong nguyên tử!"
      [3.25, 1.7],
      [3.48, 0.0],
    ],
    [
      [0.0, 0.1],
      [3.3, 3.49],
    ],
  );
  const s0 = Math.round(TIMING.tLinh4Start * SR);
  const [pL, pR] = panGains(-0.06);
  for (let i = 0; i < shaped.length && s0 + i < TOTAL_SAMPLES; i++) {
    linhSpeechMono[s0 + i] += shaped[i];
    dlgL[s0 + i] += shaped[i] * pL;
    dlgR[s0 + i] += shaped[i] * pR;
  }
}

// Extract strict 24fps Lip-Sync from isolated character waveform ONLY
function computeStrict24FpsLipSync(charMonoBuffer, activeWindowsSec) {
  const stats = [];
  let maxRms = 0.001;

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const tCenter = (f + 0.5) / FPS;
    const inActiveWindow = activeWindowsSec.some(([t0, t1]) => tCenter >= t0 && tCenter <= t1);
    if (!inActiveWindow) {
      stats.push({ rms: 0, zcr: 0, active: false });
      continue;
    }

    const s0 = f * SAMPLES_PER_FRAME;
    const s1 = Math.min(charMonoBuffer.length, s0 + SAMPLES_PER_FRAME);
    let sumSq = 0;
    let zc = 0;
    let prev = charMonoBuffer[s0] || 0;
    for (let i = s0; i < s1; i++) {
      const v = charMonoBuffer[i];
      sumSq += v * v;
      if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) zc++;
      prev = v;
    }
    const rms = Math.sqrt(sumSq / (s1 - s0));
    const zcr = zc / (s1 - s0);
    if (rms > maxRms) maxRms = rms;
    stats.push({ rms, zcr, active: true });
  }

  // Gate strictly below -41 dBFS (~0.009 RMS) so silent frames are GUARANTEED open=0, viseme="rest"
  const silenceGateRms = 0.009;
  return stats.map((st) => {
    if (!st.active || st.rms < silenceGateRms) {
      return { open: 0, viseme: "rest" };
    }
    const rawOpen = Math.min(1, st.rms / (maxRms * 0.76));
    if (rawOpen < 0.11) {
      return { open: 0, viseme: "rest" };
    }
    let viseme = "o";
    if (rawOpen < 0.28) viseme = "m";
    else if (st.zcr > 0.115) viseme = "e";
    else if (rawOpen > 0.64) viseme = "a";
    else viseme = "o";
    return { open: Number(rawOpen.toFixed(3)), viseme };
  });
}

const LINH_LIPSYNC_24FPS = computeStrict24FpsLipSync(linhSpeechMono, [
  [TIMING.tLinh1Start, TIMING.tLinh1End],
  [TIMING.tLinh4Start, TIMING.tLinh4End],
]);

const ALPHA_LIPSYNC_24FPS = computeStrict24FpsLipSync(alphaSpeechMono, [
  [TIMING.tAlpha2Start, TIMING.tAlpha2End],
  [TIMING.tAlpha3Start, TIMING.tAlpha3End],
]);

// ============================================================================
// 4. ORIGINAL CINEMATIC ORCHESTRAL-ACOUSTIC SCIENCE ADVENTURE SCORE
//    (Zero pop/commercial synth loops! Bowed Cello, Felt Piano, Concert Harp,
//     Woodwind Pad, Sul-Ponticello String Tremolo, Complete Silence 13.79-14.25s,
//     Orchestral Timpani + Low Brass Hit, Soaring Chamber Strings + Celesta)
// ============================================================================
const rawMusL = new Float32Array(TOTAL_SAMPLES);
const rawMusR = new Float32Array(TOTAL_SAMPLES);

// Acoustic Instrument 1: Warm Bowed Solo Cello / Chamber Strings voice
function addBowedStringVoice(L, R, t0, dur, midi, amp, pan = 0, opts = {}) {
  const attack = opts.attack ?? Math.min(0.24, dur * 0.28);
  const release = opts.release ?? Math.min(0.32, dur * 0.32);
  const vibRate = opts.vibRate ?? 5.1;
  const vibDepth = opts.vibDepth ?? 0.0034;
  const brightness = opts.brightness ?? 1.0; // >1 brighter violin/ponticello, <1 warm cello

  const f0 = midiToHz(midi);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  const [pL, pR] = panGains(pan);

  let phase = 0;
  const maxHarm = Math.min(14, Math.floor(9500 / f0));
  // Precompute wooden body resonances (cello/viola body peaks ~215Hz, ~490Hz, ~1100Hz)
  const harmWeights = new Float32Array(maxHarm + 1);
  for (let h = 1; h <= maxHarm; h++) {
    const fh = f0 * h;
    const rolloff = Math.pow(h, -1.18 / brightness);
    const body1 = 1 + 0.45 * Math.exp(-Math.pow((fh - 220) / 85, 2));
    const body2 = 1 + 0.35 * Math.exp(-Math.pow((fh - 510) / 160, 2));
    harmWeights[h] = rolloff * body1 * body2 * (h % 2 === 1 ? 1.06 : 0.92);
  }

  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const attEnv = dt < attack ? 0.5 - 0.5 * Math.cos((Math.PI * dt) / attack) : 1.0;
    const relEnv = dt > dur - release ? 0.5 * (1 + Math.cos((Math.PI * (dt - (dur - release))) / release)) : 1.0;
    const swell = 0.88 + 0.12 * Math.sin((Math.PI * dt) / dur);
    const env = attEnv * relEnv * swell;

    const vibFade = Math.min(1, Math.max(0, (dt - 0.16) / 0.25));
    const instFreq = f0 * (1 + vibDepth * vibFade * Math.sin(2 * Math.PI * vibRate * dt));
    phase += (2 * Math.PI * instFreq) / SR;

    let sample = 0;
    for (let h = 1; h <= maxHarm; h++) {
      sample += harmWeights[h] * Math.sin(h * phase);
    }
    sample *= amp * env * 0.42;
    L[s0 + k] += sample * pL;
    R[s0 + k] += sample * pR;
  }
}

// Acoustic Instrument 2: Concert Harp Plucked Gut String
function addConcertHarpNote(L, R, t0, dur, midi, amp, pan = 0) {
  const f0 = midiToHz(midi);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  const [pL, pR] = panGains(pan);

  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.005);
    const decay1 = Math.exp(-dt * (2.3 / Math.max(0.5, dur * 0.65)));
    const decay2 = Math.exp(-dt * 7.5);
    const decay3 = Math.exp(-dt * 14.0);
    const decay4 = Math.exp(-dt * 22.0);
    const tailFade = dt > dur - 0.08 ? (dur - dt) / 0.08 : 1.0;

    const sig =
      (0.74 * Math.sin(2 * Math.PI * f0 * dt) * decay1 +
        0.18 * Math.sin(2 * Math.PI * f0 * 2.0005 * dt + 0.3) * decay2 +
        0.06 * Math.sin(2 * Math.PI * f0 * 3.0015 * dt + 0.7) * decay3 +
        0.02 * Math.sin(2 * Math.PI * f0 * 4.003 * dt) * decay4) *
      att *
      tailFade *
      amp;
    L[s0 + k] += sig * pL;
    R[s0 + k] += sig * pR;
  }
}

// Acoustic Instrument 3: Intimate Felt Piano (stiff-string inharmonicity + soft felt hammer)
function addFeltPianoNote(L, R, t0, dur, midi, amp, pan = 0) {
  const f0 = midiToHz(midi);
  const B = 0.00016; // Piano string stiffness coefficient
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  const [pL, pR] = panGains(pan);

  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.009);
    const rel = dt > dur - 0.12 ? 0.5 * (1 + Math.cos((Math.PI * (dt - (dur - 0.12))) / 0.12)) : 1.0;
    let sum = 0;
    for (let h = 1; h <= 6; h++) {
      const fh = f0 * h * Math.sqrt(1 + B * h * h);
      const hAmp = Math.pow(h, -1.65) * Math.exp(-dt * (1.4 + h * 1.9));
      // Slight unison string detuning for real acoustic piano warmth
      const beat = h <= 2 ? 0.5 * (Math.sin(2 * Math.PI * fh * dt) + Math.sin(2 * Math.PI * fh * 1.0007 * dt)) : Math.sin(2 * Math.PI * fh * dt);
      sum += hAmp * beat;
    }
    const sig = sum * att * rel * amp * 0.72;
    L[s0 + k] += sig * pL;
    R[s0 + k] += sig * pR;
  }
}

// Acoustic Instrument 4: Mysterious Alto-Flute / Clarinet Woodwind Pad (odd-harmonic hollow warmth)
function addWoodwindPad(L, R, t0, t1, midiNotes, amp) {
  const dur = Math.max(0.1, t1 - t0);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const s1 = Math.min(TOTAL_SAMPLES, Math.floor(t1 * SR));
  const freqs = midiNotes.map(midiToHz);

  for (let i = s0; i < s1; i++) {
    const dt = (i - s0) / SR;
    const att = Math.min(1, dt / Math.min(0.45, dur * 0.3));
    const rel = Math.min(1, (dur - dt) / Math.min(0.45, dur * 0.3));
    const env = (0.5 - 0.5 * Math.cos(Math.PI * att)) * (0.5 - 0.5 * Math.cos(Math.PI * rel));

    let sumL = 0;
    let sumR = 0;
    for (let n = 0; n < freqs.length; n++) {
      const f = freqs[n];
      const breathMod = 1 + 0.0022 * Math.sin(2 * Math.PI * (4.3 + n * 0.35) * dt);
      const w =
        0.72 * Math.sin(2 * Math.PI * f * breathMod * dt) +
        0.09 * Math.sin(2 * Math.PI * f * 2 * breathMod * dt) +
        0.26 * Math.sin(2 * Math.PI * f * 3 * breathMod * dt) +
        0.06 * Math.sin(2 * Math.PI * f * 5 * breathMod * dt);
      const pan = -0.35 + (0.7 * n) / Math.max(1, freqs.length - 1);
      const [pL, pR] = panGains(pan);
      sumL += w * pL;
      sumR += w * pR;
    }
    const scale = (amp * env) / Math.sqrt(freqs.length);
    L[i] += sumL * scale;
    R[i] += sumR * scale;
  }
}

// Acoustic Instrument 5: Orchestral Celesta (for Eureka Discovery in Shot 6)
function addCelestaNote(L, R, t0, dur, midi, amp, pan = 0) {
  const f0 = midiToHz(midi);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  const [pL, pR] = panGains(pan);

  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.004);
    const rel = dt > dur - 0.08 ? (dur - dt) / 0.08 : 1.0;
    // Pure wooden-resonated fundamental + delicate metal tine overtone at 2.756*f0
    const tine =
      0.82 * Math.sin(2 * Math.PI * f0 * dt) * Math.exp(-dt * 2.6) +
      0.14 * Math.sin(2 * Math.PI * f0 * 2.0 * dt) * Math.exp(-dt * 6.5) +
      0.16 * Math.sin(2 * Math.PI * f0 * 2.756 * dt) * Math.exp(-dt * 18.0);
    const sig = tine * att * rel * amp;
    L[s0 + k] += sig * pL;
    R[s0 + k] += sig * pR;
  }
}

// Acoustic Instrument 6: Warm Orchestral Pizzicato Cello/Bass (curious comic shock punctuation)
function addPizzicatoString(L, R, t0, dur, midi, amp, pan = 0) {
  const f0 = midiToHz(midi);
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.min(TOTAL_SAMPLES - s0, Math.floor(dur * SR));
  const [pL, pR] = panGains(pan);
  for (let k = 0; k < len; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.004);
    const body =
      0.78 * Math.sin(2 * Math.PI * f0 * dt) * Math.exp(-dt * 6.8) +
      0.22 * Math.sin(2 * Math.PI * f0 * 2 * dt) * Math.exp(-dt * 13.0) +
      0.08 * Math.sin(2 * Math.PI * f0 * 3 * dt) * Math.exp(-dt * 22.0);
    L[s0 + k] += body * att * amp * pL;
    R[s0 + k] += body * att * amp * pR;
  }
}

// --- SCORE CUE 1: Shot 1 (`0.00s - 2.17s`) Warm Sunlit Lab Opening Motif (Solo Cello + Harp + Felt Piano) ---
addBowedStringVoice(rawMusL, rawMusR, 0.06, 2.25, 50, 0.19, -0.22, { brightness: 0.85 }); // Cello D3
addBowedStringVoice(rawMusL, rawMusR, 0.45, 1.85, 57, 0.13, 0.18, { brightness: 0.9 }); // Viola A3
const openingHarpNotes = [
  [0.14, 62, -0.28], // D4
  [0.46, 69, -0.1],  // A4
  [0.80, 73, 0.12],  // C#5
  [1.16, 74, 0.26],  // D5
  [1.58, 69, 0.05],  // A4
];
for (const [t, m, p] of openingHarpNotes) {
  addConcertHarpNote(rawMusL, rawMusR, t, 1.45, m, 0.16, p);
}
addFeltPianoNote(rawMusL, rawMusR, 0.92, 1.5, 66, 0.13, 0.15); // F#4 warm third

// --- SCORE CUE 2: Shot 2 (`2.17s - 9.17s`) Mysterious Woodwind Pad + Intimate Piano/Harp Curiosity ---
// D Dorian mysterious scientific wonder (D3 - A3 - C4 - E4 - G4)
addWoodwindPad(rawMusL, rawMusR, 2.15, 6.2, [50, 57, 60, 64], 0.12);
addWoodwindPad(rawMusL, rawMusR, 6.05, 9.18, [52, 57, 62, 65], 0.13); // Shifts gently as question rises
addBowedStringVoice(rawMusL, rawMusR, 2.2, 4.1, 38, 0.13, -0.15, { brightness: 0.78 }); // Deep D2 cello pedal
addBowedStringVoice(rawMusL, rawMusR, 6.2, 2.95, 45, 0.14, -0.15, { brightness: 0.82 }); // A2 questioning dominant

// Delicate felt-piano & harp questioning droplets (leaving gentle space at 3.45s for glass-marble chime!)
const shot2Motif = [
  [2.32, 62, "piano", -0.2],
  [3.05, 64, "harp", 0.18],
  // 3.45s left sparse so marble lift chime sparkles clearly, echoed softly by harp at 3.72s:
  [3.72, 72, "harp", 0.25],
  [4.30, 65, "piano", -0.15],
  [5.05, 69, "harp", 0.2],
  [5.85, 67, "piano", -0.12],
  [6.55, 69, "piano", 0.14],
  [7.25, 72, "harp", -0.22],
  [7.95, 76, "harp", 0.24],
  [8.55, 74, "piano", 0.08], // Unresolved suspended questioning tone!
];
for (const [t, m, inst, pan] of shot2Motif) {
  if (inst === "piano") addFeltPianoNote(rawMusL, rawMusR, t, 1.35, m, 0.12, pan);
  else addConcertHarpNote(rawMusL, rawMusR, t, 1.25, m, 0.12, pan);
}

// --- SCORE CUE 3: Shot 3 (`9.17s - 12.00s`) Chamber Adventure Anticipation & Spirited Pizzicato ---
// Orchestral chamber scherzando (strings + harp + woodwind, ZERO pop synth!)
addWoodwindPad(rawMusL, rawMusR, 9.2, 11.98, [50, 57, 62, 67], 0.13);
const shot3Pizz = [
  [9.22, 50, -0.25],
  [9.62, 57, 0.2],
  [10.05, 62, -0.18],
  [10.48, 57, 0.18],
  [10.90, 64, -0.2],
  [11.28, 66, 0.22],
];
for (const [t, m, p] of shot3Pizz) {
  addPizzicatoString(rawMusL, rawMusR, t, 0.42, m, 0.15, p);
}
// Ascending concert harp glissando into Alpha's launch (`11.48s - 11.95s`)
const launchGliss = [62, 64, 66, 69, 71, 74, 76, 78];
launchGliss.forEach((m, idx) => {
  addConcertHarpNote(rawMusL, rawMusR, 11.48 + idx * 0.058, 0.65, m, 0.14, -0.35 + idx * 0.1);
});

// --- SCORE CUE 4: Shot 4 (`12.00s - 13.79s`) Tense Sul-Ponticello String Tremolo Riser -> COMPLETE SILENCE (`13.79s - 14.25s`) ---
{
  const s0 = Math.floor(TIMING.tTrackingTensionStart * SR);
  const s1 = Math.floor(TIMING.tSilenceStart * SR); // 13.79s sharp!
  const span = TIMING.tSilenceStart - TIMING.tTrackingTensionStart; // 1.79s
  const baseCluster = [62, 65, 68, 71].map(midiToHz); // Diminished tension cluster D4-F4-G#4-B4
  const phases = [0, 0.4, 1.1, 2.0];

  for (let i = s0; i < s1; i++) {
    const dt = (i - s0) / SR;
    const u = dt / span; // 0 -> 1
    // Rapid bowed tremolo (11 Hz -> 16 Hz bow strokes) swelling in intensity
    const tremoloRate = 11 + 5.5 * u;
    const bowStroke = 0.58 + 0.42 * Math.sin(2 * Math.PI * tremoloRate * dt);
    const pitchCreep = Math.pow(2, (1.5 * u * u) / 12); // Subtle 1.5-semitone tightening rise
    const crescendo = Math.min(1, dt / 0.12) * (0.42 + 0.78 * u * u);
    const cleanCutoff = u > 0.96 ? 0.5 * (1 + Math.cos((Math.PI * (u - 0.96)) / 0.04)) : 1.0;

    let sigL = 0;
    let sigR = 0;
    for (let v = 0; v < 4; v++) {
      const f = baseCluster[v] * pitchCreep;
      phases[v] += (2 * Math.PI * f) / SR;
      const ph = phases[v];
      // Sul-ponticello glassy upper harmonics
      const tone =
        0.55 * Math.sin(ph) +
        0.30 * Math.sin(2 * ph) +
        0.22 * Math.sin(3 * ph) +
        0.14 * Math.sin(4 * ph);
      if (v % 2 === 0) sigL += tone;
      else sigR += tone;
    }
    // Deep double-bass tension pedal rising underneath
    const bassF = midiToHz(38) * (1 + 0.04 * u);
    const bass = 0.22 * Math.sin(2 * Math.PI * bassF * dt) * crescendo * cleanCutoff;

    const gain = 0.13 * bowStroke * crescendo * cleanCutoff;
    rawMusL[i] += sigL * gain + bass;
    rawMusR[i] += sigR * gain + bass;
  }
  // 13.79s .. 14.25s = ZERO SAMPLES WRITTEN (enforced post-reverb too!)
}

// --- SCORE CUE 5: Shot 5 (`14.25s - 16.83s`) Deep Orchestral Timpani + Low-Brass Jolt & Curious Strings ---
{
  // Orchestral Timpani + Low-Brass hit right on Coulomb periapsis at 14.25s (Frame 342)
  const hitStart = Math.floor(TIMING.tCoulombDeflection * SR);
  const hitDur = 1.15;
  const hitLen = Math.floor(hitDur * SR);
  const timpaniModes = [1.0, 1.504, 1.978, 2.44]; // Authentic circular kettle-drum membrane modes
  const timpF0 = midiToHz(38); // D2 = 73.42 Hz

  for (let k = 0; k < hitLen && hitStart + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    // Timpani head pitch envelope (slight tension drop after mallet strike)
    const pitchEnv = 1 + 0.11 * Math.exp(-dt * 24);
    const malletAtt = Math.min(1, dt / 0.004);
    let timp = 0;
    timpaniModes.forEach((ratio, idx) => {
      timp +=
        Math.pow(idx + 1, -1.35) *
        Math.sin(2 * Math.PI * timpF0 * ratio * pitchEnv * dt) *
        Math.exp(-dt * (2.8 + idx * 2.4));
    });
    // Low French Horn + Trombone sforzando chord (D2 + A2 + F3 + Bb3 dramatic surprise!)
    const brassEnv = Math.min(1, dt / 0.028) * Math.exp(-dt * 3.2);
    const brassNotes = [38, 45, 53, 58].map(midiToHz);
    let brass = 0;
    for (const bf of brassNotes) {
      brass +=
        0.52 * Math.sin(2 * Math.PI * bf * dt) +
        0.31 * Math.sin(2 * Math.PI * bf * 2 * dt) +
        0.17 * Math.sin(2 * Math.PI * bf * 3 * dt);
    }
    const sample = timp * malletAtt * 0.28 + (brass / 4) * brassEnv * 0.22;
    rawMusL[hitStart + k] += sample * 0.96;
    rawMusR[hitStart + k] += sample * 1.04;
  }

  // Light quizzical pizzicato chamber strings under Alpha's stunned Saigon reaction (14.85s - 16.70s)
  const quizzicalPizz = [
    [14.92, 58, -0.25], // Bb3
    [15.38, 62, 0.22],  // D4
    [15.88, 64, -0.18], // E4
    [16.38, 69, 0.20],  // A4 leading directly into D-Major resolution in Shot 6!
  ];
  for (const [t, m, p] of quizzicalPizz) {
    addPizzicatoString(rawMusL, rawMusR, t, 0.45, m, 0.13, p);
  }
}

// --- SCORE CUE 6: Shot 6 (`16.85s - 21.00s`) Warm Soaring Chamber-Strings + Celesta Discovery Theme ---
{
  // Warm D Major add9 chamber strings blooming after the 17.00s ZnS flash, fading smoothly to 21.00s
  addBowedStringVoice(rawMusL, rawMusR, 17.02, 3.92, 50, 0.18, -0.28, { attack: 0.35, release: 0.85, brightness: 0.85 }); // Cello D3
  addBowedStringVoice(rawMusL, rawMusR, 17.05, 3.88, 57, 0.15, 0.24, { attack: 0.38, release: 0.85, brightness: 0.92 });  // Viola A3
  addBowedStringVoice(rawMusL, rawMusR, 17.10, 3.84, 66, 0.14, -0.16, { attack: 0.40, release: 0.85, brightness: 1.0 });  // Violin II F#4

  // Soaring Violin I lyrical Eureka countermelody: A4 -> B4 -> D5 -> F#5 (warm & inspiring!)
  addBowedStringVoice(rawMusL, rawMusR, 17.12, 0.95, 69, 0.15, 0.22, { attack: 0.22, release: 0.22, brightness: 1.08 }); // A4
  addBowedStringVoice(rawMusL, rawMusR, 17.98, 0.92, 71, 0.15, 0.22, { attack: 0.20, release: 0.22, brightness: 1.08 }); // B4
  addBowedStringVoice(rawMusL, rawMusR, 18.82, 2.10, 74, 0.17, 0.22, { attack: 0.26, release: 0.88, brightness: 1.1 });  // D5 sustained!

  // Crystalline Orchestral Celesta + Harp discovery arpeggio resolving to warm Dmaj9 chord
  const celestaDiscovery = [
    [17.16, 74, -0.22], // D5
    [17.52, 78, 0.22],  // F#5
    [17.88, 81, -0.18], // A5
    [18.28, 85, 0.25],  // C#6
    [18.68, 86, -0.12], // D6
    [19.18, 81, 0.18],  // A5
    [19.68, 78, -0.15], // F#5
    [20.08, 74, 0.0],   // D5 final bell bloom fading smoothly to 21.00s
  ];
  for (const [t, m, p] of celestaDiscovery) {
    const rem = Math.max(0.35, 20.92 - t);
    addCelestaNote(rawMusL, rawMusR, t, Math.min(1.45, rem), m, 0.14, p);
  }
  addFeltPianoNote(rawMusL, rawMusR, 19.65, 1.28, 62, 0.13, -0.08); // Warm D4 felt-piano resolution
  addConcertHarpNote(rawMusL, rawMusR, 19.68, 1.25, 69, 0.13, 0.1); // A4 harp harmonic
}

// Apply warm concert chamber reverb & strictly zero out the 13.79s..14.25s silence window + smooth 21.00s tail
const reverbedMusic = applyWarmChamberReverb(rawMusL, rawMusR, 0.26, [
  [TIMING.tSilenceStart, TIMING.tSilenceEnd],
]);
// Smooth 0.45s cosine fade-out to exact 0.0 at 21.00s (Frame 504)
{
  const fadeSamples = Math.floor(0.45 * SR);
  const startFade = TOTAL_SAMPLES - fadeSamples;
  for (let i = startFade; i < TOTAL_SAMPLES; i++) {
    const u = (i - startFade) / fadeSamples;
    const g = 0.5 * (1 + Math.cos(Math.PI * u));
    reverbedMusic.L[i] *= g;
    reverbedMusic.R[i] *= g;
  }
}

// ============================================================================
// 5. ACTION-SYNCHRONIZED ORGANIC FOLEY & PHYSICS SFX STEM (`foley-sfx-stem.wav`)
// ============================================================================
const sfxL = new Float32Array(TOTAL_SAMPLES);
const sfxR = new Float32Array(TOTAL_SAMPLES);
const foleyPrng = createPrng(0x7f4a7c15);

// Layer A: Subtle Sunlit Lab Room-Tone (Shots 1-2), Vacuum Containment Air (Shot 3-4a), Darkroom Air (Shot 6)
{
  const roomRawL = new Float32Array(TOTAL_SAMPLES);
  const roomRawR = new Float32Array(TOTAL_SAMPLES);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    roomRawL[i] = foleyPrng();
    roomRawR[i] = foleyPrng();
  }
  const warmAirL = biquadFilter(biquadFilter(roomRawL, "lowpass", 950, 0.7), "highpass", 120, 0.7);
  const warmAirR = biquadFilter(biquadFilter(roomRawR, "lowpass", 950, 0.7), "highpass", 120, 0.7);

  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const edgeFade = Math.min(1, t / 0.25) * Math.min(1, (TOTAL_DURATION_SEC - t) / 0.35);
    const inSubatomic = t >= TIMING.shot3StartSec && t < TIMING.tSilenceStart;
    // Gentle vacuum magnetic containment hum during subatomic sequence (Shot 3 -> 13.79s)
    const vacHum = inSubatomic
      ? 0.0085 * Math.sin(2 * Math.PI * 65.41 * t) + 0.0042 * Math.sin(2 * Math.PI * 130.81 * t)
      : 0;
    const airLevel = t < TIMING.shot3StartSec ? 0.0055 : t >= TIMING.shot6StartSec ? 0.0038 : 0.003;
    sfxL[i] += (warmAirL[i] * airLevel + vacHum) * edgeFade;
    sfxR[i] += (warmAirR[i] * airLevel + vacHum * 0.96) * edgeFade;
  }
}

// Layer B: Shot 1 (`0.30s, 0.78s, 1.26s, 1.72s`) — 4 Organic Wooden-Floor Footsteps + Lab Coat Fabric Rustle
TIMING.footstepTimesSec.forEach((tStep, idx) => {
  const dur = 0.24;
  const n = Math.floor(dur * SR);
  const stepNoise = new Float32Array(n);
  const clothNoise = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    stepNoise[k] = foleyPrng();
    clothNoise[k] = foleyPrng();
  }
  // Wooden floor grain band + cotton lab-coat rustle band
  const woodGrain = biquadFilter(stepNoise, "bandpass", 420 + (idx % 2) * 35, 1.8);
  const soleScuff = biquadFilter(stepNoise, "bandpass", 1350, 2.2);
  const coatRustle = biquadFilter(clothNoise, "bandpass", 2450 + (idx % 2) * 180, 1.5);

  const s0 = Math.floor(tStep * SR);
  const pan = -0.24 + idx * 0.055; // Walking naturally toward the center-left lab bench
  const [pL, pR] = panGains(pan);

  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    // Heel contact (t=0) + soft ball-of-foot roll (t=38ms)
    const heelEnv = Math.min(1, dt / 0.003) * Math.exp(-dt * 42);
    const toeDt = Math.max(0, dt - 0.038);
    const toeEnv = dt >= 0.038 ? Math.min(1, toeDt / 0.004) * Math.exp(-toeDt * 34) : 0;
    // Warm wooden floor low resonance (112 Hz & 178 Hz)
    const woodBody =
      0.52 * Math.sin(2 * Math.PI * (114 - dt * 180) * dt) * heelEnv +
      0.28 * Math.sin(2 * Math.PI * 176 * toeDt) * toeEnv;
    const grain = woodGrain[k] * (0.45 * heelEnv + 0.32 * toeEnv) + soleScuff[k] * 0.14 * toeEnv;
    // Soft cotton lab-coat rustle trailing each stride
    const rustleEnv = Math.sin(Math.PI * Math.min(1, dt / 0.21));
    const rustle = coatRustle[k] * rustleEnv * 0.055;

    const val = (woodBody + grain) * 0.16 + rustle;
    sfxL[s0 + k] += val * pL;
    sfxR[s0 + k] += val * pR;
  }
});

// Layer C: Shot 2 (`3.45s`, Frame 83) — Delicate Glass Marble Lift Clink / Crystalline Glint
{
  const s0 = Math.floor(TIMING.tMarbleLiftChime * SR);
  const dur = 0.52;
  const n = Math.floor(dur * SR);
  const [pL, pR] = panGains(-0.08);
  // Soda-lime solid glass sphere high-Q modal frequencies
  const glassModes = [
    [2794, 1.0, 11.5],
    [4265, 0.52, 16.0],
    [5980, 0.26, 22.0],
  ];
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.0015);
    // Tiny fingernail/wood bench release micro-click + pure glass sphere ring
    const click = dt < 0.008 ? foleyPrng() * 0.12 * Math.exp(-dt * 420) : 0;
    let ring = 0;
    for (const [f, a, dec] of glassModes) {
      ring += a * Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * dec);
    }
    const val = (click + ring * 0.14) * att;
    sfxL[s0 + k] += val * pL;
    sfxR[s0 + k] += val * pR;
  }
}

// Layer D: Shot 3a (`9.17s - 9.55s`) — Vacuum Chamber Optical Dive Transition Whoosh & Lens Hum
{
  const dur = TIMING.tOpticalDiveEnd - TIMING.tOpticalDiveStart; // 0.38s + gentle 0.14s tail
  const fullDur = dur + 0.14;
  const n = Math.floor(fullDur * SR);
  const airRaw = new Float32Array(n);
  for (let k = 0; k < n; k++) airRaw[k] = foleyPrng();
  const silkyAir = biquadFilter(biquadFilter(airRaw, "lowpass", 1600, 0.85), "highpass", 180, 0.7);

  const s0 = Math.floor(TIMING.tOpticalDiveStart * SR);
  let lensPhase = 0;
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const u = Math.min(1, dt / fullDur);
    const env = Math.sin(Math.PI * Math.pow(u, 0.75));
    // Smooth optical macro-to-micro zoom hum descending smoothly into vacuum scale (310 Hz -> 98 Hz)
    const fZoom = 310 * Math.pow(0.32, u);
    lensPhase += (2 * Math.PI * fZoom) / SR;
    const zoomHum = (0.68 * Math.sin(lensPhase) + 0.32 * Math.sin(2 * lensPhase)) * 0.13;
    const whoosh = silkyAir[k] * 0.22;
    const [pL, pR] = panGains(-0.35 + 0.7 * u);
    const val = (zoomHum + whoosh) * env;
    sfxL[s0 + k] += val * pL;
    sfxR[s0 + k] += val * pR;
  }
}

// Layer E: Shot 3b (`11.55s - 12.05s`) — Airy Kinetic Launch Whoosh & Metamorphosis Shimmer
{
  const dur = TIMING.tLaunchEnd - TIMING.tLaunchStart; // 0.50s
  const n = Math.floor(dur * SR);
  const jetRaw = new Float32Array(n);
  for (let k = 0; k < n; k++) jetRaw[k] = foleyPrng();
  const kineticAir = biquadFilter(biquadFilter(jetRaw, "lowpass", 2800, 0.9), "highpass", 260, 0.8);

  const s0 = Math.floor(TIMING.tLaunchStart * SR);
  let ionPhase = 0;
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const env = Math.sin(Math.PI * Math.pow(u, 0.68));
    // Clean aerodynamic rush + subtle crystalline He2+ metamorphosis harmonic shimmer
    const shimmerFreq = 520 + 460 * u;
    ionPhase += (2 * Math.PI * shimmerFreq) / SR;
    const ionShimmer =
      (0.55 * Math.sin(ionPhase) + 0.3 * Math.sin(1.5 * ionPhase) + 0.15 * Math.sin(2 * ionPhase)) *
      0.085 *
      env;
    const rush = kineticAir[k] * 0.26 * env;
    const [pL, pR] = panGains(-0.42 + 0.82 * u);
    sfxL[s0 + k] += (rush + ionShimmer) * pL;
    sfxR[s0 + k] += (rush + ionShimmer) * pR;
  }
}

// Layer F: Shot 4a (`12.00s - 13.79s`) — Subatomic Kinetic Slipstream + Electrostatic Proximity Tension
//          Followed by COMPLETE DRAMATIC SILENCE (`13.79s - 14.25s`, 0.46s)
{
  const dur = TIMING.tTrackingTensionEnd - TIMING.tTrackingTensionStart; // 1.79s
  const n = Math.floor(dur * SR);
  const slipRaw = new Float32Array(n);
  for (let k = 0; k < n; k++) slipRaw[k] = foleyPrng();
  const slipAir = biquadFilter(slipRaw, "bandpass", 680, 1.4);

  const s0 = Math.floor(TIMING.tTrackingTensionStart * SR);
  let fieldPhase = 0;
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const stopWindow = u > 0.96 ? 0.5 * (1 + Math.cos((Math.PI * (u - 0.96)) / 0.04)) : 1.0;
    const fField = 73.42 * (1 + 0.55 * u * u);
    fieldPhase += (2 * Math.PI * fField) / SR;
    const fieldHum = 0.055 * u * Math.sin(fieldPhase);
    const air = slipAir[k] * 0.065 * (0.4 + 0.6 * u);
    const val = (fieldHum + air) * stopWindow;
    sfxL[s0 + k] += val * 0.95;
    sfxR[s0 + k] += val * 1.05;
  }
}

// Layer G: Shot 5 (`14.25s`, Frame 342) — Deep Electrostatic Field Wave Resonance on >135° Coulomb Deflection
//          (Physics-authentic inverse-square electromagnetic repulsion pulse — ZERO cartoon boing!)
{
  const s0 = Math.floor(TIMING.tCoulombDeflection * SR);
  const dur = 0.88;
  const n = Math.floor(dur * SR);
  const whipRaw = new Float32Array(n);
  for (let k = 0; k < n; k++) whipRaw[k] = foleyPrng();
  const directionalAir = biquadFilter(whipRaw, "bandpass", 920, 1.5);

  let subPhase = 0;
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.005);
    // Deep chest-resonant electrostatic field wave (smooth monotonic 108Hz -> 49Hz pressure pulse)
    const fSub = 49 + 59 * Math.exp(-dt * 11.5);
    subPhase += (2 * Math.PI * fSub) / SR;
    const subWave = 0.42 * Math.sin(subPhase) * Math.exp(-dt * 5.2);

    // Pure harmonic magnetic-flux chord resonance (D3 + A3 + E4 clean phase-coherent ring, NO pitch wobble!)
    const fluxResonance =
      (0.16 * Math.sin(2 * Math.PI * 146.83 * dt) * Math.exp(-dt * 6.5) +
        0.11 * Math.sin(2 * Math.PI * 220.0 * dt) * Math.exp(-dt * 8.0) +
        0.07 * Math.sin(2 * Math.PI * 329.63 * dt) * Math.exp(-dt * 10.5)) *
      att;

    // Crisp kinetic >135° deflection air whip (first 240ms panning sharply right-to-left)
    const whipEnv = Math.exp(-dt * 13.5) * att;
    const whip = directionalAir[k] * 0.28 * whipEnv;
    const [pL, pR] = panGains(0.32 - 0.72 * Math.min(1, dt / 0.28));

    sfxL[s0 + k] += (subWave + fluxResonance) * 0.96 + whip * pL;
    sfxR[s0 + k] += (subWave + fluxResonance) * 1.04 + whip * pR;
  }
}

// Layer H: Shot 6 (`17.00s` ZnS Scintillation Crystal Spark + `17.09s` Soft Startled Breath)
{
  // 1. Delicate crystalline ZnS scintillation ping at 17.00s (Frame 408)
  const s0 = Math.floor(TIMING.tZnsFlash * SR);
  const dur = 1.15;
  const n = Math.floor(dur * SR);
  const [pL, pR] = panGains(0.14);
  // High crystalline ZnS fluorescence partials (D7, A7, F#8 delicate scientific ping)
  const crystalPartials = [
    [2349.32, 0.58, 4.8],
    [3520.0, 0.36, 7.2],
    [5919.91, 0.18, 12.5],
  ];
  for (let k = 0; k < n && s0 + k < TOTAL_SAMPLES; k++) {
    const dt = k / SR;
    const att = Math.min(1, dt / 0.002);
    let spark = 0;
    for (const [f, a, dec] of crystalPartials) {
      spark += a * Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * dec);
    }
    const val = spark * att * 0.2;
    sfxL[s0 + k] += val * pL;
    sfxR[s0 + k] += val * pR;
  }

  // 2. Soft startled breath at 17.09s..17.22s (right after ZnS spark, before Linh's 17.25s discovery!)
  const gaspMono = new Float32Array(TOTAL_SAMPLES);
  addMicroBreath(gaspMono, TIMING.tStartledBreath, 0.13, 0.075, foleyPrng, true);
  const [bL, bR] = panGains(-0.06);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    if (gaspMono[i] !== 0) {
      sfxL[i] += gaspMono[i] * bL;
      sfxR[i] += gaspMono[i] * bR;
    }
  }
}

// Strictly enforce COMPLETE DRAMATIC SILENCE (`13.79s - 14.25s`) on BOTH dialogue and foley stems too!
enforceExactSilenceWindow(dlgL, dlgR, TIMING.tSilenceStart, TIMING.tSilenceEnd, 0.015);
enforceExactSilenceWindow(sfxL, sfxR, TIMING.tSilenceStart, TIMING.tSilenceEnd, 0.022);

// ============================================================================
// 6. DECK-MIX SIDECHAIN DUCKING + -4.5dB @ 2.5kHz CARVE & -14.0 LUFS EBU R128 CALIBRATION
// ============================================================================
const publicPhaseCDir = path.join(PROJECT_ROOT, "public", "audio", "bai-21-phase-c");
const outPhaseCStemsDir = path.join(PROJECT_ROOT, "out", "bai-21-phase-c", "stems");
fs.mkdirSync(publicPhaseCDir, { recursive: true });
fs.mkdirSync(outPhaseCStemsDir, { recursive: true });

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "phase-c-audio-"));
const tmpRawDlg = path.join(tmpDir, "raw-dlg.wav");
const tmpNormDlg = path.join(tmpDir, "norm-dlg.wav");
const tmpRawMus = path.join(tmpDir, "raw-mus.wav");
const tmpDuckedMus = path.join(tmpDir, "ducked-mus.wav");
const tmpCalibMix = path.join(tmpDir, "calib-mix.wav");

writeStereoWav16(tmpRawDlg, dlgL, dlgR);
writeStereoWav16(tmpRawMus, reverbedMusic.L, reverbedMusic.R);

// Clean linear speech anchor for sidechain key
{
  const dlgStats = measureEbuR128(tmpRawDlg);
  const preGainDb = Number.isFinite(dlgStats.integratedLufs) ? -15.2 - dlgStats.integratedLufs : 3.0;
  const g = dbToLin(preGainDb);
  const scaledL = new Float32Array(TOTAL_SAMPLES);
  const scaledR = new Float32Array(TOTAL_SAMPLES);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    scaledL[i] = softLimitSample(dlgL[i] * g, 0.85);
    scaledR[i] = softLimitSample(dlgR[i] * g, 0.85);
  }
  enforceExactSilenceWindow(scaledL, scaledR, TIMING.tSilenceStart, TIMING.tSilenceEnd, 0.01);
  writeStereoWav16(tmpNormDlg, scaledL, scaledR);
}

// Apply deck-mix -4.5dB @ 2.5kHz carve + 8:1 sidechain compression keyed from dialogue
execFileSync(FFMPEG, [
  "-y",
  "-v",
  "error",
  "-i",
  tmpRawMus,
  "-i",
  tmpNormDlg,
  "-filter_complex",
  "[0:a]equalizer=f=2500:t=q:w=1.0:g=-4.5,volume=0.84[m_carved];[m_carved][1:a]sidechaincompress=threshold=0.022:ratio=8:attack=20:release=400:makeup=1.0[m_duck]",
  "-map",
  "[m_duck]",
  "-ar",
  String(SR),
  "-ac",
  "2",
  "-c:a",
  "pcm_s16le",
  tmpDuckedMus,
]);

const baseDlg = readStereoFloat48k(tmpNormDlg, TOTAL_SAMPLES);
const baseMus = readStereoFloat48k(tmpDuckedMus, TOTAL_SAMPLES);

// Re-enforce exact zero silence in [13.79s, 14.25s) and smooth 21.00s end after FFmpeg filters
enforceExactSilenceWindow(baseDlg.L, baseDlg.R, TIMING.tSilenceStart, TIMING.tSilenceEnd, 0.01);
enforceExactSilenceWindow(baseMus.L, baseMus.R, TIMING.tSilenceStart, TIMING.tSilenceEnd, 0.02);

// Calibrate linear stem bus gain iteratively so full-master-mix.wav hits -14.0 LUFS EBU R128
// while keeping stems 100% phase-coherent and additive (dialogue + music + foley == master)!
let masterLinearScale = 1.0;
for (let pass = 0; pass < 4; pass++) {
  const testL = new Float32Array(TOTAL_SAMPLES);
  const testR = new Float32Array(TOTAL_SAMPLES);
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const sumL = (baseDlg.L[i] * 1.0 + baseMus.L[i] * 0.92 + sfxL[i] * 0.95) * masterLinearScale;
    const sumR = (baseDlg.R[i] * 1.0 + baseMus.R[i] * 0.92 + sfxR[i] * 0.95) * masterLinearScale;
    testL[i] = softLimitSample(sumL, 0.87); // True peak ceiling ~ -1.2 dBTP
    testR[i] = softLimitSample(sumR, 0.87);
  }
  writeStereoWav16(tmpCalibMix, testL, testR);
  const stats = measureEbuR128(tmpCalibMix);
  const errLu = -14.0 - stats.integratedLufs;
  if (Math.abs(errLu) <= 0.06) break;
  masterLinearScale *= dbToLin(errLu);
}

// Build final calibrated sample-exact stems & mixes (all 1,008,000 stereo samples = 21.000s @ 48kHz)
const finalDlgL = new Float32Array(TOTAL_SAMPLES);
const finalDlgR = new Float32Array(TOTAL_SAMPLES);
const finalMusL = new Float32Array(TOTAL_SAMPLES);
const finalMusR = new Float32Array(TOTAL_SAMPLES);
const finalSfxL = new Float32Array(TOTAL_SAMPLES);
const finalSfxR = new Float32Array(TOTAL_SAMPLES);
const finalMasterL = new Float32Array(TOTAL_SAMPLES);
const finalMasterR = new Float32Array(TOTAL_SAMPLES);
const finalNoMusicL = new Float32Array(TOTAL_SAMPLES);
const finalNoMusicR = new Float32Array(TOTAL_SAMPLES);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  finalDlgL[i] = softLimitSample(baseDlg.L[i] * 1.0 * masterLinearScale, 0.87);
  finalDlgR[i] = softLimitSample(baseDlg.R[i] * 1.0 * masterLinearScale, 0.87);

  finalMusL[i] = softLimitSample(baseMus.L[i] * 0.92 * masterLinearScale, 0.87);
  finalMusR[i] = softLimitSample(baseMus.R[i] * 0.92 * masterLinearScale, 0.87);

  finalSfxL[i] = softLimitSample(sfxL[i] * 0.95 * masterLinearScale, 0.87);
  finalSfxR[i] = softLimitSample(sfxR[i] * 0.95 * masterLinearScale, 0.87);

  finalNoMusicL[i] = softLimitSample(finalDlgL[i] + finalSfxL[i], 0.87);
  finalNoMusicR[i] = softLimitSample(finalDlgR[i] + finalSfxR[i], 0.87);

  finalMasterL[i] = softLimitSample(finalDlgL[i] + finalMusL[i] + finalSfxL[i], 0.87);
  finalMasterR[i] = softLimitSample(finalDlgR[i] + finalMusR[i] + finalSfxR[i], 0.87);
}

// Final strict guarantee of zero digital silence across [13.80s, 14.248s] on all deliverables
const silenceCheckStart = Math.floor(13.8 * SR);
const silenceCheckEnd = Math.floor(14.248 * SR);
for (let i = silenceCheckStart; i < silenceCheckEnd; i++) {
  finalDlgL[i] = 0; finalDlgR[i] = 0;
  finalMusL[i] = 0; finalMusR[i] = 0;
  finalSfxL[i] = 0; finalSfxR[i] = 0;
  finalNoMusicL[i] = 0; finalNoMusicR[i] = 0;
  finalMasterL[i] = 0; finalMasterR[i] = 0;
}

const deliverables = [
  ["dialogue-stem.wav", finalDlgL, finalDlgR],
  ["adventure-music-stem.wav", finalMusL, finalMusR],
  ["foley-sfx-stem.wav", finalSfxL, finalSfxR],
  ["full-master-mix.wav", finalMasterL, finalMasterR],
  ["no-music-dialogue-eval.wav", finalNoMusicL, finalNoMusicR],
];

for (const [filename, bufL, bufR] of deliverables) {
  const pubPath = path.join(publicPhaseCDir, filename);
  const stemCopyPath = path.join(outPhaseCStemsDir, filename);
  writeStereoWav16(pubPath, bufL, bufR, SR);
  fs.copyFileSync(pubPath, stemCopyPath);
}

fs.rmSync(tmpDir, { recursive: true, force: true });

// ============================================================================
// 7. CLEAN THEATRICAL PHRASE-LEVEL SUBTITLES & TYPESCRIPT MODULE GENERATION
// ============================================================================
const PHASE_C_SUBTITLES = [
  {
    startFrame: 56,
    endFrame: 76,
    text: "Khoan đã...",
    speaker: "Linh",
  },
  {
    startFrame: 101,
    endFrame: 150,
    text: "Nếu nguyên tử đặc kín như viên bi,",
    speaker: "Linh",
  },
  {
    startFrame: 154,
    endFrame: 216,
    text: "làm sao hạt alpha xuyên qua được ta?",
    speaker: "Linh",
  },
  {
    startFrame: 227,
    endFrame: 279,
    text: "Chuyện nhỏ! Để tui thử cho coi!",
    speaker: "Alpha",
  },
  {
    startFrame: 350,
    endFrame: 395,
    text: "Ủa trời?! Cái gì vừa đẩy tui vậy?",
    speaker: "Alpha",
  },
  {
    startFrame: 414,
    endFrame: 498,
    text: "Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!",
    speaker: "Linh",
  },
];

const PHASE_C_TIMING_EXPORT = {
  ...TIMING,
  shots: [
    { id: "SB-01", label: "Establishing Walk to Bench", startFrame: 0, endFrame: 52, startSec: 0.0, endSec: 2.17 },
    { id: "SB-02", label: "OTS Marble Comparison & Curious Question", startFrame: 52, endFrame: 220, startSec: 2.17, endSec: 9.17 },
    { id: "SB-03", label: "Macro-to-Micro Push-In, Alpha Wave, Coil & Launch", startFrame: 220, endFrame: 288, startSec: 9.17, endSec: 12.0 },
    { id: "SB-04", label: "Subatomic Tracking + Pre-Deflection Silence", startFrame: 288, endFrame: 342, startSec: 12.0, endSec: 14.25 },
    { id: "SB-05", label: "Coulomb Deflection >135 deg + Alpha Comedic Shock", startFrame: 342, endFrame: 404, startSec: 14.25, endSec: 16.83 },
    { id: "SB-06", label: "Darkroom ECU ZnS Flash, Startle & Eureka!", startFrame: 404, endFrame: 504, startSec: 16.83, endSec: 21.0 },
  ],
  audioPaths: {
    dialogueStem: "audio/bai-21-phase-c/dialogue-stem.wav",
    adventureMusicStem: "audio/bai-21-phase-c/adventure-music-stem.wav",
    foleySfxStem: "audio/bai-21-phase-c/foley-sfx-stem.wav",
    fullMasterMix: "audio/bai-21-phase-c/full-master-mix.wav",
    noMusicDialogueEval: "audio/bai-21-phase-c/no-music-dialogue-eval.wav",
  },
};

const phaseCLessonDir = path.join(PROJECT_ROOT, "src", "lessons", "bai-21-phase-c");
fs.mkdirSync(phaseCLessonDir, { recursive: true });
const tsOutPath = path.join(phaseCLessonDir, "phase-c-audio-data.ts");

const tsSource = `// AUTO-GENERATED BY scripts/build-phase-c-audio.mjs — DO NOT EDIT MANUALLY
// Phase C Master 24fps Timing, Isolated Character Lip-Sync (504 frames), and Theatrical Subtitles

export type VisemeCode = "rest" | "m" | "e" | "a" | "o";

export type LipSyncFrame24Fps = {
  readonly open: number;
  readonly viseme: VisemeCode;
};

export type PhaseCSubtitle = {
  readonly startFrame: number;
  readonly endFrame: number;
  readonly text: string;
  readonly speaker: "Linh" | "Alpha";
};

export const PHASE_C_TIMING = ${JSON.stringify(PHASE_C_TIMING_EXPORT, null, 2)} as const;

export const LINH_LIPSYNC_24FPS: readonly LipSyncFrame24Fps[] = ${JSON.stringify(LINH_LIPSYNC_24FPS)};

export const ALPHA_LIPSYNC_24FPS: readonly LipSyncFrame24Fps[] = ${JSON.stringify(ALPHA_LIPSYNC_24FPS)};

export const PHASE_C_SUBTITLES: readonly PhaseCSubtitle[] = ${JSON.stringify(PHASE_C_SUBTITLES, null, 2)};
`;

fs.writeFileSync(tsOutPath, tsSource, "utf8");

// ============================================================================
// 8. EBU R128 LOUDNESS & QA SUMMARY REPORT
// ============================================================================
console.log("=== PHASE C AUDIO MASTERING & QA REPORT (24 FPS / 504 FRAMES / 21.00s) ===");
for (const [filename] of deliverables) {
  const p = path.join(publicPhaseCDir, filename);
  const m = measureEbuR128(p);
  console.log(
    `  ${filename.padEnd(28)} | I = ${String(m.integratedLufs.toFixed(2)).padStart(6)} LUFS | LRA = ${String(m.lraLu.toFixed(2)).padStart(5)} LU | Peak = ${String(m.truePeakDbtp.toFixed(2)).padStart(6)} dBTP`,
  );
}

const linhActiveCount = LINH_LIPSYNC_24FPS.filter((f) => f.open > 0).length;
const alphaActiveCount = ALPHA_LIPSYNC_24FPS.filter((f) => f.open > 0).length;
console.log(
  `  Lip-Sync 24fps Frames        | total=${LINH_LIPSYNC_24FPS.length} | Linh active=${linhActiveCount}/504 | Alpha active=${alphaActiveCount}/504`,
);
console.log(`  TypeScript Data              | ${tsOutPath}`);
