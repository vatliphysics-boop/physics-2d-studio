# HƯỚNG DẪN ĐẠO DIỄN GIỌNG NÓI (GENMEDIA VOICE DIRECTOR) & NHẬP WAV TỪ GOOGLE AI STUDIO

Tài liệu này được biên soạn theo chuẩn **`genmedia-voice-director`** (`gemini-3.8-flash-tts` & Google AI Studio Speech Generation) cho **Bài 21 – Cấu trúc hạt nhân**.

> **Trạng thái môi trường hiện tại:** Biến môi trường `GEMINI_API_KEY` và `ELEVENLABS_API_KEY` chưa được cấp trên máy, nên hệ thống tuân thủ nghiêm ngặt quy tắc **không tự ý gọi API trả phí**. Bản dựng hiện tại đang dùng phương án dự phòng cục bộ **VieNeu-TTS v3 Turbo (48 kHz)** với các giọng miền Nam không mang màu sắc phát thanh viên (`Mỹ Duyên` — Nữ miền Nam đọc truyện, `Adam` — Nam miền Nam tự nhiên, `Thái Sơn` — Nam miền Nam kể chuyện) và đã sinh đủ **3 takes diễn xuất cho mỗi câu thoại**.
>
> Khi bạn muốn nâng cấp lên giọng **Gemini TTS** miễn phí từ giao diện web **Google AI Studio** (`https://aistudio.google.com/`), chỉ cần copy các khối chỉ đạo dưới đây, tải file `.wav` về thư mục `public/audio/bai-21-cau-truc-hat-nhan/ai-studio-wav/` và chạy `npm run voice:import-wav`.

---

## 1. Phân vai (Voice Casting) trên Gemini 3.8 TTS / Google AI Studio

| Nhân vật | Giọng Gemini gợi ý | Tính cách & Giọng vùng miền |
| :--- | :--- | :--- |
| **Narrator (Dẫn chuyện)** | `Charon` (hoặc Voice Design: *"Warm Southern Vietnamese male science storyteller in his 30s"*) | Điềm tĩnh, gợi mở bí ẩn lịch sử vật lí năm 1911. |
| **Linh (Nữ sinh lớp 12)** | `Sulafat` hoặc `Achernar` (Voice Design: *"Bright 17-year-old Saigon high school girl, curious, natural Southern Vietnamese accent"*) | Thông minh, hay đặt câu hỏi phản biện, tự nhiên kiểu học sinh THPT Sài Gòn, phấn khích khi phát hiện quy luật. |
| **Alpha (Hạt $\alpha$ $\text{He}^{2+}$)** | `Puck` hoặc `Fenrir` (Voice Design: *"Playful, confident young Saigon guy in his late teens, lively Southern Vietnamese accent"*) | Tự tin, lém lỉnh, hơi tinh nghịch, phản ứng bật ngửa thật sự khi bị lực đẩy tĩnh điện hất ngược. |

---

## 2. Kịch bản Đạo diễn Đa Phiên Bản ("Take 3 on the Bounce" — Chuẩn Gemini 3.8)

> Lưu ý chuẩn `genmedia-voice-director` cho Gemini 3.8: `text` chỉ chứa đúng lời thoại và thẻ âm thanh con người trong ngoặc nhọn (`<short pause>`, `<gasp>`, `<chuckle>`, `<breath>`), viết HOA từ khóa khoa học cần nhấn; `prompt` chứa chỉ đạo diễn xuất ngắn gọn dưới 15 từ.

### Câu 1 — LINH (Tò mò, ngập ngừng suy luận)
- **Take 1 (Tò mò tự nhiên - Khuyên dùng):**
  - `prompt`: `curious teen girl, thoughtful hesitation, natural conversational pace, leaning on key words`
  - `text`: `Khoan đã... <short pause> Nếu nguyên tử ĐẶC KÍN như viên bi, làm sao hạt alpha XUYÊN QUA được ta?`
- **Take 2 (Thì thầm suy tư):**
  - `prompt`: `quietly puzzled, slow pondering start then rising question`
  - `text`: `<breath> Khoan đã... Nếu nguyên tử đặc kín như viên bi... <short pause> làm sao hạt alpha xuyên qua được ta?`
