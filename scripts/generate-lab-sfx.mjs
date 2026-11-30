#!/usr/bin/env node
/**
 * Physics 2D Animation Studio — Procedural Lab Sound Effects Synthesizer
 * Tạo hiệu ứng âm thanh phòng thí nghiệm Vật lí (100% cục bộ, miễn phí, bản quyền sạch).
 */
import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;

function writeStereoWav(filePath, durationSec, sampleFn) {
  const numSamples = Math.floor(SAMPLE_RATE * durationSec);
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = numSamples * numChannels * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * numChannels * bytesPerSample, 28);
  buffer.writeUInt16LE(numChannels * bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let seed = 0x12345678;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };

  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    const [l, r] = sampleFn(t, durationSec, nextRand);
    const clampL = Math.max(-1, Math.min(1, l));
    const clampR = Math.max(-1, Math.min(1, r));
    buffer.writeInt16LE(Math.round(clampL * 32767), 44 + i * 4);
    buffer.writeInt16LE(Math.round(clampR * 32767), 44 + i * 4 + 2);
  }

  fs.writeFileSync(filePath, buffer);
}

const sfxDir = path.join(process.cwd(), "public", "sfx");
fs.mkdirSync(sfxDir, { recursive: true });

// 1. Âm nền phòng thí nghiệm ấm nhẹ (subtle room tone + nhạc nền khoa học dịu nhẹ)
writeStereoWav(path.join(sfxDir, "lab-ambience.wav"), 10.5, (t, dur, rand) => {
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, (dur - t) / 1.0);
  const env = fadeIn * fadeOut;

  // Warm C-major9 / Fmaj7 gentle Rhodes-like pad (very soft under dialogue)
  const chord =
    0.032 * Math.sin(2 * Math.PI * 261.63 * t) +
    0.024 * Math.sin(2 * Math.PI * 329.63 * t) +
    0.022 * Math.sin(2 * Math.PI * 392.0 * t) +
    0.016 * Math.sin(2 * Math.PI * 493.88 * t + 0.3 * Math.sin(2 * Math.PI * 1.5 * t));
  const air = 0.004 * rand();
  return [(chord + air) * env, (chord * 0.96 - air) * env];
});

// 2. Tiếng bật công tắc / đẩy thanh nam châm thí nghiệm
writeStereoWav(path.join(sfxDir, "switch-click.wav"), 0.28, (t, _dur, rand) => {
  const click1 = t < 0.035 ? Math.exp(-t * 140) * (0.55 * Math.sin(2 * Math.PI * 1450 * t) + 0.35 * rand()) : 0;
  const click2 =
    t >= 0.045 && t < 0.12
      ? Math.exp(-(t - 0.045) * 95) * (0.42 * Math.sin(2 * Math.PI * 2180 * (t - 0.045)) + 0.2 * rand())
      : 0;
  const val = click1 + click2;
  return [val, val * 0.92];
});

// 3. Tiếng xung từ thông & tia sóng dao động ký bừng sáng
writeStereoWav(path.join(sfxDir, "oscilloscope-chime.wav"), 1.8, (t) => {
  const env = Math.exp(-t * 2.6) * Math.min(1, t / 0.015);
  const sweepFreq = 440 + 440 * Math.min(1, t / 0.18);
  const ping =
    0.22 * Math.sin(2 * Math.PI * sweepFreq * t) +
    0.16 * Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t * 3.8) +
    0.12 * Math.sin(2 * Math.PI * 1760.0 * t) * Math.exp(-t * 5.0);
  const hum = 0.06 * Math.sin(2 * Math.PI * 110 * t) * Math.exp(-t * 1.4);
  return [(ping + hum) * env, (ping * 0.94 + hum) * env];
});

console.log("[SFX DONE] Đã tạo hiệu ứng âm thanh phòng thí nghiệm tại public/sfx/");
