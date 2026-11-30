# VOICE ACTING BIBLE — ĐẠO DIỄN GIỌNG THOẠI KHOA HỌC (MASTER V1.0)

---

## 1. Triết lý Lồng tiếng & Phương ngữ

- **Phương ngữ ưu tiên:** Tiếng Việt tự nhiên, **ưu tiên giọng miền Nam (Sài Gòn)** gần gũi, giàu nhạc tính đời thường dành cho học sinh THPT.
- **Phong cách diễn xuất:** Đối thoại khám phá tự nhiên như phim hoạt hình điện ảnh — **tuyệt đối cấm giọng đọc phát thanh viên bản tin, giọng thuyết minh bài giảng khô cứng hoặc giọng AI đều đều một màu**.

---

## 2. Hồ sơ Giọng Nhân vật (Casting & Vocal Direction)

### 1. LINH (Nữ chính — Học sinh lớp 12)
- **Âm sắc:** Trong sáng, ấm áp, thông minh, truyền cảm (local engine hiện tại: `Mỹ Duyên` 48kHz; khi nâng cấp Gemini TTS / diễn viên: nữ trẻ Sài Gòn 17–20 tuổi).
- **Nhịp điệu & Cảm xúc:**
  - *Khi đặt giả thuyết:* Nhịp chậm vừa, có từ đệm suy tư tự nhiên (*"Khoan đã..."*), nghỉ lấy hơi thật khi quan sát dụng cụ (`1.0–1.3s` im lặng diễn xuất hình thể trước khi hỏi tiếp), lên giọng nhẹ cuối câu hỏi (*"...được ta?"*).
  - *Khi phát hiện quy luật (Eureka):* Nhịp nhanh hơn, hơi thở bất ngờ đầu câu, nhấn rõ các từ khóa khoa học (*đặc kín, xuyên qua, bí mật, nguyên tử*).

### 2. ALPHA (Nhân vật đồng hành kể chuyện)
- **Âm sắc:** Nam trẻ trung, lanh lợi, hào hứng, hơi tinh nghịch nhưng không nhại giọng trẻ con hoạt hình quá lố (local engine hiện tại: `Adam` 48kHz).
- **Nhịp điệu & Cảm xúc:**
  - *Trước khi phóng:* Tự tin, bật cười nhẹ đầu câu (*"[cười] Chuyện nhỏ! Để tui thử cho coi!"*).
  - *Khi bị lực đẩy Coulomb hất ngược:* Chuyển trạng thái tức thì sang bất ngờ, bật thốt (*"Ủa trời?! Cái gì vừa đẩy tui vậy?"*), tạo điểm nhấn hài hước duyên dáng giúp học sinh nhớ sâu hiện tượng vật lí.

---

## 3. Quy trình Thu chọn Đa Phiên bản (Multi-Take Pipeline)

1. **Chính sách API & Bảo mật Chi phí:**
   - Mặc định sử dụng engine nội bộ miễn phí `VieNeu-TTS v3 Turbo` (`~/VieNeu-TTS/.venv`, `48 kHz`) hoặc nhập file WAV thu miễn phí từ Google AI Studio qua `scripts/import-ai-studio-wav.mjs` (kèm kịch bản đạo diễn tại `GEMINI_AI_STUDIO_PROMPTS.md`). **Không tự ý gọi API trả phí khi chưa được người dùng cho phép.**
2. **Quy tắc Chọn Take:**
   - Mỗi câu thoại quan trọng phải tạo ít nhất `2–3 takes` khác nhau về nhịp nhấn, kiểm tra nghiêm ngặt **không sai thanh điệu tiếng Việt** (đặc biệt thanh hỏi/ngã miền Nam và các thuật ngữ *alpha, proton, neutron, Thomson, Coulomb*).
   - Luôn xuất kèm phiên bản video **`No-Music` (`Dialogue + Foley SFX Only`)** để đạo diễn nghe kiểm tra độ tự nhiên của giọng nói không bị nhạc nền che lấp.
