# Physics 2D Animation Studio — Vật Lí 12

Môi trường sản xuất phim hoạt hình khoa học 2D độc lập phục vụ dự án nghiên cứu khoa học **Vật lí 12** (Remotion 4 + React 19 + SVG Rigging + Deterministic Canvas 2D + Giọng thoại tiếng Việt miền Nam miễn phí).

## Cấu trúc hệ thống tái sử dụng

- `src/studio/camera/CameraRig2D.tsx`: Máy quay điện ảnh 2.5D đa lớp chiều sâu (`ParallaxPlane`).
- `src/studio/characters/StudentCharacter.tsx`: Rig nhân vật học sinh 2D (giải ngược khớp tay IK 2 xương liền mạch, 5 trạng thái biểu cảm, ánh mắt `gaze`, chớp mắt tự nhiên, nhép môi `viseme` theo biên độ âm thanh thực).
- `src/studio/backgrounds/PhysicsLabStage.tsx`: Bối cảnh phòng thí nghiệm Vật lí 12 đa lớp (cửa sổ nắng, bảng phấn công thức, bàn gỗ sồi, công tắc, nam châm N-S xuyên cuộn dây đồng 3D và máy dao động ký).
- `src/studio/physics-canvas/LabCanvas2DFx.tsx`: Lớp HTML5 `<canvas>` 2D deterministic vẽ đường sức từ biến thiên, hạt xung điện và tia sóng dao động ký phosphor theo từng khung hình.
- `src/studio/overlays/SubtitleBar.tsx`: Thanh phụ đề tiếng Việt chuẩn `@remotion/captions` tô sáng theo từ đang đọc.
- `scripts/tts-vietnamese.mjs`: Pipeline tạo giọng đọc tiếng Việt miễn phí 3 tầng ưu tiên giọng miền Nam (`edge-tts` `vi-VN-HoaiMyNeural` -> `piper` `vi_VN-25hours_single-low` offline -> macOS `say -v Linh`) kèm trích xuất khẩu hình 30fps.
- `scripts/generate-lab-sfx.mjs`: Bộ tổng hợp hiệu ứng âm thanh phòng thí nghiệm WAV 44.1kHz bản quyền sạch.
- `scripts/new-lesson.mjs`: Công cụ khởi tạo nhanh tập phim bài học Vật lí 12 mới.
- `scripts/probe-output.mjs`: Công cụ kiểm định video MP4 bằng `ffprobe`.

## Lệnh sử dụng nhanh

```bash
# 1. Mở giao diện Remotion Studio trực quan
npm run studio

# 2. Sinh giọng đọc miền Nam & dữ liệu nhép môi cho bài học
npm run tts -- pilot-cam-ung-dien-tu

# 3. Render video MP4 Full HD 1080p 30fps
npm run render:pilot

# 4. Kiểm định thông số file MP4 bằng FFprobe
npm run probe -- out/pilot-lab-10s.mp4

# 5. Tạo khung bài học Vật lí 12 mới
npm run lesson:new -- bai-02-khi-li-tuong "Phương trình trạng thái khí lí tưởng"
```
