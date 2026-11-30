#!/usr/bin/env node
/**
 * Physics 2D Animation Studio — FFprobe Verification Helper
 * Kiểm tra thông số kỹ thuật thực tế của video MP4 xuất ra.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const target = process.argv[2] || "out/pilot-lab-10s.mp4";
const absPath = path.resolve(process.cwd(), target);

if (!fs.existsSync(absPath)) {
  console.error(`Không tìm thấy file video: ${absPath}`);
  process.exit(1);
}

const probeScript = path.join(
  os.homedir(),
  ".gemini",
  "config",
  "skills",
  "ffmpeg",
  "scripts",
  "probe_media.py",
);
const uvBin = path.join(os.homedir(), ".local", "bin", "uv");

if (fs.existsSync(probeScript) && fs.existsSync(uvBin)) {
  const out = execFileSync(uvBin, ["run", "--python", "3.11", "python", probeScript, absPath], {
    encoding: "utf8",
  });
  const parsed = JSON.parse(out);
  console.log("=== KẾT QUẢ KIỂM ĐỊNH FFPROBE (SKILL FFMPEG) ===");
  console.log(JSON.stringify(parsed.summary, null, 2));
} else {
  const ffprobeBin = path.join(os.homedir(), ".local", "bin", "ffprobe");
  const out = execFileSync(
    fs.existsSync(ffprobeBin) ? ffprobeBin : "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", absPath],
    { encoding: "utf8" },
  );
  console.log(out);
}
