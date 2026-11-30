# BÁO CÁO KỸ THUẬT & NGHIỆM THU TỔNG THỂ — BÀI 22 (`BAI22-CINEMATIC-FULL-V1.0`)

- **Dự án:** Series *HÀNH TRÌNH KHÁM PHÁ VẬT LÍ* — Tập 02: *Bí mật năng lượng bên trong hạt nhân*
- **Workspace độc lập:** `/Users/vodoandangkhoi/Documents/VIDEO KHOA HỌC NGẮN/physics-2d-studio-bai22`
- **Nhánh Git độc lập:** `feature/bai22-cinematic-animation` (tạo bằng `git worktree`, cô lập 100% khỏi tiến trình Bài 21 và website NCKH)
- **Đường dẫn Remotion Studio riêng:** `http://localhost:3022/Bai22NuclearReactionCinematic` (`HTTP 200 OK`)
- **Thư mục tạm cô lập:** `/tmp/remotion-bai22-tmp`

---

## 1. Thông số Kiểm định `FFprobe` & Chuẩn Âm lượng `EBU R128` Bản Phim Chính thức

- **Tệp xuất chính:** [BAI22-CINEMATIC-FULL-V1.0.mp4](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/output/bai22/BAI22-CINEMATIC-FULL-V1.0.mp4)
- **Dung lượng tệp:** `196.000.886 bytes` (`187 MB`) — `probe_score: 100`
- **Luồng Video (`Stream #0:0`):**
  - Codec: `H.264 / AVC (High Profile, Level 4.0)`
  - Độ phân giải: `1920 × 1080` (`16:9`, `SAR 1:1`, `yuv420p`, `bt709`)
  - Tốc độ khung hình: `24 fps` (`24/1`, nhất quán 100% với Master Bài 21)
  - Tổng số khung hình: `11.330 frames` (`07 phút 52,10 giây` — 30 phân cảnh, trung bình `~15,7 giây/cảnh`)
  - Video Bitrate: `3.014 kbps` (`faststart` bật sẵn cho phát trực tuyến trên web học liệu)
- **Luồng Âm thanh (`Stream #0:1`):**
  - Codec: `AAC LC`, `48.000 Hz`, `Stereo (2 channels)`, `~301 kbps`
  - **Độ lớn tích hợp (`Integrated Loudness I`):** **`-14,0 LUFS`** (chuẩn phát hành giáo dục / trực tuyến)
  - **Đỉnh thực (`True Peak`):** **`-0,5 dBFS`** (`0` mẫu cắt ngọn / clipping)
  - **Dải động (`Loudness Range LRA`):** **`8,4 LU`** (ducking nhạc nền `-7,2 dB` mượt mà dưới giọng đọc, khoảng lặng tuyệt đối `0,70s` trước vết sương chữ Y ở Cảnh 09)

---

## 2. Kiểm định 8 Video Chương Độc lập (`output/bai22/chapters/`)

| Chương | Tệp Video MP4 | Thời lượng | Độ phân giải & FPS | Dung lượng | Trạng thái |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **01** | `CH01-Nguyen-To-Co-The-Bien-Doi-Khong.mp4` | `44,01 s` | `1920×1080 @ 24fps` | `24,0 MB` | **ĐẠT** |
| **02** | `CH02-Thi-Nghiem-Phat-Hien-Phan-Ung-Hat-Nhan.mp4` | `112,17 s` | `1920×1080 @ 24fps` | `45,0 MB` | **ĐẠT** |
| **03** | `CH03-Cac-Loai-Phan-Ung-Va-Dinh-Luat-Bao-Toan.mp4` | `59,42 s` | `1920×1080 @ 24fps` | `18,0 MB` | **ĐẠT** |
| **04** | `CH04-Bi-Mat-Lien-Ket-Hat-Nhan.mp4` | `80,25 s` | `1920×1080 @ 24fps` | `23,4 MB` | **ĐẠT** |
| **05** | `CH05-Khoi-Luong-Da-Di-Dau.mp4` | `68,25 s` | `1920×1080 @ 24fps` | `25,4 MB` | **ĐẠT** |
| **06** | `CH06-Phan-Ung-Phan-Hach.mp4` | `47,75 s` | `1920×1080 @ 24fps` | `13,2 MB` | **ĐẠT** |
| **07** | `CH07-Phan-Ung-Tong-Hop-Hat-Nhan.mp4` | `44,00 s` | `1920×1080 @ 24fps` | `18,3 MB` | **ĐẠT** |
| **08** | `CH08-Thu-Thach-Cuoi-Phim.mp4` | `16,25 s` | `1920×1080 @ 24fps` | `8,5 MB` | **ĐẠT** |

---

## 3. Kiểm định 11 Phân đoạn Học liệu Mở rộng Có thể Phát riêng & Tạm dừng (`output/bai22/extended-modules/`)

Toàn bộ 11 tệp `EXT01..EXT11.mp4` đều đạt chuẩn `H.264 High 1920 × 1080 @ 24 fps`, `yuv420p`, thời lượng `14,00 s` mỗi mô-đun (`4,2 MB – 5,8 MB`), trình bày rõ từng bước biến đổi để giáo viên và học sinh phát độc lập hoặc bấm tạm dừng ghi chép trên lớp học đảo ngược.

---

## 4. Kiểm định 7 Kênh Audio Stems (`48 kHz / 16-bit PCM Stereo`) & Phụ đề WebVTT

Lưu tại `output/bai22/stems/` và `public/audio/bai22/stems/` (`86 MB` mỗi stem đồng bộ mẫu tuyệt đối `11.330 frames × 2.000 samples/frame`):
1. `character-dialogue-stem.wav`: Thoại nhân vật Linh (`Mỹ Duyên`) và Alpha (`Adam`).
2. `narration-stem.wav`: Lời dẫn chuyện lịch sử & khoa học (`Thái Sơn`).
3. `dialogue-stem.wav`: Tổng hợp kênh giọng đọc.
4. `music-stem.wav`: 11 chủ đề âm nhạc điện ảnh biến chuyển theo chương, đã áp sidechain ducking.
5. `ambience-stem.wav`: Không gian âm thanh phòng thí nghiệm nắng ấm, buồng sương tối, hạ nguyên tử và plasma Mặt Trời.
6. `sfx-stem.wav`: Hiệu ứng bước chân sàn gỗ, lật sổ, kính lúp, chớp sáng màn huỳnh quang và chuông pha lê nghệ thuật.
7. `full-master-mix.wav`: Bản phối tổng chuẩn hóa `-14,0 LUFS`.
- **Phụ đề chuẩn UTF-8 WebVTT:** [b22.vi.vtt](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/output/bai22/b22.vi.vtt) (`53` cues khớp từng khung hình).

---

## 5. Xác nhận Tuân thủ Ràng buộc Song song & An toàn Tài nguyên

- **Không chạm tới Bài 21:** `physics-2d-studio` giữ nguyên trạng thái và tiến trình riêng; toàn bộ quá trình kết xuất của Bài 22 tự động điều tiết `concurrency = 2` khi phát hiện tiến trình render song song trên máy 6 nhân / 8 GB RAM, đảm bảo máy vận hành mượt mà không treo.
- **Chất lượng mã nguồn:** `npm run lint` (`eslint src && tsc --noEmit`) đạt **`0 errors, 0 warnings`**.
