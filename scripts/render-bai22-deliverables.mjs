#!/usr/bin/env node
/**
 * Safe, Resource-Aware Master Render Orchestrator for Bài 22 (`output/bai22/`)
 * ============================================================================
 * 1. Renders Official Poster (`BAI22-POSTER.png`) & Character Sheet (`CHARACTER-LIPSYNC-SHEET-BAI22.png`).
 * 2. Renders 30 representative QA frames (`qa-30-scenes/`) to verify every single scene & face before full render.
 * 3. Renders all 8 Chapters (`Bai22-Ch01` .. `Bai22-Ch08`) to `output/bai22/chapters/CH01..CH08.mp4`
 *    using isolated `TMPDIR=/tmp/remotion-bai22-tmp` and safe concurrency (`2` if Bài 21 is active, `4` if idle).
 * 4. Losslessly concatenates the 8 chapters (`-c:v copy`) and muxes the continuous 48kHz `-14.0 LUFS`
 *    `full-master-mix.wav` into `output/bai22/BAI22-CINEMATIC-FULL-V1.0.mp4`.
 * 5. Renders all 11 pausable Extended Learning Modules (`Bai22-Ext01` .. `Bai22-Ext11`) into
 *    `output/bai22/extended-modules/EXT01..EXT11.mp4`.
 */

import {execFileSync, spawnSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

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

const TMP_DIR = "/tmp/remotion-bai22-tmp";
fs.mkdirSync(TMP_DIR, {recursive: true});
const childEnv = {...process.env, TMPDIR: TMP_DIR};

// Auto-detect if Bài 21 is still rendering in parallel to dynamically pick safe CPU concurrency!
function detectSafeConcurrency() {
  const ps = spawnSync("ps", ["aux"], {encoding: "utf8"});
  const isBai21Rendering = (ps.stdout || "").includes("physics-2d-studio/node_modules") && (ps.stdout || "").includes("render");
  return isBai21Rendering ? "2" : "4";
}

const outRoot = path.join(ROOT, "output", "bai22");
const chaptersDir = path.join(outRoot, "chapters");
const extDir = path.join(outRoot, "extended-modules");
const qaFramesDir = path.join(outRoot, "qa-30-scenes");
fs.mkdirSync(chaptersDir, {recursive: true});
fs.mkdirSync(extDir, {recursive: true});
fs.mkdirSync(qaFramesDir, {recursive: true});

const force = process.argv.includes("--force");
const onlyQaAndStills = process.argv.includes("--qa-only");

// 1. Render Poster & Character Rig Sheet
console.log("🖼️  [1/5] Rendering Official Poster & Character Lip-Sync Sheet...");
execFileSync(
  "npx",
  ["remotion", "still", "src/index.ts", "Bai22-Official-Poster", path.join(outRoot, "BAI22-POSTER.png")],
  {cwd: ROOT, env: childEnv, stdio: "inherit"}
);
execFileSync(
  "npx",
  [
    "remotion",
    "still",
    "src/index.ts",
    "Bai22-Character-LipSync-Sheet",
    path.join(outRoot, "CHARACTER-LIPSYNC-SHEET-BAI22.png"),
  ],
  {cwd: ROOT, env: childEnv, stdio: "inherit"}
);

// 2. Render 30 Representative Mid-Speaking Scene Frames for Contact Sheet & Lip-Sync QA
console.log("🔍 [2/5] Rendering 30 Representative Scene Frames for Storyboard & Close-Up Mouth QA...");
const manifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, "public", "audio", "bai22", "bai22-voice-manifest.json"), "utf8")
);
const sampleFrames = manifest.scenes.map((sc) => {
  // Pick a frame right inside an active speaking line (preferably Linh or Alpha) to verify active visemes!
  const charLine = sc.lines.find((l) => l.role === "linh" || l.role === "alpha") || sc.lines[0];
  if (charLine) {
    return Math.min(sc.endFrame - 4, charLine.globalStartFrame + Math.floor((charLine.globalEndFrame - charLine.globalStartFrame) * 0.45));
  }
  return sc.startFrame + Math.floor(sc.durationFrames * 0.55);
});

// Clear old frames first
for (const f of fs.readdirSync(qaFramesDir)) {
  fs.rmSync(path.join(qaFramesDir, f), {force: true});
}
execFileSync(
  "npx",
  [
    "remotion",
    "render",
    "src/index.ts",
    "Bai22NuclearReactionCinematic",
    qaFramesDir,
    `--frames=${sampleFrames.join(",")}`,
    "--image-format=png",
    `--concurrency=${detectSafeConcurrency()}`,
  ],
  {cwd: ROOT, env: childEnv, stdio: "inherit"}
);

execFileSync(
  "/Users/vodoandangkhoi/VieNeu-TTS/.venv/bin/python",
  [path.join(ROOT, "scripts", "build-bai22-contact-sheets.py")],
  {cwd: ROOT, env: childEnv, stdio: "inherit"}
);