- **Take 3 (Phản biện sắc sảo):**
  - `prompt`: `bright inquisitive student, lively skeptical tone, crisp emphasis`
  - `text`: `Khoan đã! <short pause> Nếu nguyên tử đặc kín như VIÊN BI, làm sao hạt alpha xuyên qua được ta?`

### Câu 2 — ALPHA (Tự tin, tinh nghịch)
- **Take 1 (Tinh nghịch hào hứng - Khuyên dùng):**
  - `prompt`: `playful confident young guy, big vocal smile, brisk energetic bounce`
  - `text`: `<chuckle> Chuyện nhỏ! <short pause> Để tui THỬ cho coi!`
- **Take 2 (Tự tin dứt khoát):**
  - `prompt`: `bold mischievous sprinter, punchy and fast`
  - `text`: `Chuyện NHỎ! Để tui thử cho coi!`
- **Take 3 (Cợt nhẹ đầy hào hứng):**
  - `prompt`: `cheerful cocky grin, relaxed first phrase then eager launch`
  - `text`: `Chuyện nhỏ... <chuckle> Để tui thử cho coi!`

### Câu 3 — ALPHA (Bất ngờ, choáng váng khi bị lệch mạnh)
- **Take 1 (Sửng sốt tột độ - Khuyên dùng):**
  - `prompt`: `startled shock, breathless disbelief, high pitch surprise`
  - `text`: `<gasp> Ủa TRỜI?! <short pause> Cái gì vừa ĐẨY tui vậy?`
- **Take 2 (Hốt hoảng bật ngửa):**
  - `prompt`: `jolted backward, bewildered and fast, wide-eyed amazement`
  - `text`: `<breath> Ủa trời?! Cái GÌ vừa đẩy tui vậy?!`
- **Take 3 (Ngơ ngác không tin nổi):**
  - `prompt`: `stunned confusion after sudden impact, stammering disbelief`
  - `text`: `<gasp> Ủa... ủa trời?! <short pause> Cái gì vừa ĐẨY tui vậy?`

### Câu 4 — LINH (Phấn khích khám phá kiến thức)
- **Take 1 (Bừng sáng khám phá - Khuyên dùng):**
  - `prompt`: `thrilled scientific eureka, warm vocal smile, rising excitement`
  - `text`: `<gasp> Hình như tụi mình vừa phát hiện... <short pause> một BÍ MẬT bên trong NGUYÊN TỬ!`
- **Take 2 (Reo vui hào hứng):**
  - `prompt`: `joyful discovery, energetic and bright, inspiring wonder`
  - `text`: `Hình như tụi mình vừa PHÁT HIỆN một bí mật bên trong nguyên tử!`
- **Take 3 (Kinh ngạc đầy cuốn hút):**
  - `prompt`: `awed realization building into excited wonder, measured then bright`
  - `text`: `<breath> Hình như... tụi mình vừa phát hiện một BÍ MẬT bên trong nguyên tử!`

---

## 3. Quy trình Nhập File WAV từ Google AI Studio vào Dự Án (1 Lệnh)

1. Đặt các file `.wav` tải từ Google AI Studio vào thư mục:
   `public/audio/bai-21-cau-truc-hat-nhan/ai-studio-wav/`
   với tên tương ứng:
   - `narrator-intro.wav` *(tùy chọn)*
   - `linh-01-curious.wav`
   - `alpha-02-confident.wav`
   - `alpha-03-shocked.wav`
   - `linh-04-discovery.wav`
2. Chạy lệnh:
   ```bash
   npm run voice:import-wav
   ```
3. Hệ thống sẽ tự động chuẩn hóa WAV `48 kHz`, đo lại thời lượng thực từng câu, trích xuất lại khẩu hình `LIPSYNC_TRACK` 30fps, cập nhật phụ đề tiếng Việt, trộn lại 3 file stems WAV chuẩn EBU R128 (`-14 LUFS`) và cập nhật ngay lên Remotion Studio!
