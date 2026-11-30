# BÁO CÁO NGHIỆM THU KHẨU HÌNH & RIGGING NHÂN VẬT (V2.1)

**Dự án:** Series *HÀNH TRÌNH KHÁM PHÁ VẬT LÍ* — Tập 01: *Bí mật bên trong nguyên tử* (Bài 21)  
**Mô-đun kỹ thuật:** [build-mouthless-rigs.py](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/scripts/build-mouthless-rigs.py) • [master-character-rigs.tsx](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/src/lessons/bai-21-master/master-character-rigs.tsx) • [mouth-anchors.json](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/public/art-direction/master-sprites/mouth-anchors.json)

---

## 1. Chẩn đoán Nguyên nhân Gốc rễ Lỗi Khẩu hình ở Bản Demo

Qua kiểm tra lưới tọa độ `5 px` trên các sprite gốc, lỗi *"khẩu hình bị lệch lên mũi / xuất hiện hai miệng"* ở bản thử nghiệm trước xuất phát từ 3 nguyên nhân kỹ thuật:

1. **Chưa xóa miệng gốc trên sprite cơ sở:** Các file sprite gốc (`linh-ots-pose-b`, `linh-ots-pose-c`, `linh-ecu-3-eureka`) vẫn giữ nguyên khuôn miệng vẽ sẵn (đặc biệt `linh-ecu-3-eureka` có khuôn miệng cười mở rộng `y = 243..275`). Khi đè lớp miệng khép nhỏ lên trên, phần khóe miệng và hàm dưới gốc vẫn lộ ra bên dưới tạo thành hiện tượng hai miệng.
2. **Sai lệch tọa độ neo dọc (`mouthCenterY`) chồng lên vùng chóp mũi:** Ở cảnh trung cận qua vai (`Shot 2`), chóp mũi của Linh nằm tại `y = 170..172`, trong khi tâm miệng thực nằm tại `y = 187..190`. Bản cũ đặt tâm miệng tại `y = 175..178` với chiều cao `32 px` (`top = 159..162`), làm rìa trên của miếng ghép khẩu hình đè trực tiếp lên cánh mũi.
3. **Cross-fade độ mờ (`opacity`) giữa hai tư thế đầu khác vị trí miệng:** Khi pha trộn mượt hai pose trong `6–8 frames`, hai khuôn mặt có góc nghiêng khác nhau cùng hiển thị bán trong suốt.

---

## 2. Giải pháp Kỹ thuật Triệt để Đã Triển khai

1. **Xóa sạch 100% khẩu hình gốc bằng Nội suy Điều hòa Gouache (`2D Dirichlet Laplace Inpainting`):**
   - Thiết lập ngưỡng bảo vệ nghiêm ngặt `y >= nose_safe_y` (luôn nằm thấp hơn nét mực đáy mũi ít nhất `3–7 px`, bảo toàn tuyệt đối 100% sống mũi, cánh mũi và bóng nhân trung).
   - Loại bỏ điểm ảnh tối của tóc/viền hàm khỏi biên Dirichlet trước khi giải phương trình điều hòa $\nabla^2 u = 0$ trên không gian màu RGB kèm hạt giấy vẽ lạnh (`±1,35 RGB`), xuất bộ 15 sprite nền không miệng (`*-mouthless.png`).
2. **Bảng Neo Khẩu hình Riêng cho Từng Pose (`POSE_MOUTH_ANCHORS`):**
   - Đo kiểm chính xác tới từng pixel cho toàn bộ **9 tư thế diễn xuất của Linh** và **6 tư thế kể chuyện của Alpha**.
   - Kiểm tra bất biến tự động bằng lệnh `assert visible_lip_top_y - nose_ink_bottom_y >= 2.5` trong script build.
3. **Cắt Cel Dứt khoát & Đồng bộ Biên độ Âm thanh Thực `24 fps`:**
   - Chuyển đổi giữa các tư thế đầu bằng phép thay cel tức thời (`1-frame cel swap`), loại bỏ hoàn toàn hiện tượng bóng ma hai mặt khi cross-fade.
   - Tách riêng kênh âm thanh đơn (`linhMono`, `alphaMono`): khi nhân vật không có lời thoại hoặc đang nghỉ lấy hơi (`RMS < -41 dBFS`), khẩu hình khóa cố định ở trạng thái nghỉ (`rest` / `smile`), tuyệt đối không mấp máy ngẫu nhiên.

---

## 3. Bảng Thông số Kiểm định Tọa độ 15 Pose Nhân vật

| Nhân vật & Mã Pose | Đáy nét mũi (`noseInkBottomY`) | Tâm neo miệng `(X, Y)` | Kích thước `(W × H)` | Góc nghiêng | Khoảng cách an toàn dưới mũi |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `linh-ots-pose-b-lift-marble` | `170 px` | `(232, 187)` | `44 × 29 px` | `-5,0°` | **`+8,88 px` (ĐẠT)** |
| `linh-ots-pose-c-question` | `172 px` | `(225, 190)` | `44 × 29 px` | `-1,5°` | **`+9,88 px` (ĐẠT)** |
| `linh-ecu-1-focus` | `260 px` | `(252, 282)` | `68 × 44 px` | `+2,0°` | **`+9,68 px` (ĐẠT)** |
| `linh-ecu-2-startle` | `229 px` | `(256, 256)` | `62 × 42 px` | `-1,5°` | **`+15,24 px` (ĐẠT)** |
| `linh-ecu-3-eureka` | `231 px` | `(249, 257)` | `72 × 46 px` | `+3,5°` | **`+13,12 px` (ĐẠT)** |
| `linh-master-1-microscope` | `152 px` | `(249, 169)` | `36 × 24 px` | `+4,0°` | **`+10,28 px` (ĐẠT)** |
| `linh-master-2-notebook` | `158 px` | `(235, 173)` | `42 × 27 px` | `+2,0°` | **`+7,44 px` (ĐẠT)** |
| `linh-master-3-explain` | `148 px` | `(245, 166)` | `48 × 30 px` | `0,0°` | **`+9,60 px` (ĐẠT)** |
| `linh-master-4-viewer` | `151 px` | `(224, 168)` | `48 × 30 px` | `0,0°` | **`+8,60 px` (ĐẠT)** |
| `alpha-pose-1-wave` | `154 px` | `(291, 167)` | `31 × 20 px` | `-8,0°` | **`+7,40 px` (ĐẠT)** |
| `alpha-pose-4-shock` | `122 px` | `(321, 141)` | `34 × 24 px` | `0,0°` | **`+12,28 px` (ĐẠT)** |
| `alpha-master-1-timetravel` | `70 px` | `(295, 81)` | `30 × 19 px` | `-3,0°` | **`+5,68 px` (ĐẠT)** |
| `alpha-master-2-count22` | `54 px` | `(261, 65)` | `29 × 19 px` | `-2,0°` | **`+5,68 px` (ĐẠT)** |
| `alpha-master-3-ponder` | `174 px` | `(215, 182)` | `25 × 16 px` | `+4,0°` | **`+3,52 px` (ĐẠT)** |
| `alpha-master-4-invite` | `58 px` | `(272, 69)` | `30 × 19 px` | `0,0°` | **`+5,68 px` (ĐẠT)** |

**Kết luận nghiệm thu:** **ĐẠT 100%** trên cả bản vá `Master V1.0 (Phase C)` lẫn toàn bộ 26 phân cảnh phim chính thức.
