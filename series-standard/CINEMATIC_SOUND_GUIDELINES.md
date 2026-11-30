# CINEMATIC SOUND GUIDELINES — ÂM NHẠC & TIẾNG ĐỘNG ĐIỆN ẢNH (MASTER V1.0)

**Công cụ tổng hợp & Mastering chuẩn:** `scripts/build-phase-c-audio.mjs` + `FFmpeg 6.0` / `FFprobe`

---

## 1. Kiến trúc Tách Stems Bắt buộc (`48 kHz / 16-bit Stereo PCM`)

Mỗi tập phim bắt buộc xuất **5 tệp WAV đồng bộ tuyệt đối theo từng mẫu (`sample-accurate`)** vào `public/audio/<episode>/` và `out/<episode>/stems/`:

1. `dialogue-stem.wav` — Kênh lời thoại sạch đã khử cộng hưởng và cân bằng động.
2. `adventure-music-stem.wav` — Nhạc nền giao hưởng – thính phòng phiêu lưu khoa học (*acoustic-orchestral score*).
3. `foley-sfx-stem.wav` — Âm thanh môi trường (*room-tone*), tiếng bước chân, tiếng chạm dụng cụ thủy tinh/đồng thau và hiệu ứng vật lí vi mô.
4. `no-music-dialogue-eval.wav` — Bản gộp `Dialogue + Foley/SFX` (**0% nhạc nền**) phục vụ nghiệm thu diễn xuất giọng thoại.
5. `full-master-mix.wav` — Bản tổng phổ hoàn chỉnh đạt chuẩn **EBU R128 `-14.0 LUFS` (`±0.5 LU`)**, True Peak **`≤ -1.0 dBFS`**.

---

## 2. Nhạc nền Phiêu lưu Khoa học & Sidechain Ducking

- **Chất liệu nhạc cụ chủ đạo:** Cello độc tấu ấm áp, đàn hạc (*concert harp*), felt piano, sáo gỗ (*alto flute / clarinet* màu sắc D-Dorian huyền bí khi đặt câu hỏi), dây búng (*pizzicato* khi Alpha xuất hiện), tremolo dây căng thẳng (*sul ponticello* ở miền vi mô), và dàn dây D-Major bay bổng kết hợp celesta ở khoảnh khắc khám phá Eureka.
- **Nhường dải tần Giọng nói (Spectral Carving & Ducking):**
  - Cắt nhẹ `-4.5 dB` quanh vùng `2.5 kHz` trên bus nhạc nền để lời thoại tiếng Việt luôn rõ nét.
  - Áp dụng nén **Sidechain Ducking tỉ lệ `8:1`** (attack `18 ms`, release `280 ms`) tự động hạ nhạc nền xuống mỗi khi nhân vật cất tiếng.

---

## 3. Nghệ thuật Sử dụng Khoảng lặng Kịch tính (Dramatic Pre-Climax Silence)

- Trước khoảnh khắc phát hiện vật lí đột phá nhất của tập phim (ví dụ: `0.46 giây` ngay trước cú bật ngược tĩnh điện Coulomb ở `Frames 331..342`), **toàn bộ nhạc nền và tiếng động phải ngắt sạch về `-∞ dBFS` (`PCM = 0`)**.
- Khoảng lặng tuyệt đối này tạo độ tương phản tâm lý cực mạnh khi tiếng tim-pa-ni trầm và sóng trường tĩnh điện vang lên ở khoảnh khắc cao trào (tuyệt đối không dùng tiếng lò xo *boing* hoạt hình rẻ tiền cho hiện tượng vật lí).

---

## 4. Đồng bộ Foley Khớp Từng Khung hình (`Frame-Accurate Foley`)

- Mọi tương tác vật lí trên màn ảnh phải có tiếng động hữu cơ khớp chính xác tới từng frame `24fps`:
  - Từng bước giày chạm sàn gỗ phòng thí nghiệm + tiếng sột soạt nhẹ của vạt áo blouse cotton.
  - Tiếng ngân thanh thoát của viên bi thủy tinh khi nâng lên dưới nắng.
  - Tiếng dịch chuyển ống kính quang học khi chuyển cảnh vĩ mô → vi mô.
  - Tiếng chuông tinh thể thanh mảnh của chớp huỳnh quang `ZnS` kèm hơi thở giật mình rất khẽ của nhân vật trong phòng tối.
