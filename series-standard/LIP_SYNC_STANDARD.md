# LIP SYNC STANDARD — TIÊU CHUẨN ĐỒNG BỘ KHẨU HÌNH TIẾNG VIỆT (MASTER V1.0)

**Mô-đun chuẩn tham chiếu:**
- `scripts/build-mouthless-and-visemes.py`
- `src/lessons/bai-21-phase-c/linh-syllable-lipsync-24fps.ts`
- `src/lessons/bai-21-phase-c/PhaseCCharacterRigs.tsx` (`LINH_FACIAL_ANCHORS`)

---

## 1. Nguyên tắc Sống còn: Cấm Tuyệt đối Hiện tượng "Hai Miệng" hoặc Lệch Mũi

1. **Bắt buộc Xóa sạch Miệng gốc trên Sprite nền (`*-mouthless.png`):**
   - **TUYỆT ĐỐI CẤM** đặt sprite khẩu hình động đè trực tiếp lên khuôn mặt vẫn còn miệng vẽ gốc bên dưới.
   - Mọi tư thế đầu có thoại bắt buộc phải tạo bản nền vùng miệng sạch (`*-mouthless.png`) bằng thuật toán nội suy da **Skin-Only Boundary Harmonic Inpainting** (chỉ lấy mẫu các pixel da ấm xung quanh, khóa bảo vệ vùng cánh mũi phía trên, đường viền cằm phía dưới và mái tóc tối màu bên cạnh để không bị lem màu tóc vào má).
2. **Tọa độ Khẩu hình Tương đối Riêng biệt cho Từng Tư thế (`Per-Pose Head-Relative MouthAnchor`):**
   - **CẤM** dùng chung một tọa độ `(x, y)` miệng cố định cho nhiều tư thế đầu khác nhau.
   - Mỗi tư thế đầu (`ots-a`, `ots-b`, `ots-c`, `ecu-2`, `ecu-3`, ...) phải khai báo `MouthAnchor { cx, cy, width, height, rotDeg, prefix }` riêng biệt trong **không gian tọa độ cục bộ của đầu nhân vật** để khẩu hình luôn di chuyển, xoay (`rotate`), phóng đại (`scale`) và trượt camera (`pan/zoom`) gắn chặt 100% với hộp sọ nhân vật.
   - Nếu bàn tay/ngón tay nhân vật đặt trước cằm/miệng (như tư thế suy tư `Pose A`), phải tách bàn tay thành lớp tiền cảnh riêng (`*-hand-fg.png`) đặt **phía trên** lớp khẩu hình.
3. **Cấm Cross-Dissolve Giữa Hai Tư thế Đầu Có Vị trí Miệng Khác nhau:**
   - Khi chuyển đổi giữa hai tư thế diễn xuất (`Pose A → B`, `Pose B → C`, `ECU 2 → 3`), bắt buộc chuyển cel dứt khoát (`1-frame stepped swap`) đúng vào **pha chớp mắt hoặc nhịp nghỉ lấy hơi** — cấm hòa mờ `opacity` kéo dài nhiều frame gây hiện tượng bóng ma hai miệng.

---

## 2. Bộ Khẩu hình Gouache Đồng bộ Ánh sáng & Ngữ âm Tiếng Việt (24 FPS)

Mỗi môi trường ánh sáng (Phòng sáng nắng ấm `Concept A1` vs Phòng tối `Concept A2`) phải có bộ khẩu hình vẽ gouache đã cân chỉnh khớp màu da cục bộ (`0.0` viền ghép):

| Mã Viseme | Vai trò Ngữ âm Tiếng Việt & Biểu cảm | Ví dụ Âm tiết Thực tế |
| :---: | :--- | :--- |
| **`rest`** | Môi khép tự nhiên bình tĩnh khi nhân vật không nói. | Khoảng lặng nâng viên bi (`Frames 72..101`). |
| **`curious`** | Môi hé nhẹ tò mò phù hợp biểu cảm nghi vấn sau câu hỏi. | Nghỉ dấu phẩy & sau câu hỏi *"...được ta?"* (`Frames 148..154`, `213..220`). |
| **`smile`** | Môi cười rạng rỡ phù hợp niềm vui khám phá cuối cảnh. | Sau câu kết Eureka (`Frames 494..504`). |
| **`m`** | Khép hai môi / môi-răng / môi-mạc: phụ âm đầu `m-, b-, p-, ph-, v-` và âm cuối `-m, -p`, đặc biệt vần môi hóa tiếng Việt `-ong/-ung [ŋ͡m]`, `-ôt/-ôp`. | *viên, **bi**, là**m**, al-**pha**, **m**ình, **v**ừa, **ph**át, **m**ộ**t**, **b**í, **m**ật, **b**ên, tro**ng***. |
| **`e`** | Nguyên âm dẹt không tròn môi & âm đầu lưỡi (`ê, i, e, ơ, đ, t, n, s, k, h, -n, -t, -c`). | *đã, **nếu**, nguyên, **kín**, **hình**, **hiện***. |
| **`a`** | Nguyên âm độ mở rộng (`a, ă, â, oa`). | *kh**oan**, đ**ặc**, l**àm**, s**ao**, h**ạt**, q**ua**, ph**át**, m**ật***. |
| **`o`** | Nguyên âm tròn môi & âm đệm môi (`ô, o, u, ư, uô, ươ, qu-, uy-, -o, -u`). | *nế**u**, **nguy**ên, t**ử**, nh**ư**, **xuy**ên, **qu**a, đ**ược**, t**ụi**, m**ột**, tr**ong***. |

---

## 3. Quy trình Kiểm định Phóng đại 400% Trước Khi Xuất Master

1. Chạy kiểm tra chồng khít trên bảng `mouthless_and_visemes_verify.jpg` ở độ phóng đại `400%` cho toàn bộ các tư thế đầu.
2. Sau khi render MP4, trích xuất **Contact Sheet Phóng đại Khuôn mặt** trên các đoạn thoại cận cảnh (tối thiểu `8` khung hình xuyên suốt các âm tiết `m`, `a`, `o`, `e` và `rest`) để xác nhận bằng mắt thường: **1 miệng duy nhất, đúng trục giải phẫu dưới nhân trung, đồng nhất nét vẽ và ánh sáng**.