if (onlyQaAndStills) {
  console.log("✅ QA Frames, Storyboard Contact Sheets, and Poster completed!");
  process.exit(0);
}

// 3. Render 8 Standalone Chapter Videos
const CHAPTER_SLUGS = [
  [1, "CH01-Nguyen-To-Co-The-Bien-Doi-Khong"],
  [2, "CH02-Thi-Nghiem-Phat-Hien-Phan-Ung-Hat-Nhan"],
  [3, "CH03-Cac-Loai-Phan-Ung-Va-Dinh-Luat-Bao-Toan"],
  [4, "CH04-Bi-Mat-Lien-Ket-Hat-Nhan"],
  [5, "CH05-Khoi-Luong-Da-Di-Dau"],
  [6, "CH06-Phan-Ung-Phan-Hach"],
  [7, "CH07-Phan-Ung-Tong-Hop-Hat-Nhan"],
  [8, "CH08-Thu-Thach-Cuoi-Phim"],
];

const chapterPaths = [];
for (const [num, slug] of CHAPTER_SLUGS) {
  const compId = `Bai22-Ch0${num}`;
  const outMp4 = path.join(chaptersDir, `${slug}.mp4`);
  chapterPaths.push(outMp4);
  if (fs.existsSync(outMp4) && !force) {
    console.log(`♻️  [Chapter ${num}/8] Skipping existing ${slug}.mp4`);
    continue;
  }
  const conc = detectSafeConcurrency();
  console.log(`🎬 [Chapter ${num}/8] Rendering ${compId} -> ${slug}.mp4 (concurrency=${conc})...`);
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      "src/index.ts",
      compId,
      outMp4,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--audio-codec=aac",
      "--audio-bitrate=320k",
      `--concurrency=${conc}`,
    ],
    {cwd: ROOT, env: childEnv, stdio: "inherit"}
  );
}

// 4. Assemble Full Film `BAI22-CINEMATIC-FULL-V1.0.mp4`
console.log("🎞️  [4/5] Assembling 8 Chapters + Continuous 48kHz Master Mix -> BAI22-CINEMATIC-FULL-V1.0.mp4 ...");
const concatListPath = path.join(chaptersDir, "concat-chapters-bai22.txt");
const concatContent = chapterPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n") + "\n";
fs.writeFileSync(concatListPath, concatContent, "utf8");

const masterMixWav = path.join(outRoot, "stems", "full-master-mix.wav");
const fullMp4Out = path.join(outRoot, "BAI22-CINEMATIC-FULL-V1.0.mp4");

execFileSync(
  FFMPEG,
  [
    "-y",
    "-v",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    concatListPath,
    "-i",
    masterMixWav,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "320k",
    "-ar",
    "48000",
    "-movflags",
    "+faststart",
    fullMp4Out,
  ],
  {env: childEnv, stdio: "inherit"}
);

// 5. Render 11 Standalone Extended Learning Modules (`EXT01..EXT11.mp4`)
console.log("📚 [5/5] Rendering 11 Pausable Extended Learning Modules (EXT01..EXT11.mp4)...");
const EXT_SLUGS = [
  [1, "EXT01-Kich-Thich-Va-Tu-Phat"],
  [2, "EXT02-Hoa-Hoc-Vs-Hat-Nhan"],
  [3, "EXT03-Luyen-Tap-Bao-Toan-A-Z"],
  [4, "EXT04-Du-Lieu-Day-Du-Hinh-22-3"],
  [5, "EXT05-Do-Hut-Khoi-Oxygen-16"],
  [6, "EXT06-Nang-Luong-Lien-Ket-Helium-4"],
  [7, "EXT07-Quy-Doi-1u-931-5-MeV"],
  [8, "EXT08-Y-Nghia-Do-Thi-Hinh-22-5"],
  [9, "EXT09-So-Sanh-Phan-Hach-Nhiet-Hach"],
  [10, "EXT10-Nang-Luong-Hat-Nhan-Hoa-Binh"],
  [11, "EXT11-Tu-Kiem-Tra-Bai-22"],
];

for (const [idx, slug] of EXT_SLUGS) {
  const compId = `Bai22-Ext${String(idx).padStart(2, "0")}`;
  const outMp4 = path.join(extDir, `${slug}.mp4`);
  if (fs.existsSync(outMp4) && !force) continue;
  const conc = detectSafeConcurrency();
  console.log(`  📘 Rendering ${compId} -> ${slug}.mp4 ...`);
  execFileSync(
    "npx",
    [
      "remotion",
      "render",
      "src/index.ts",
      compId,
      outMp4,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--muted",
      `--concurrency=${conc}`,
    ],
    {cwd: ROOT, env: childEnv, stdio: "inherit"}
  );
}

console.log(`\n🎉 BÀI 22 MASTER RENDER COMPLETE!\n   -> ${fullMp4Out}`);
