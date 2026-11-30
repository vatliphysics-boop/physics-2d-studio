#!/usr/bin/env node
/**
 * Physics Animation Studio — 7-Layer Cinematic Audio & Stem Mastering Engine (Bài 21)
 * Áp dụng chuẩn kỹ thuật từ các Skills:
 *  - deck-mix: bố cục timeline theo giọng đọc thực, sidechain ducking + cắt tần 2.5kHz (-4.5dB) dưới lời thoại, xuất Stems WAV đồng bộ 0s, chuẩn hóa EBU R128 (-14 LUFS).
 *  - animate: tổng hợp nhạc nền phiêu lưu khoa học biến thiên theo 5 cung bậc cảm xúc (Tò mò -> Hào hứng -> Hồi hộp + Khoảng lặng -> Bất ngờ -> Khám phá).
 *  - ffmpeg: trích xuất biên độ khẩu hình (Lip-sync 30fps) riêng cho từng nhân vật (Linh & Alpha) và đo kiểm EBU R128.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SR = 48000;
const FPS = 30;

function resolveBin(name) {
  const p = path.join(os.homedir(), ".local", "bin", name);
  return fs.existsSync(p) ? p : name;
}

const FFMPEG = resolveBin("ffmpeg");

function writeStereoWav(filePath, left, right, sampleRate = SR) {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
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

function readMonoFloat48k(wavPath) {
  const pcm = execFileSync(
    FFMPEG,
    ["-v", "error", "-i", wavPath, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  const n = Math.floor(pcm.length / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = pcm.readInt16LE(i * 2) / 32768;
  }
  return out;
}

function extractVisemeTrackFromSamples(samples, totalFrames, startFrame) {
  const spf = Math.floor(SR / FPS);
  const clipFrames = Math.ceil(samples.length / spf);
  let maxRms = 0.001;
  const stats = [];

  for (let f = 0; f < clipFrames; f++) {
    const s0 = f * spf;
    const s1 = Math.min(samples.length, s0 + spf);
    if (s1 <= s0) {
      stats.push({ rms: 0, zcr: 0 });
      continue;
    }
    let sumSq = 0;
    let zc = 0;
    let prev = samples[s0];
    for (let i = s0; i < s1; i++) {
      const v = samples[i];
      sumSq += v * v;
      if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) zc++;
      prev = v;
    }
    const rms = Math.sqrt(sumSq / (s1 - s0));
    const zcr = zc / (s1 - s0);
    if (rms > maxRms) maxRms = rms;
    stats.push({ rms, zcr });
  }

  const result = [];
  for (let f = 0; f < clipFrames; f++) {
    const targetF = startFrame + f;
    if (targetF < 0 || targetF >= totalFrames) continue;
    const st = stats[f];
    const open = Math.min(1, st.rms / (maxRms * 0.78));
    let viseme = "rest";
    if (open > 0.12) {
      if (open < 0.28) viseme = "m";
      else if (st.zcr > 0.12) viseme = "e";
      else if (open > 0.66) viseme = "a";
      else viseme = "o";
    }
    result.push({ frame: targetF, open: Number(open.toFixed(3)), viseme });
  }
  return result;
}

function buildWordCaptions(text, startSec, durationSec, speakerPrefix) {
  const words = text.split(/\s+/).filter(Boolean);
  const startMs = Math.round(startSec * 1000);
  const durMs = Math.round(durationSec * 1000);
  const totalWeight = Math.max(
    1,
    words.reduce((acc, w) => acc + w.length + (/[.,?!…]/.test(w) ? 3 : 0), 0),
  );

  const captions = [];
  let cursor = startMs;
  words.forEach((word, idx) => {
    const wWeight = word.length + (/[.,?!…]/.test(w => w) ? 0 : 0) + (/[.,?!…]/.test(word) ? 3 : 0);
    const wDur = Math.round((wWeight / totalWeight) * durMs);
    const end = idx === words.length - 1 ? startMs + durMs : Math.min(startMs + durMs, cursor + Math.max(65, wDur));
    captions.push({
      speaker: speakerPrefix,
      text: idx === 0 ? word : ` ${word}`,
      startMs: cursor,
      endMs: end,
      timestampMs: Math.round((cursor + end) / 2),
      confidence: 1,
      pageBreakAfter: idx === words.length - 1,
    });
    cursor = end;
  });
  return captions;
}

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Helper cộng nốt nhạc vào buffer stereo
function addPluck(L, R, t0, freq, dur, amp, pan = 0) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const len = Math.floor(dur * SR);
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len && i0 + k < L.length; k++) {
    const dt = k / SR;
    const env = Math.min(1, dt / 0.006) * Math.exp(-dt * (4.2 / dur));
    const sig =
      (0.68 * Math.sin(2 * Math.PI * freq * dt) +
        0.22 * Math.sin(2 * Math.PI * freq * 2.0 * dt) * Math.exp(-dt * 8) +
        0.10 * Math.sin(2 * Math.PI * freq * 3.0 * dt) * Math.exp(-dt * 12)) *
      amp *
      env;
    L[i0 + k] += sig * panL;
    R[i0 + k] += sig * panR;
  }
}

function addPadChord(L, R, t0, t1, midiNotes, amp) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(L.length, Math.floor(t1 * SR));
  const dur = Math.max(0.1, t1 - t0);
  const freqs = midiNotes.map(midiToHz);
  for (let i = i0; i < i1; i++) {
    const dt = (i - i0) / SR;
    const fadeIn = Math.min(1, dt / Math.min(0.35, dur * 0.25));
    const fadeOut = Math.min(1, (dur - dt) / Math.min(0.4, dur * 0.28));
    const env = fadeIn * fadeOut;
    let sumL = 0;
    let sumR = 0;
    for (let n = 0; n < freqs.length; n++) {
      const f = freqs[n];
      const chorus = 0.002 * Math.sin(2 * Math.PI * (0.8 + n * 0.3) * dt);
      sumL += Math.sin(2 * Math.PI * f * (1 + chorus) * dt);
      sumR += Math.sin(2 * Math.PI * f * (1 - chorus) * dt + 0.25);
    }
    const scale = (amp * env) / freqs.length;
    L[i] += sumL * scale;
    R[i] += sumR * scale;
  }
}

const projectRoot = process.cwd();
const audioRoot = path.join(projectRoot, "public", "audio", "bai-21-cau-truc-hat-nhan");
const reportPath = path.join(audioRoot, "takes-report.json");

if (!fs.existsSync(reportPath)) {
  console.error(`Chưa có takes-report.json tại ${reportPath}. Hãy chạy scripts/direct-voices-bai21.py trước.`);
  process.exit(1);
}

const takesReport = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const byId = Object.fromEntries(takesReport.map((item) => [item.id, item]));

const narrator = byId["narrator-00-intro"];
const linh1 = byId["linh-01-curious"];
const alpha2 = byId["alpha-02-confident"];
const alpha3 = byId["alpha-03-shocked"];
const linh4 = byId["linh-04-discovery"];

// === BỐ CỤC NHỊP ĐIỆU CẢM XÚC ĐỘNG THEO THỜI LƯỢNG THOẠI THỰC TẾ (~19.8s) ===
const tNarratorStart = 0.15;
const tNarratorEnd = tNarratorStart + narrator.durationSec;

// Cảnh 1 (Tò mò): Linh suy tư bên mô hình viên bi đặc & buồng tán xạ
const tAct1Start = 0.0;
const tLinh1Start = Number((tNarratorEnd + 0.18).toFixed(3));
const tLinh1End = Number((tLinh1Start + linh1.durationSec).toFixed(3));

// Chuyển cảnh mượt Zoom xuyên vào mạng tinh thể Lá Vàng (Au) -> Cảnh 2 (Hào hứng): Alpha xuất hiện
const tDiveTransition = Number((tLinh1End + 0.12).toFixed(3));
const tAct2Start = Number((tDiveTransition + 0.24).toFixed(3));
const tAlpha2Start = Number((tAct2Start + 0.12).toFixed(3));
const tAlpha2End = Number((tAlpha2Start + alpha2.durationSec).toFixed(3));

// Cảnh 3 (Hồi hộp + KHOẢNG LẶNG TRƯỚC BẤT NGỜ): Alpha phóng vút tới tâm nguyên tử Vàng
const tLaunchStart = Number((tAlpha2End + 0.08).toFixed(3));
const tSilenceStart = Number((tLaunchStart + 0.78).toFixed(3));
// 0.40 giây khoảng lặng chân không căng thẳng tột độ ngay trước cú va chạm trường điện!
const tImpactShock = Number((tSilenceStart + 0.40).toFixed(3));

// Cảnh 4 (Bất ngờ): Hạt Alpha bị lực đẩy Coulomb hạt nhân (+Ze) hất lệch ngược > 130 độ!
const tAlpha3Start = Number((tImpactShock + 0.28).toFixed(3));
const tAlpha3End = Number((tAlpha3Start + alpha3.durationSec).toFixed(3));

// Cảnh 5 (Khám phá kiến thức): Hạt nhân +Ze lộ diện giữa khoảng không rỗng khổng lồ & Linh reo vui!
const tDiscoveryReveal = Number((tAlpha3End + 0.18).toFixed(3));
const tLinh4Start = Number((tDiscoveryReveal + 0.18).toFixed(3));
const tLinh4End = Number((tLinh4Start + linh4.durationSec).toFixed(3));

const totalDurationSec = Number(Math.ceil((tLinh4End + 0.55) * 10) / 10);
const totalFrames = Math.round(totalDurationSec * FPS);
const totalSamples = Math.round(totalDurationSec * SR);

console.log(`=== TIMELINE BÀI 21 (${totalDurationSec}s / ${totalFrames} frames) ===`);
console.log(`  [00] Dẫn chuyện : ${tNarratorStart.toFixed(2)}s -> ${tNarratorEnd.toFixed(2)}s`);
console.log(`  [01] Linh (Tò mò): ${tLinh1Start.toFixed(2)}s -> ${tLinh1End.toFixed(2)}s`);
console.log(`  [02] Alpha (Tự tin): ${tAlpha2Start.toFixed(2)}s -> ${tAlpha2End.toFixed(2)}s`);
console.log(`  [--] Khoảng lặng hồi hộp: ${tSilenceStart.toFixed(2)}s -> ${tImpactShock.toFixed(2)}s (0.42s SILENCE)`);
console.log(`  [!!] Cú bật ngược Alpha : ${tImpactShock.toFixed(2)}s`);
console.log(`  [03] Alpha (Bất ngờ): ${tAlpha3Start.toFixed(2)}s -> ${tAlpha3End.toFixed(2)}s`);
console.log(`  [04] Linh (Khám phá): ${tLinh4Start.toFixed(2)}s -> ${tLinh4End.toFixed(2)}s`);

// === TRỘN LỚP 1 + LỚP 2: DIALOGUE & NARRATION STEM (48kHz) ===
const dlgL = new Float32Array(totalSamples);
const dlgR = new Float32Array(totalSamples);

const linhLipSync = Array.from({ length: totalFrames }, () => ({ open: 0, viseme: "rest" }));
const alphaLipSync = Array.from({ length: totalFrames }, () => ({ open: 0, viseme: "rest" }));

const scheduledLines = [
  { meta: narrator, startSec: tNarratorStart, pan: 0.0 },
  { meta: linh1, startSec: tLinh1Start, pan: -0.12 },
  { meta: alpha2, startSec: tAlpha2Start, pan: 0.12 },
  { meta: alpha3, startSec: tAlpha3Start, pan: 0.15 },
  { meta: linh4, startSec: tLinh4Start, pan: -0.08 },
];

const allCaptions = [];
const lineTimelineEntries = [];

for (const item of scheduledLines) {
  const wavAbs = path.join(projectRoot, "public", item.meta.selectedFile);
  const mono = readMonoFloat48k(wavAbs);
  const startSample = Math.round(item.startSec * SR);
  const startFrame = Math.round(item.startSec * FPS);
  const durationFrames = Math.ceil((mono.length / SR) * FPS);
  const panL = Math.cos(((item.pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((item.pan + 1) * Math.PI) / 4);

  for (let i = 0; i < mono.length && startSample + i < totalSamples; i++) {
    dlgL[startSample + i] += mono[i] * panL;
    dlgR[startSample + i] += mono[i] * panR;
  }

  const visemes = extractVisemeTrackFromSamples(mono, totalFrames, startFrame);
  if (item.meta.role === "linh") {
    for (const v of visemes) linhLipSync[v.frame] = { open: v.open, viseme: v.viseme };
  } else if (item.meta.role === "alpha") {
    for (const v of visemes) alphaLipSync[v.frame] = { open: v.open, viseme: v.viseme };
  }

  allCaptions.push(
    ...buildWordCaptions(
      item.meta.captionText,
      item.startSec,
      mono.length / SR,
      item.meta.speakerLabel,
    ),
  );

  lineTimelineEntries.push({
    id: item.meta.id,
    role: item.meta.role,
    speakerLabel: item.meta.speakerLabel,
    voice: item.meta.voice,
    selectedSource: item.meta.selectedSource,
    selectedTake: item.meta.selectedTake,
    audioSrc: item.meta.selectedFile,
    captionText: item.meta.captionText,
    startSec: item.startSec,
    endSec: Number((item.startSec + mono.length / SR).toFixed(3)),
    startFrame,
    durationFrames,
  });
}

// === TỔNG HỢP LỚP 3: NHẠC NỀN PHIÊU LƯU KHOA HỌC BIẾN THIÊN 5 CẢM XÚC + AUTO DUCKING ===
const musL = new Float32Array(totalSamples);
const musR = new Float32Array(totalSamples);

// Chương 1 — TÒ MÒ (D Dorian huyền bí: D4-F4-A4-C5-E5 celesta pizzicato)
addPadChord(musL, musR, 0.0, tDiveTransition, [50, 57, 60, 64], 0.16);
const curiousNotes = [62, 65, 69, 72, 76, 72, 69, 65, 64, 67, 71, 74];
let ct = 0.25;
let ci = 0;
while (ct < tDiveTransition - 0.15) {
  addPluck(
    musL,
    musR,
    ct,
    midiToHz(curiousNotes[ci % curiousNotes.length]),
    0.45,
    0.16,
    (ci % 2 === 0 ? -1 : 1) * 0.35,
  );
  ct += 0.48;
  ci++;
}

// Chương 2 — HÀO HỨNG & TINH NGHỊCH (Nhịp nhanh 128 BPM, bass nảy & synth marimba tươi sáng)
addPadChord(musL, musR, tAct2Start, tLaunchStart, [50, 57, 62, 66], 0.18);
const playfulNotes = [62, 66, 69, 74, 73, 69, 66, 69];
let pt = tAct2Start;
let pi = 0;
while (pt < tLaunchStart) {
  addPluck(musL, musR, pt, midiToHz(playfulNotes[pi % playfulNotes.length]), 0.24, 0.22, ((pi % 3) - 1) * 0.4);
  if (pi % 2 === 0) {
    addPluck(musL, musR, pt, midiToHz(pi % 4 === 0 ? 38 : 45), 0.28, 0.24, 0);
  }
  pt += 0.23;
  pi++;
}

// Chương 3 — HỒI HỘP TĂNG TỐC -> NGẮT HẲN TẠO KHOẢNG LẶNG TRƯỚC CÚ BẤT NGỜ!
{
  const i0 = Math.floor(tLaunchStart * SR);
  const i1 = Math.floor(tSilenceStart * SR);
  const span = Math.max(0.1, tSilenceStart - tLaunchStart);
  for (let i = i0; i < i1 && i < totalSamples; i++) {
    const u = (i - i0) / (SR * span);
    const dt = (i - i0) / SR;
    const sweepFreq = 190 * Math.pow(3.6, u);
    const pulse = 0.55 + 0.45 * Math.sin(2 * Math.PI * (8 + 14 * u) * dt);
    const amp = 0.24 * u * pulse * Math.min(1, (1 - u) * 18); // Cắt cực gọn ngay tại tSilenceStart!
    const s = Math.sin(2 * Math.PI * sweepFreq * dt) * amp;
    musL[i] += s * 0.95;
    musR[i] += s * 1.05;
  }
  // LƯU Ý ĐẠO DIỄN: Từ tSilenceStart -> tImpactShock (0.42s) musL & musR = 0 TUYỆT ĐỐI (KHOẢNG LẶNG ĐIỆN ẢNH!)
}

// Chương 4 — BẤT NGỜ (Staccato kịch tính sau cú bật ngược của Alpha)
addPadChord(musL, musR, tImpactShock + 0.04, tDiscoveryReveal - 0.1, [46, 53, 58, 64], 0.20);
const shockStabs = [tImpactShock + 0.05, tImpactShock + 0.65, tImpactShock + 1.35];
for (const st of shockStabs) {
  if (st < tDiscoveryReveal - 0.15) {
    addPluck(musL, musR, st, midiToHz(58), 0.35, 0.24, -0.3);
    addPluck(musL, musR, st + 0.04, midiToHz(64), 0.35, 0.22, 0.3);
  }
}

// Chương 5 — KHÁM PHÁ KIẾN THỨC (D Major 9 / Gmaj7 bừng sáng truyền cảm hứng khoa học!)
addPadChord(musL, musR, tDiscoveryReveal, totalDurationSec, [50, 57, 62, 66, 73], 0.24);
const wonderArp = [62, 66, 69, 73, 74, 78, 81, 78, 74, 73];
let wt = tDiscoveryReveal + 0.08;
let wi = 0;
while (wt < totalDurationSec - 0.35) {
  addPluck(
    musL,
    musR,
    wt,
    midiToHz(wonderArp[wi % wonderArp.length]),
    0.52,
    0.20,
    Math.sin(wi * 0.9) * 0.45,
  );
  wt += 0.28;
  wi++;
}

// === TỔNG HỢP LỚP 4 + 5 + 6 + 7: AMBIENCE + MOTION + SHOCK + DISCOVERY SFX STEM ===
const sfxL = new Float32Array(totalSamples);
const sfxR = new Float32Array(totalSamples);

let prng = 0x9e3779b9;
const nextNoise = () => {
  prng = (Math.imul(prng, 1664525) + 1013904223) >>> 0;
  return (prng / 4294967296) * 2 - 1;
};

// Lớp 4: Âm thanh môi trường phòng thí nghiệm & buồng chân không hạt nhân (tự hạ lặng trong khoảng Silence!)
for (let i = 0; i < totalSamples; i++) {
  const t = i / SR;
  const inPreShockSilence = t >= tSilenceStart && t < tImpactShock;
  const silenceDuck = inPreShockSilence ? 0.06 : 1.0;
  const inSubatomic = t >= tDiveTransition && t < tDiscoveryReveal;
  const hum = inSubatomic
    ? 0.018 * Math.sin(2 * Math.PI * 82.4 * t) + 0.009 * Math.sin(2 * Math.PI * 164.8 * t)
    : 0.012 * Math.sin(2 * Math.PI * 100 * t);
  const air = 0.0045 * nextNoise();
  const fadeEdges = Math.min(1, t / 0.4) * Math.min(1, (totalDurationSec - t) / 0.5);
  sfxL[i] += (hum + air) * silenceDuck * fadeEdges;
  sfxR[i] += (hum * 0.95 - air) * silenceDuck * fadeEdges;
}

// Lớp 5a: Hiệu ứng chuyển động Zoom xuyên vào mạng nguyên tử Vàng (tDiveTransition)
{
  const dur = 0.58;
  const i0 = Math.floor(tDiveTransition * SR);
  const len = Math.floor(dur * SR);
  for (let k = 0; k < len && i0 + k < totalSamples; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const env = Math.sin(u * Math.PI);
    const sweep = Math.sin(2 * Math.PI * (260 + 680 * u * u) * dt) * 0.22;
    const whoosh = nextNoise() * 0.16 * env;
    const pan = -0.6 + 1.2 * u;
    sfxL[i0 + k] += (sweep + whoosh) * env * (0.5 - pan * 0.4);
    sfxR[i0 + k] += (sweep + whoosh) * env * (0.5 + pan * 0.4);
  }
}

// Lớp 5b: Hiệu ứng chuyển động Hạt Alpha bứt tốc phóng đi (tLaunchStart)
{
  const dur = 0.85;
  const i0 = Math.floor(tLaunchStart * SR);
  const len = Math.floor(dur * SR);
  for (let k = 0; k < len && i0 + k < totalSamples; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const env = Math.min(1, dt / 0.04) * (1 - u * 0.65);
    const jet = Math.sin(2 * Math.PI * (180 + 920 * u) * dt) * 0.24;
    const plasma = nextNoise() * 0.14;
    const pan = -0.75 + 1.35 * u;
    sfxL[i0 + k] += (jet + plasma) * env * Math.max(0.1, 0.5 - pan * 0.45);
    sfxR[i0 + k] += (jet + plasma) * env * Math.max(0.1, 0.5 + pan * 0.45);
  }
}

// Lớp 6: HIỆU ỨNG BẤT NGỜ — Va chạm lực đẩy tĩnh điện Coulomb & Bật ngược 135 độ (tImpactShock)
{
  const dur = 0.95;
  const i0 = Math.floor(tImpactShock * SR);
  const len = Math.floor(dur * SR);
  for (let k = 0; k < len && i0 + k < totalSamples; k++) {
    const dt = k / SR;
    // Cú dội trường điện sub-bass + tia hồ quang kim loại + tiếng xoáy văng ngược
    const subImpact = 0.58 * Math.sin(2 * Math.PI * (155 * Math.exp(-dt * 9) + 46) * dt) * Math.exp(-dt * 6.5);
    const zap = 0.34 * Math.sin(2 * Math.PI * (1680 - 1100 * Math.min(1, dt * 3.2)) * dt) * Math.exp(-dt * 11);
    const ricochet = 0.25 * Math.sin(2 * Math.PI * (920 + 260 * Math.sin(dt * 55)) * dt) * Math.exp(-dt * 4.5);
    const burst = dt < 0.05 ? nextNoise() * 0.32 * Math.exp(-dt * 45) : 0;
    const val = subImpact + zap + ricochet + burst;
    sfxL[i0 + k] += val * 0.92;
    sfxR[i0 + k] += val * 1.0;
  }
}

// Lớp 7: HIỆU ỨNG KHÁM PHÁ KIẾN THỨC — Hạt nhân +Ze bừng sáng lộ diện (tDiscoveryReveal)
{
  const chimeFreqs = [587.33, 880.0, 1108.73, 1479.98, 1760.0]; // D5 - A5 - C#6 - F#6 - A6
  chimeFreqs.forEach((f, idx) => {
    addPluck(sfxL, sfxR, tDiscoveryReveal + idx * 0.055, f, 1.45, 0.24, (idx - 2) * 0.25);
  });
}

// === XUẤT RAW STEMS VÀ ÁP DỤNG SIDECHAIN DUCKING + 2.5kHz CARVE BẰNG FFMPEG (CHUẨN DECK-MIX) ===
const stemsPublicDir = path.join(audioRoot, "stems");
const exportOutDir = path.join(projectRoot, "out", "bai-21-cau-truc-hat-nhan");
fs.mkdirSync(stemsPublicDir, { recursive: true });
fs.mkdirSync(exportOutDir, { recursive: true });

const rawDialogueWav = path.join(stemsPublicDir, "_raw_dialogue.wav");
const rawMusicWav = path.join(stemsPublicDir, "_raw_music.wav");
const sfxStemWav = path.join(stemsPublicDir, "sfx-stem.wav");
const dialogueStemWav = path.join(stemsPublicDir, "dialogue-stem.wav");
const musicDuckedStemWav = path.join(stemsPublicDir, "music-stem.wav");
const masterMixWav = path.join(stemsPublicDir, "master-mix.wav");

writeStereoWav(rawDialogueWav, dlgL, dlgR, SR);
writeStereoWav(rawMusicWav, musL, musR, SR);
writeStereoWav(sfxStemWav, sfxL, sfxR, SR);

// Chuẩn hóa nhẹ lời thoại rõ nét (-15 LUFS) làm chuẩn điều khiển Sidechain
execFileSync(FFMPEG, [
  "-y",
  "-v",
  "error",
  "-i",
  rawDialogueWav,
  "-af",
  "loudnorm=I=-15:TP=-1.5:LRA=9",
  "-ar",
  String(SR),
  "-ac",
  "2",
  "-c:a",
  "pcm_s16le",
  dialogueStemWav,
]);

// Tự động giảm nhạc nền khi nhân vật nói (Sidechain Compression 8:1 + Carve -4.5dB @ 2.5kHz theo deck-mix!)
execFileSync(FFMPEG, [
  "-y",
  "-v",
  "error",
  "-i",
  rawMusicWav,
  "-i",
  dialogueStemWav,
  "-filter_complex",
  "[0:a]equalizer=f=2500:t=q:w=1.0:g=-4.5,volume=0.88[m_eq];[m_eq][1:a]sidechaincompress=threshold=0.025:ratio=8:attack=20:release=380:makeup=1.0[m_ducked]",
  "-map",
  "[m_ducked]",
  "-ar",
  String(SR),
  "-ac",
  "2",
  "-c:a",
  "pcm_s16le",
  musicDuckedStemWav,
]);

// Trộn bản Master Mix tổng thể và đo kiểm EBU R128
execFileSync(FFMPEG, [
  "-y",
  "-v",
  "error",
  "-i",
  dialogueStemWav,
  "-i",
  musicDuckedStemWav,
  "-i",
  sfxStemWav,
  "-filter_complex",
  "[0:a][1:a][2:a]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.89[out]",
  "-map",
  "[out]",
  "-ar",
  String(SR),
  "-ac",
  "2",
  "-c:a",
  "pcm_s16le",
  masterMixWav,
]);

const ebuRes = spawnSync(
  FFMPEG,
  ["-hide_banner", "-nostats", "-i", masterMixWav, "-af", "ebur128=peak=true", "-f", "null", "-"],
  { encoding: "utf8" },
);
const ebuStderr = ebuRes.stderr || "";
const summaryBlock = ebuStderr.slice(ebuStderr.lastIndexOf("Summary:"));
const lufsMatch = /I:\s*(-?[\d.]+)\s*LUFS/.exec(summaryBlock);
const tpMatch = /Peak:\s*(-?[\d.]+)\s*dBFS/.exec(summaryBlock);

fs.rmSync(rawDialogueWav, { force: true });
fs.rmSync(rawMusicWav, { force: true });

// Copy 3 file WAV riêng ra thư mục nghiệm thu out/bai-21-cau-truc-hat-nhan/
fs.copyFileSync(dialogueStemWav, path.join(exportOutDir, "bai21-loi-thoai-rieng.wav"));
fs.copyFileSync(musicDuckedStemWav, path.join(exportOutDir, "bai21-nhac-nen-rieng.wav"));
fs.copyFileSync(sfxStemWav, path.join(exportOutDir, "bai21-hieu-ung-rieng.wav"));

// Xuất dữ liệu TypeScript đồng bộ cho Remotion Composition Bài 21
const lessonSrcDir = path.join(projectRoot, "src", "lessons", "bai-21-cau-truc-hat-nhan");
fs.mkdirSync(lessonSrcDir, { recursive: true });

const tsData = `// AUTO-GENERATED BY scripts/build-cinematic-stems-bai21.mjs — DO NOT EDIT MANUALLY
import type { Caption } from "@remotion/captions";

export type VisemeCode = "rest" | "m" | "e" | "a" | "o";

export type Bai21Caption = Caption & {
  readonly speaker: string;
};

export const BAI21_TIMING = {
  fps: ${FPS},
  totalDurationSec: ${totalDurationSec},
  totalFrames: ${totalFrames},
  tNarratorStart: ${tNarratorStart},
  tNarratorEnd: ${tNarratorEnd},
  tAct1Start: ${tAct1Start},
  tLinh1Start: ${tLinh1Start},
  tLinh1End: ${tLinh1End},
  tDiveTransition: ${tDiveTransition},
  tAct2Start: ${tAct2Start},
  tAlpha2Start: ${tAlpha2Start},
  tAlpha2End: ${tAlpha2End},
  tLaunchStart: ${tLaunchStart},
  tSilenceStart: ${tSilenceStart},
  tImpactShock: ${tImpactShock},
  tAlpha3Start: ${tAlpha3Start},
  tAlpha3End: ${tAlpha3End},
  tDiscoveryReveal: ${tDiscoveryReveal},
  tLinh4Start: ${tLinh4Start},
  tLinh4End: ${tLinh4End},
  frameDiveTransition: ${Math.round(tDiveTransition * FPS)},
  frameAct2Start: ${Math.round(tAct2Start * FPS)},
  frameLaunchStart: ${Math.round(tLaunchStart * FPS)},
  frameSilenceStart: ${Math.round(tSilenceStart * FPS)},
  frameImpactShock: ${Math.round(tImpactShock * FPS)},
  frameAlpha3Start: ${Math.round(tAlpha3Start * FPS)},
  frameDiscoveryReveal: ${Math.round(tDiscoveryReveal * FPS)},
  frameLinh4Start: ${Math.round(tLinh4Start * FPS)},
} as const;

export const BAI21_VOICE_LINES = ${JSON.stringify(lineTimelineEntries, null, 2)} as const;

export const BAI21_CAPTIONS: readonly Bai21Caption[] = ${JSON.stringify(allCaptions, null, 2)};

export const LINH_LIPSYNC: readonly { readonly open: number; readonly viseme: VisemeCode }[] = ${JSON.stringify(linhLipSync)};

export const ALPHA_LIPSYNC: readonly { readonly open: number; readonly viseme: VisemeCode }[] = ${JSON.stringify(alphaLipSync)};
`;

fs.writeFileSync(path.join(lessonSrcDir, "timeline-data.ts"), tsData, "utf8");

console.log(`=== HOÀN TẤT TRỘN 7 LỚP ÂM THANH & XUẤT STEMS WAV ===`);
console.log(`  Integrated Loudness: ${lufsMatch ? lufsMatch[1] : "N/A"} LUFS | True Peak: ${tpMatch ? tpMatch[1] : "N/A"} dBTP`);
console.log(`  1. WAV Lời thoại riêng : out/bai-21-cau-truc-hat-nhan/bai21-loi-thoai-rieng.wav`);
console.log(`  2. WAV Nhạc nền riêng  : out/bai-21-cau-truc-hat-nhan/bai21-nhac-nen-rieng.wav`);
console.log(`  3. WAV Hiệu ứng riêng  : out/bai-21-cau-truc-hat-nhan/bai21-hieu-ung-rieng.wav`);
