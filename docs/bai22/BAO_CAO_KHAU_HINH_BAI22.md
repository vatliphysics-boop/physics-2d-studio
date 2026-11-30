# BÁO CÁO KIỂM ĐỊNH KHẨU HÌNH & DIỄN XUẤT NHÂN VẬT — BÀI 22 (RIGGING V3.0)

- **Tập phim:** *HÀNH TRÌNH KHÁM PHÁ VẬT LÍ — Tập 02: Bí mật năng lượng bên trong hạt nhân*
- **Mô-đun kỹ thuật:**
  - [verify-bai22-mouthless-rigs.py](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/scripts/verify-bai22-mouthless-rigs.py)
  - [bai22-character-rigs.tsx](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/src/episodes/bai22/rigs/bai22-character-rigs.tsx)
  - [mouth-anchors-bai22.json](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/public/art/bai22/character-sprites/mouth-anchors-bai22.json)
- **Bảng ảnh kiểm tra 300% & cận mặt thực tế:**
  - [mouth_qa_bai22_linh.jpg](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/output/bai22/docs/mouth_qa_bai22_linh.jpg)
  - [mouth_qa_bai22_alpha.jpg](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/output/bai22/docs/mouth_qa_bai22_alpha.jpg)
  - [closeup_scenes_mouth_sheet.jpg](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio-bai22/output/bai22/docs/closeup_scenes_mouth_sheet.jpg)

---

## 1. Bốn Biện pháp Kỹ thuật Triệt tiêu Hoàn toàn Lỗi Lệch Mũi & Hai Miệng (Nâng cấp V3.0)

1. **100% Đế Mặt Không Miệng (`16/16 Mouthless Base Sprites`):**
   - Khác với bản cũ còn chừa lại pose suy tư `linh-ots-pose-a-ponder` có miệng vẽ tĩnh, ở Bài 22 toàn bộ **10/10 tư thế của Linh** và **6/6 tư thế thoại của Alpha** đều được xử lí bằng thuật toán nội suy điều hòa Dirichlet ($\nabla^2 u = 0$) kèm rào bảo vệ mũi `y >= nose_safe_y` và rào bảo vệ cằm/ngón tay `chin_safe_y_bottom`. Không một tư thế nào còn nét miệng gốc bên dưới.
2. **Khóa Giải phẫu Trục Hàm Trên (`transformOrigin: "50% 18%"`):**
   - Trong giải phẫu học khuôn mặt, môi trên gắn cố định dưới nhân trung, chỉ có hàm dưới hạ xuống khi mở khẩu hình lớn (`a`, `o`, `e`). Rig V3.0 đặt tâm biến dạng `scaleY` tại `50% 18%` (sát viền môi trên) thay vì `50% 50%`, đảm bảo khi biên độ âm thanh tăng cao, miệng chỉ mở rộng xuống phía cằm (`+Y`), **không bao giờ đẩy rìa môi trên dịch lên phía chóp mũi**.
3. **Chuyển đổi Tư thế Đầu Tức thời (`1-Frame Clean Cel Swap`):**
   - Tuyệt đối không dùng `opacity` cross-fade giữa hai tư thế đầu khác góc nghiêng, loại bỏ 100% hiện tượng bóng mờ hai khuôn mặt chồng nhau.
4. **Tách Kênh Âm thanh Đơn lập 24fps (`linhMono` vs. `alphaMono`):**
   - Khẩu hình của Linh chỉ đọc từ sóng âm kênh riêng `Mỹ Duyên`; khẩu hình của Alpha chỉ đọc từ sóng âm kênh riêng `Adam`; khi Người dẫn chuyện (`Thái Sơn`) thuyết minh hoặc khi `RMS < -41 dBFS`, cả hai nhân vật đều khóa tĩnh ở khẩu hình nghỉ tự nhiên (`rest` / `smile`).

---

## 2. Bảng Kiểm định Tọa độ Neo Khẩu hình 16/16 Tư thế Nhân vật Bài 22

| Nhân vật & Mã Pose | Đáy nét mũi (`noseInkBottomY`) | Tâm neo miệng `(X, Y)` | Kích thước `(W × H)` | Góc nghiêng | Khoảng hở an toàn dưới mũi | Kết luận |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `linh-ots-pose-a-ponder` | `171 px` | `(228, 186)` | `43 × 27 px` | `-2,5°` | **`+7,44 px`** | **ĐẠT** |
| `linh-ots-pose-b-lift-marble` | `170 px` | `(232, 187)` | `44 × 29 px` | `-5,0°` | **`+8,88 px`** | **ĐẠT** |
| `linh-ots-pose-c-question` | `172 px` | `(225, 190)` | `44 × 29 px` | `-1,5°` | **`+9,88 px`** | **ĐẠT** |
| `linh-ecu-1-focus` | `260 px` | `(252, 282)` | `68 × 44 px` | `+2,0°` | **`+9,68 px`** | **ĐẠT** |
| `linh-ecu-2-startle` | `229 px` | `(256, 256)` | `62 × 42 px` | `-1,5°` | **`+15,24 px`** | **ĐẠT** |
| `linh-ecu-3-eureka` | `231 px` | `(249, 257)` | `72 × 46 px` | `+3,5°` | **`+13,12 px`** | **ĐẠT** |
| `linh-master-1-microscope` | `152 px` | `(249, 169)` | `36 × 24 px` | `+4,0°` | **`+10,28 px`** | **ĐẠT** |
| `linh-master-2-notebook` | `158 px` | `(235, 173)` | `42 × 27 px` | `+2,0°` | **`+7,44 px`** | **ĐẠT** |
| `linh-master-3-explain` | `148 px` | `(245, 166)` | `48 × 30 px` | `0,0°` | **`+9,60 px`** | **ĐẠT** |
| `linh-master-4-viewer` | `151 px` | `(224, 168)` | `48 × 30 px` | `0,0°` | **`+8,60 px`** | **ĐẠT** |
| `alpha-pose-1-wave` | `154 px` | `(291, 167)` | `31 × 20 px` | `-8,0°` | **`+7,40 px`** | **ĐẠT** |
| `alpha-pose-4-shock` | `122 px` | `(321, 141)` | `34 × 24 px` | `0,0°` | **`+12,28 px`** | **ĐẠT** |
| `alpha-master-1-timetravel` | `70 px` | `(295, 81)` | `30 × 19 px` | `-3,0°` | **`+5,68 px`** | **ĐẠT** |
| `alpha-master-2-count22` | `54 px` | `(261, 65)` | `29 × 19 px` | `-2,0°` | **`+5,68 px`** | **ĐẠT** |
| `alpha-master-3-ponder` | `174 px` | `(215, 182)` | `25 × 16 px` | `+4,0°` | **`+3,52 px`** | **ĐẠT** |
| `alpha-master-4-invite` | `58 px` | `(272, 69)` | `30 × 19 px` | `0,0°` | **`+5,68 px`** | **ĐẠT** |

**Kết luận nghiệm thu khẩu hình:** **ĐẠT 100%** — Mỗi khuôn mặt chỉ có đúng một miệng duy nhất, chuyển động đồng bộ 100% cùng đầu và cơ thể nhân vật.
