#!/usr/bin/env node
/**
 * Công cụ nhập nhanh file WAV xuất từ Google AI Studio (Gemini 3.8 TTS) cho Bài 21.
 * Tự động chuẩn hóa 48kHz, cập nhật thời lượng cảnh, khẩu hình lip-sync và trộn lại toàn bộ Stems.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const projectRoot = process.cwd();
const importDir = path.join(projectRoot, "public", "audio", "bai-21-cau-truc-hat-nhan", "ai-studio-wav");
fs.mkdirSync(importDir, { recursive: true });

const wavFiles = fs.readdirSync(importDir).filter((f) => f.toLowerCase().endsWith(".wav"));
if (wavFiles.length === 0) {
  console.log(`Thư mục nhập WAV hiện đang trống: ${importDir}`);
  console.log(`Hãy tải các file .wav từ Google AI Studio (theo GEMINI_AI_STUDIO_PROMPTS.md) vào thư mục trên rồi chạy lại lệnh này!`);
  process.exit(0);
}

console.log(`Đã phát hiện ${wavFiles.length} file WAV từ Google AI Studio:`, wavFiles.join(", "));
const vieneuPy = path.join(os.homedir(), "VieNeu-TTS", ".venv", "bin", "python");
execFileSync(vieneuPy, [path.join(projectRoot, "scripts", "direct-voices-bai21.py")], { stdio: "inherit" });
execFileSync(process.execPath, [path.join(projectRoot, "scripts", "build-cinematic-stems-bai21.mjs")], {
  stdio: "inherit",
});
console.log("✅ Đã đồng bộ hoàn tất giọng đọc Google AI Studio vào Bài 21!");
