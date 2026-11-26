# Physics 2D Studio — Bài 22 (Workspace Độc Lập)

- **Series:** HÀNH TRÌNH KHÁM PHÁ VẬT LÍ (*Vật lí 12 — Kết nối tri thức với cuộc sống*)
- **Tập 02:** BÍ MẬT NĂNG LƯỢNG BÊN TRONG HẠT NHÂN (*Bài 22: Phản ứng hạt nhân và năng lượng liên kết, tr. 96–103*)
- **Nhánh Git độc lập:** `feature/bai22-cinematic-animation`
- **Composition chính:** `Bai22NuclearReactionCinematic` (`1920 × 1080`, `24 fps`)
- **Remotion Studio Port riêng:** `http://localhost:3022`

## Cấu trúc thư mục độc lập

- `src/episodes/bai22/`: Toàn bộ mã nguồn đạo diễn 30 cảnh, rig nhân vật V3.0, các lớp nền parallax và 11 học liệu mở rộng.
- `public/art/bai22/`: Bộ tranh nền gouache `1920 × 1080` của Bài 22 và bộ sprite nhân vật không miệng (`*-mouthless.png`).
- `public/audio/bai22/`: Bản thu đa-take `VieNeu-TTS 48 kHz` (`takes/`, `selected/`), 7 file stems độc lập và phụ đề `b22.vi.vtt`.
- `output/bai22/`: Phim hoàn chỉnh `BAI22-CINEMATIC-FULL-V1.0.mp4`, 8 video chương, 11 video học liệu mở rộng, poster, storyboard contact sheets, stems và bộ báo cáo nghiệm thu.

## Lệnh vận hành

```bash
# Mở Remotion Studio riêng trên cổng 3022
npm run studio

# Kiểm tra ESLint & TypeScript
npm run lint

# Sinh giọng thoại miền Nam đa-take & phối âm 7 stems
npm run voices:bai22
npm run audio:bai22

# Render trọn bộ sản phẩm nghiệm thu Bài 22
npm run render:bai22
```
