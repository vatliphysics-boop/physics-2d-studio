# TÀI LIỆU CHUẨN SẢN XUẤT CHO CÁC TẬP TIẾP THEO (SERIES PRODUCTION BIBLE)

**Tên Series:** HÀNH TRÌNH KHÁM PHÁ VẬT LÍ (*Vật lí 12 — Chương trình GDPT 2018*)  
**Đơn vị nền tảng:** `physics-2d-studio` (Remotion 4 + React 19 + Canvas 2D Hội họa + VieNeu-TTS 48 kHz + 4-Stem Audio Pipeline)  
**Bản chuẩn khóa phong cách:** Tập 01 — *Bí mật bên trong nguyên tử* (Bài 21: Cấu trúc hạt nhân)

---

## 1. Hệ quy chiếu Mỹ thuật Bất biến (Art Direction Lock)

Mọi tập phim tiếp theo (Bài 22: *Phản ứng hạt nhân & năng lượng liên kết*, Bài 23: *Hiện tượng phóng xạ*, Bài 24: *Công nghiệp hạt nhân*, Bài 25: *Tổng hợp vận dụng*) bắt buộc kế thừa 3 bảng màu không gian của Tập 01:

1. **Không gian Phòng thí nghiệm THPT Việt Nam (`Concept A1 — Sunlit Warm Gouache`):** Nét chì than nâu ấm trên giấy vẽ hạt mịn (`paper-grain-1080p.jpg` ở `soft-light 12%`), luồng nắng chiều cửa chớp gỗ và hạt bụi Tyndall chuyển động theo hàm tất định.
2. **Không gian Quan sát Quang học / Buồng sương / Đầu đo (`Concept A2 — Chiaroscuro Darkroom`):** Tương phản sáng tối điện ảnh làm nổi bật vết sương Blackett (Bài 22), xung ống đếm Geiger–Müller (Bài 23) hoặc tia huỳnh quang.
3. **Không gian Hạ nguyên tử (`Concept A3 — Atmospheric Pastel Cosmos`):** Nền xanh Phổ sâu thẳm giàu chất hội họa, kèm dòng ghi chú quy ước tỉ lệ sư phạm góc dưới phải.

**Các điều cấm tuyệt đối:** Không dùng màu neon phẳng kiểu quảng cáo thương mại, không dựng slideshow ảnh tĩnh Ken-Burns, không dùng phụ đề karaoke đổi màu từng chữ.

---

## 2. Hồ sơ Nhân vật & Giọng diễn Xuyên suốt Series

| Nhân vật | Tạo hình & Rigging chuẩn | Diễn viên giọng đọc (`VieNeu-TTS v3 Turbo 48kHz`) | Tính cách & Vai trò sư phạm |
| :--- | :--- | :--- | :--- |
| **Linh** | Nữ sinh lớp 12 Việt Nam, áo sơ mi trắng bên trong áo blouse kem ngà, quần xanh đen; sử dụng `MasterLinhRig` (`10` tư thế vẽ tay nền không miệng) | **`Mỹ Duyên`** (Nữ · Miền Nam) | Đặt câu hỏi từ trực giác học sinh, ghi nhận bằng chứng vào sổ tay, dẫn dắt lập luận khám phá |
| **Alpha** | Thiết kế **Hình thái Kép**: Chàng lữ khách năng lượng mặt trời (khi đối thoại) $\leftrightarrow$ Cụm tứ diện `2p + 2n` (khi tham gia tương tác vật lí); sử dụng `MasterAlphaRig` | **`Adam`** (Nam · Miền Nam) | Bạn đồng hành tinh nghịch, kết nối thế giới vĩ mô với thế giới hạt nhân (xuất hiện tiếp trong phản ứng Blackett Bài 22 & tia $\alpha$ Bài 23!) |
| **Người dẫn chuyện** | Giọng dẫn ngoại cảnh (không chiếm khung hình nhân vật) | **`Thái Sơn`** (Nam · Miền Nam) | Trầm ấm, chững chạc kiểu phim tài liệu khoa học, dẫn dắt bối cảnh lịch sử và chốt định nghĩa chuẩn SGK |

---

## 3. Quy chuẩn Khẩu hình Bắt buộc (`Mouthless Rigging Protocol`)

Khi bổ sung bất kỳ tư thế vẽ tay mới nào cho các tập sau:
1. Dùng `extract_clean_rgba` tách nền trắng bảo toàn áo blouse kem.
2. Đo tọa độ đáy nét mũi `nose_ink_bottom_y` trên lưới `5 px`.
3. Chạy `harmonic_erase_mouth` với `nose_safe_y >= nose_ink_bottom_y + 4` để xóa sạch 100% miệng gốc trước khi gắn neo khẩu hình vào `POSE_MOUTH_ANCHORS`.
4. Trích xuất biên độ `RMS` & `ZCR` ở đúng `24 fps` trên kênh thoại đơn lập của từng nhân vật; khóa cứng trạng thái `rest` ở mọi khung hình `RMS < -41 dBFS`.
5. Xuất bảng kiểm cận mặt 7 cột (`Native | Mouthless | rest | m | e | a | o`) ở độ phóng đại `300%` để duyệt trực quan trước khi render.

---

## 4. Quy trình Sản xuất 7 Bước cho Tập Mới (`Bài 22 → Bài 25`)

1. **Đối chiếu SGK & SGV:** Lập ma trận ánh xạ 100% hình vẽ, bảng biểu, công thức, mục *Em có biết* và mô phỏng tương tác trên web sang kịch bản phân cảnh (~20–26 cảnh, `24 fps`).
2. **Tách `synthText` và `captionText`:** Viết phiên âm tiếng Việt tự nhiên cho tên nhà khoa học và kí hiệu toán học trong `synthText`, giữ nguyên chính tả chuẩn SGK trong `captionText` và `.vtt`.
3. **Thu âm Multi-Take (`Take 3 on the Bounce`):** Sinh tối thiểu 3 takes cho các câu cao trào nhận thức; tuyệt đối không ép tốc độ đọc (`atempo` luôn nằm trong khoảng `0,96 – 1,05`).
4. **Dựng Diễn hoạt Vật lí Tất định:** Mọi hàm vẽ `<canvas>` phải là hàm tất định của `frame` (dùng `mulberry32`, không dùng `Math.random()`). Kí hiệu hạt nhân bắt buộc dùng component `<NuclearSymbol A={...} Z={...} el={...} />`.
5. **Phối âm 4 Stems Độc lập (`48 kHz / 16-bit Stereo`):** Xuất riêng `dialogue-stem.wav`, `music-stem.wav` (sidechain ducking `-7,2 dB`), `sfx-stem.wav`, `ambience-stem.wav` và `full-master-mix.wav` chuẩn `-14,0 LUFS`.
6. **Render Chương Độc lập & Bản Full HD:** Kiểm tra `npm run lint` (`0` lỗi ESLint/TS), kết xuất từng chương riêng để kiểm tra chuyển cảnh, sau đó xuất bản gộp `1920 × 1080 @ 24 fps` kèm phụ đề `.vtt`.
7. **Nghiệm thu bằng `ffprobe` & Contact Sheet:** Xác minh độ phân giải, tốc độ khung hình, âm lượng EBU R128 và bảng ảnh trích xuất toàn bộ các cảnh.
