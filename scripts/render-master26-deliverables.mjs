#!/usr/bin/env node
/**
 * Master Production Step 10 & Step 11 Render Orchestrator:
 *   1. Updates Master V1.0 (`Bai21-PhaseC-Full`) with the repaired V2.1 mouthless rig.
 *   2. Renders each of the 9 Chapters independently (`Bai21-Ch01` .. `Bai21-Ch09`)
 *      to `out/bai-21-master/chapters/CH01..CH09.mp4` (1920x1080 @ 24fps H.264 + AAC 48kHz).
 *   3. Concatenates the 9 chapter video streams losslessly (`-c:v copy`) and muxes the
 *      continuous 48kHz `-14.0 LUFS` `full-master-mix.wav` into:
 *        - `out/bai-21-master/BAI21-CINEMATIC-FULL.mp4`
 *        - `out/BAI21-CINEMATIC-FULL.mp4`
 */

import {execFileSync} from "node:child_process";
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

const chaptersDir = path.join(ROOT, "out", "bai-21-master", "chapters");
fs.mkdirSync(chaptersDir, {recursive: true});

const CHAPTER_SLUGS = [
  [1, "CH01-Bi-An-Cua-Vat-Chat"],
  [2, "CH02-Gia-Thuyet-Dau-Tien"],
  [3, "CH03-Chuan-Bi-Thi-Nghiem-Rutherford"],
  [4, "CH04-Bat-Dau-Thi-Nghiem"],
  [5, "CH05-Cuoc-Kham-Pha-Ben-Trong-Nguyen-Tu"],
  [6, "CH06-Kham-Pha-Ben-Trong-Hat-Nhan"],
  [7, "CH07-Doc-Mat-Ma-Hat-Nhan"],
  [8, "CH08-Bi-Mat-Cua-Cac-Dong-Vi"],
  [9, "CH09-Hanh-Trinh-Tiep-Tuc"],
];

// 1. Re-render Master V1.0 Phase C (21s) with V2.1 mouthless fix
console.log("🎬 [0/10] Updating Master V1.0 (Bai21-PhaseC-Full) with V2.1 Mouthless Fix...");
execFileSync(
  "npx",
  [
    "remotion",
    "render",
    "src/index.ts",
    "Bai21-PhaseC-Full",
    "out/bai-21-phase-c/bai21-phase-c-full-1080p24.mp4",
    "--codec=h264",
    "--audio-codec=aac",
    "--audio-bitrate=320k",
  ],
  {cwd: ROOT, stdio: "inherit"}
);

// 2. Render each of the 9 standalone chapters
const chapterPaths = [];
for (const [num, slug] of CHAPTER_SLUGS) {
  const compId = `Bai21-Ch0${num}`;
  const outMp4 = path.join(chaptersDir, `${slug}.mp4`);
  chapterPaths.push(outMp4);
  if (fs.existsSync(outMp4) && !process.argv.includes("--force")) {
    console.log(`♻️  [${num}/10] Skipping already-rendered ${slug}.mp4`);
    continue;
  }
  console.log(`🎬 [${num}/10] Rendering ${compId} -> ${slug}.mp4 ...`);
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
    ],
    {cwd: ROOT, stdio: "inherit"}
  );
}

// 3. Seamless Step-11 Assembly into BAI21-CINEMATIC-FULL.mp4
console.log("🎞️  [10/10] Assembling 9 Chapters + Continuous 48kHz Master Mix -> BAI21-CINEMATIC-FULL.mp4 ...");
const concatListPath = path.join(chaptersDir, "concat-chapters.txt");
const concatContent = chapterPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n") + "\n";
fs.writeFileSync(concatListPath, concatContent, "utf8");

const masterMixWav = path.join(ROOT, "out", "bai-21-master", "stems", "full-master-mix.wav");
const fullMp4Out = path.join(ROOT, "out", "bai-21-master", "BAI21-CINEMATIC-FULL.mp4");
const topLevelCopy = path.join(ROOT, "out", "BAI21-CINEMATIC-FULL.mp4");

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
  {stdio: "inherit"}
);

fs.copyFileSync(fullMp4Out, topLevelCopy);
console.log(`✅ COMPLETE! Full HD Master Film saved at:\n   - ${fullMp4Out}\n   - ${topLevelCopy}`);
