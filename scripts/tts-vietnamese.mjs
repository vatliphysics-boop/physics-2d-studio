#!/usr/bin/env node
/**
 * Physics 2D Animation Studio — Vietnamese TTS & Lip-Sync Pipeline
 * Ưu tiên giọng miền Nam miễn phí (vi-VN-HoaiMyNeural) qua edge-tts,
 * tự động fallback sang giọng hệ thống macOS (say -v Linh) nếu mất mạng.
 * Xuất kèm:
 *  - File âm thanh MP3 chuẩn 44.1kHz trong public/audio/<lessonId>/
 *  - Phụ đề chuẩn Caption[] (@remotion/captions)
 *  - Biên độ khẩu hình (Lip-sync RMS + ZCR 30fps) đồng bộ từng khung hình!
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VOICES = {
  "minh-anh": {
    edgeVoice: "vi-VN-HoaiMyNeural",
    rate: "+5%",
    pitch: "+2Hz",
    label: "Minh Anh (Nữ sinh lớp 12 - Giọng miền Nam)",
  },
  "co-thao": {
    edgeVoice: "vi-VN-HoaiMyNeural",
    rate: "-2%",
    pitch: "+0Hz",
    label: "Cô Thảo (Giáo viên Vật lí - Giọng miền Nam)",
  },
  "gia-huy": {
    edgeVoice: "vi-VN-NamMinhNeural",
    rate: "+3%",
    pitch: "+0Hz",
    label: "Gia Huy (Nam sinh lớp 12)",
  },
};

function resolveBinary(name) {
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

const EDGE_TTS = resolveBinary("edge-tts");
const PIPER_BIN = resolveBinary("piper");
const FFMPEG = resolveBinary("ffmpeg");
const FFPROBE = resolveBinary("ffprobe");
const PIPER_SOUTHERN_MODEL = path.join(
  os.homedir(),
  ".local",
  "share",
  "piper-voices",
  "vi_VN-25hours_single-low.onnx",
);

function parseSrtTimeToMs(timeStr) {
  const cleaned = timeStr.trim().replace(".", ",");
  const [hms, msStr = "0"] = cleaned.split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return ((h * 3600 + m * 60 + s) * 1000) + Number(msStr.padEnd(3, "0").slice(0, 3));
}

function parseSrtToCaptions(srtText, offsetMs = 0, fullTextFallback = "", durationMs = 2000) {
  const blocks = srtText
    .replace(/\r\n/g, "\n")
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  const captions = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx === -1) continue;
    const [startRaw, endRaw] = lines[timeLineIdx].split("-->");
    const startMs = parseSrtTimeToMs(startRaw) + offsetMs;
    const endMs = parseSrtTimeToMs(endRaw) + offsetMs;
    const rawContent = lines.slice(timeLineIdx + 1).join(" ").trim();
    if (!rawContent) continue;

    // Split phrase into word-level Caption items for smooth Studio caption highlighting
    const words = rawContent.split(/\s+/).filter(Boolean);
    const span = Math.max(100, endMs - startMs);
    const totalChars = Math.max(1, words.reduce((acc, w) => acc + w.length, 0));
    let cursor = startMs;
    words.forEach((word, idx) => {
      const wDur = Math.round((word.length / totalChars) * span);
      const wEnd = idx === words.length - 1 ? endMs : Math.min(endMs, cursor + Math.max(60, wDur));
      captions.push({
        text: captions.length === 0 && idx === 0 ? word : ` ${word}`,
        startMs: cursor,
        endMs: wEnd,
        timestampMs: Math.round((cursor + wEnd) / 2),
        confidence: 1,
      });
      cursor = wEnd;
    });
  }

  if (captions.length === 0 && fullTextFallback) {
    const words = fullTextFallback.split(/\s+/).filter(Boolean);
    const step = Math.floor(durationMs / Math.max(1, words.length));
    words.forEach((word, idx) => {
      const s = offsetMs + idx * step;
      const e = idx === words.length - 1 ? offsetMs + durationMs : s + step;
      captions.push({
        text: idx === 0 ? word : ` ${word}`,
        startMs: s,
        endMs: e,
        timestampMs: Math.round((s + e) / 2),
        confidence: 1,
      });
    });
  }
  return captions;
}

function getAudioDurationSec(filePath) {
  const out = execFileSync(
    FFPROBE,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8" },
  ).trim();
  return Number(out);
}

function extractVisemeFrames(filePath, fps = 30) {
  const sampleRate = 24000;
  const pcm = execFileSync(
    FFMPEG,
    [
      "-v",
      "error",
      "-i",
      filePath,
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-f",
      "s16le",
      "-",
    ],
    { maxBuffer: 32 * 1024 * 1024 },
  );

  const samplesPerFrame = Math.floor(sampleRate / fps);
  const totalSamples = Math.floor(pcm.length / 2);
  const totalFrames = Math.ceil(totalSamples / samplesPerFrame);
  const envelope = [];

  let maxRms = 0.001;
  const rawStats = [];

  for (let f = 0; f < totalFrames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    if (end <= start) {
      rawStats.push({ rms: 0, zcr: 0 });
      continue;
    }
    let sumSq = 0;
    let zeroCrossings = 0;
    let prev = pcm.readInt16LE(start * 2) / 32768;
    for (let i = start; i < end; i++) {
      const val = pcm.readInt16LE(i * 2) / 32768;
      sumSq += val * val;
      if ((val >= 0 && prev < 0) || (val < 0 && prev >= 0)) {
        zeroCrossings++;
      }
      prev = val;
    }
    const rms = Math.sqrt(sumSq / (end - start));
    const zcr = zeroCrossings / (end - start);
    if (rms > maxRms) maxRms = rms;
    rawStats.push({ rms, zcr });
  }

  for (const st of rawStats) {
    const norm = Math.min(1, st.rms / (maxRms * 0.82));
    // Classify mouth shape: 0=rest, 1=m/closed-soft, 2=e/wide, 3=a/open, 4=o/round
    let viseme = "rest";
    if (norm > 0.14) {
      if (norm < 0.32) viseme = "m";
      else if (st.zcr > 0.14) viseme = "e";
      else if (norm > 0.68) viseme = "a";
      else viseme = "o";
    }
    envelope.push({
      open: Number(norm.toFixed(3)),
      viseme,
    });
  }
  return envelope;
}

function synthesizeLine(line, outMp3, outSrt, forceOffline = false) {
  const preset = VOICES[line.speaker] || VOICES["minh-anh"];
  if (!forceOffline) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const args = [
          "--voice",
          preset.edgeVoice,
          "--text",
          line.text.normalize("NFC"),
          "--write-media",
          outMp3,
          "--write-subtitles",
          outSrt,
        ];
        if (line.rate) args.push(`--rate=${line.rate}`);
        if (line.pitch) args.push(`--pitch=${line.pitch}`);
        execFileSync(EDGE_TTS, args, { stdio: "pipe" });
        return { engine: "edge-tts", voice: preset.edgeVoice };
      } catch (err) {
        if (attempt === 3) {
          console.warn(
            `[TTS] edge-tts không khả dụng sau 3 lần thử (${err.message}), chuyển sang Piper Neural Offline (giọng nữ miền Nam)...`,
          );
        }
      }
    }
  }

  // Tier 2: Offline 100% Neural Giọng Nữ Miền Nam (Piper ONNX vi_VN-25hours_single-low)
  if (fs.existsSync(PIPER_SOUTHERN_MODEL)) {
    try {
      const tmpWav = outMp3.replace(/\.mp3$/, ".wav");
      execFileSync(PIPER_BIN, ["-m", PIPER_SOUTHERN_MODEL, "-f", tmpWav], {
        input: line.text,
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
      });
      execFileSync(FFMPEG, [
        "-y",
        "-v",
        "error",
        "-i",
        tmpWav,
        "-ar",
        "44100",
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "160k",
        outMp3,
      ]);
      fs.rmSync(tmpWav, { force: true });
      fs.writeFileSync(outSrt, "", "utf8");
      return { engine: "piper-onnx-offline", voice: "vi_VN-25hours_single-low (Miền Nam)" };
    } catch (err) {
      console.warn(`[TTS] Piper lỗi (${err.message}), chuyển sang macOS say -v Linh...`);
    }
  }

  // Tier 3: Fallback hệ điều hành macOS (say -v Linh)
  const tmpAiff = outMp3.replace(/\.mp3$/, ".aiff");
  execFileSync("say", ["-v", "Linh", "-r", "185", "-o", tmpAiff, line.text]);
  execFileSync(FFMPEG, [
    "-y",
    "-v",
    "error",
    "-i",
    tmpAiff,
    "-ar",
    "44100",
    "-ac",
    "1",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    outMp3,
  ]);
  fs.rmSync(tmpAiff, { force: true });
  fs.writeFileSync(outSrt, "", "utf8");
  return { engine: "macos-say-offline", voice: "Linh (vi_VN)" };
}

const lessonArg = process.argv[2] || "pilot-cam-ung-dien-tu";
const forceOffline = process.argv.includes("--offline");
const projectRoot = process.cwd();
const lessonDir = path.join(projectRoot, "src", "lessons", lessonArg);
const dialoguePath = path.join(lessonDir, "dialogue.json");

if (!fs.existsSync(dialoguePath)) {
  console.error(`Không tìm thấy kịch bản thoại: ${dialoguePath}`);
  process.exit(1);
}

const dialogue = JSON.parse(fs.readFileSync(dialoguePath, "utf8"));
const fps = dialogue.fps || 30;
const totalFrames = Math.round((dialogue.durationSec || 10) * fps);
const publicAudioDir = path.join(projectRoot, "public", "audio", lessonArg);
fs.mkdirSync(publicAudioDir, { recursive: true });

const timelineFrames = Array.from({ length: totalFrames }, () => ({
  open: 0,
  viseme: "rest",
}));

const lineResults = [];
const allCaptions = [];
let cursorSec = 0.4;

for (const line of dialogue.lines) {
  const outMp3 = path.join(publicAudioDir, `${line.id}.mp3`);
  const outSrt = path.join(publicAudioDir, `${line.id}.srt`);
  const synthInfo = synthesizeLine(line, outMp3, outSrt, forceOffline);
  const durationSec = getAudioDurationSec(outMp3);
  const startSec = typeof line.startSec === "number" ? line.startSec : cursorSec;
  const startFrame = Math.round(startSec * fps);
  const durationFrames = Math.ceil(durationSec * fps);

  const srtRaw = fs.existsSync(outSrt) ? fs.readFileSync(outSrt, "utf8") : "";
  const captions = parseSrtToCaptions(
    srtRaw,
    Math.round(startSec * 1000),
    line.text,
    Math.round(durationSec * 1000),
  );
  if (captions.length > 0) {
    captions[captions.length - 1].pageBreakAfter = true;
  }
  allCaptions.push(...captions);

  const visemes = extractVisemeFrames(outMp3, fps);
  visemes.forEach((v, idx) => {
    const target = startFrame + idx;
    if (target >= 0 && target < totalFrames) {
      timelineFrames[target] = v;
    }
  });

  lineResults.push({
    id: line.id,
    speaker: line.speaker,
    text: line.text,
    audioSrc: `audio/${lessonArg}/${line.id}.mp3`,
    engine: synthInfo.engine,
    voice: synthInfo.voice,
    startSec: Number(startSec.toFixed(3)),
    durationSec: Number(durationSec.toFixed(3)),
    startFrame,
    durationFrames,
  });

  cursorSec = startSec + durationSec + (line.pauseAfterSec ?? 0.35);
  console.log(
    `[TTS OK] ${line.id} (${synthInfo.voice}): start=${startSec.toFixed(2)}s, dur=${durationSec.toFixed(2)}s -> ${(startSec + durationSec).toFixed(2)}s`,
  );
}

const tsOutPath = path.join(lessonDir, "voice-data.ts");
const tsContent = `// AUTO-GENERATED BY scripts/tts-vietnamese.mjs — DO NOT EDIT MANUALLY
import type { Caption } from "@remotion/captions";

export type VisemeCode = "rest" | "m" | "e" | "a" | "o";

export type VoiceLineMeta = {
  readonly id: string;
  readonly speaker: string;
  readonly text: string;
  readonly audioSrc: string;
  readonly engine: string;
  readonly voice: string;
  readonly startSec: number;
  readonly durationSec: number;
  readonly startFrame: number;
  readonly durationFrames: number;
};

export const VOICE_LINES: readonly VoiceLineMeta[] = ${JSON.stringify(lineResults, null, 2)};

export const LESSON_CAPTIONS: Caption[] = ${JSON.stringify(allCaptions, null, 2)};

export const LIPSYNC_TRACK: readonly { readonly open: number; readonly viseme: VisemeCode }[] = ${JSON.stringify(timelineFrames)};
`;

fs.writeFileSync(tsOutPath, tsContent, "utf8");
console.log(`[TTS DONE] Đã xuất dữ liệu thoại + lip-sync + captions tại: ${tsOutPath}`);
