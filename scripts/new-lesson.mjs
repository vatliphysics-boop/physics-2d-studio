#!/usr/bin/env node
/**
 * Physics 2D Animation Studio — Lesson Scaffolder
 * Tạo nhanh một bài học Vật lí 12 mới tái sử dụng toàn bộ hệ thống nhân vật, camera & phòng thí nghiệm.
 * Cách dùng: npm run lesson:new -- bai-01-cam-ung-tu "Hiện tượng cảm ứng điện từ"
 */
import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
const title = process.argv[3] || "Bài học Vật lí 12 mới";

if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Cách dùng: npm run lesson:new -- <slug-bai-hoc> "<Tên bài học>"');
  process.exit(1);
}

const lessonDir = path.join(process.cwd(), "src", "lessons", slug);
if (fs.existsSync(lessonDir)) {
  console.error(`Thư mục bài học đã tồn tại: ${lessonDir}`);
  process.exit(1);
}

fs.mkdirSync(lessonDir, { recursive: true });

const dialogueTemplate = {
  lessonId: slug,
  title,
  fps: 30,
  durationSec: 10,
  lines: [
    {
      id: "line-01",
      speaker: "minh-anh",
      startSec: 0.5,
      text: `Chào các bạn! Hôm nay tụi mình cùng khám phá ${title} trong phòng thí nghiệm Vật lí 12 nha!`,
    },
  ],
};

fs.writeFileSync(
  path.join(lessonDir, "dialogue.json"),
  JSON.stringify(dialogueTemplate, null, 2) + "\n",
  "utf8",
);

console.log(`[NEW LESSON] Đã khởi tạo khung bài học mới tại: src/lessons/${slug}`);
console.log(`Bước tiếp theo: chạy "npm run tts -- ${slug}" để sinh giọng đọc miền Nam và phụ đề!`);
