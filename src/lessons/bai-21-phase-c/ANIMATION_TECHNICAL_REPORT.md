# BÁO CÁO KỸ THUẬT HOẠT HÌNH GIAI ĐOẠN C (ANIMATION TECHNICAL REPORT)

**Dự án:** Phim hoạt hình khoa học 2D điện ảnh — *Bài 21: Cấu trúc hạt nhân (Vật lí 12)*  
**Độ phân giải & Tốc độ khung hình:** `1920 × 1080` Full HD @ **`24 fps` chuẩn điện ảnh** (`504 frames = 21.00s`)  
**Định hướng mỹ thuật đã khóa:** Kết hợp **Concept A1** (phòng thí nghiệm THPT Việt Nam nắng chiều ấm gouache & chì màu), **Concept A2** (phòng tối chiaroscuro & thị kính lấp lánh `ZnS`), và **Concept A3** (vũ trụ hạ nguyên tử giàu chiều sâu hội họa).

---

## 1. Kiến trúc Tách lớp RGBA & Character Rigging (Không dùng Ken-Burns ảnh tĩnh)

Toàn bộ nhân vật trong bản phim Giai đoạn C được tách khỏi bối cảnh thành **21 sprite `.png` RGBA nền trong suốt** qua pipeline xử lý ảnh [extract-phase-c-rgba-sprites.py](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/scripts/extract-phase-c-rgba-sprites.py) lưu tại `public/art-direction/phase-c-sprites/`:

1. **Khử nền trắng bảo toàn áo blouse trắng (Flood-Fill + Color Decontamination):**
   - Thay vì lọc ngưỡng màu toàn cục làm thủng áo blouse trắng kem, trang vở và lòng trắng mắt của Linh, thuật toán flood-fill từ biên ngoài kết hợp nhận diện vùng trống nội bộ giữa hai chân/tay và khử viền trắng bán trong suốt (`alpha unmixing` trên dải biên `2px`).
   - Toàn bộ 21 sprite được kiểm chứng trực quan trên bảng cờ tối (`phase-c-sprites-qa-checkerboard.jpg`) đảm bảo **0 quầng trắng (zero white halo)** và **100% độ đặc của áo blouse/mắt**.
2. **Chuẩn hóa tâm xoay (Anchor/Pivot Registration):**
   - **Bộ bước đi của Linh (`Shot 1`, 4 cels `380×700`):** Đăng ký trục dọc theo trung tâm thân trên và điểm chạm đế giày (`y = 676`) để chân bước qua lại tự nhiên mà thân trên không bị giật ngang.
   - **Bộ diễn xuất trung cảnh cận vai của Linh (`Shot 2`, 3 poses `480×660` + 4 khẩu hình + 1 mí mắt nhắm + viên bi rời):** Đăng ký theo đỉnh hộp sọ `(195, 24)` để khớp chính xác tọa độ miệng `(206, 180, -4°)` và mắt `(193, 131, -4°)` bằng mặt nạ feather hình elip cosin không lộ viền ghép.
   - **Bộ hành động & phản ứng của Alpha (`Shots 3 & 5`, 4 poses `480×520`):** Tách riêng 4 tư thế hành động cực đại (`Wave`, `Sprinter Coil`, `Supersonic Launch`, `Mid-Air Comedic Shock`).
   - **Bộ phản ứng cận cảnh phòng tối của Linh (`Shot 6`, 3 busts `440×560` + thị kính đồng thau rời `360×360`):** Đăng ký đỉnh đầu `(200, 24)` phục vụ chuyển động giật lùi thực sự khỏi thị kính khi tia `ZnS` lóe sáng.

---

## 2. Các Nguyên lý Hoạt hình Truyền thống Đã Triển khai (`PhaseCCharacterRigs.tsx`)

| Cảnh | Nhân vật & Tư thế chính (Key / Breakdown) | Nguyên lý hoạt hình & Chuyển động thứ cấp (Secondary / Overlap) |
| :--- | :--- | :--- |
| **SB-01** (`Frames 0..52`) | **Linh bước tới bàn thí nghiệm:** Chu kỳ 4 cels vẽ tay (`Contact` → `Down` → `Passing` → `Arrive Reach`) phơi sáng trên nhịp `2s/3s` chuẩn `24fps`, dịch chuyển thực trên sàn phòng thí nghiệm (`x: 1470 → 1085`) và giảm tốc `ease-out` khi dừng trước bộ thí nghiệm. | Nhún trọng tâm cơ thể (`hipBobY ±7.5px`), bóng đổ dưới đế giày co giãn theo pha tiếp đất, nghiêng thân đón quán tính dừng, và lớp Canvas 2D vẽ lọn tóc sau gáy + vạt áo blouse bay trễ pha `3 frames` (overlapping action). |
| **SB-02** (`Frames 52..220`) | **Linh đặt câu hỏi & nâng viên bi:** 3 pha diễn xuất (`Pose A` chống cằm suy tư → `Pose B` nâng viên bi thủy tinh lên ngang tầm mắt → `Pose C` giữ bi trước ngực & mở bàn tay đặt câu hỏi), kèm cầu nối trung gian viên bi hạ xuống mượt mà. | **Anticipation dip** (`+7.5px`) trước khi nâng tay; **4 khẩu hình (`rest`, `m`, `a`, `o`)** bám sát năng lượng âm thanh thực `24fps`; **chớp mắt 3 pha tự nhiên** tại các nhịp nghỉ (`f=26, 92, 148`); **đốm sáng con ngươi dịch chuyển** nhìn theo viên bi; lọn tóc mai đung đưa dưới nắng chiều + hào quang khúc xạ qua viên bi. |
| **SB-03** (`Frames 220..288`) | **Alpha chào, lấy đà & phóng đi:** `Pose 1` (ngồi vẫy tay tự tin) → `Pose 2` (lùi thân `-48px`, nén lò xo `squash 0.91×1.07` tích tụ năng lượng) → `Pose 3` (bật phóng gia tốc bậc ba `stretch 1.24×0.85`). | Dải khăn năng lượng mặt trời vẽ bằng đường cong Bézier Canvas 2D bay phần phật, vệt xé gió siêu thanh, và **biến hình mượt mà (`Frames 278..286`) sang mô hình vật lí 4 nucleon (`2 proton + 2 neutron`)** trước khi đi vào lá vàng. |
| **SB-04 & SB-05** (`Frames 288..404`) | **Tán xạ Coulomb `> 135°` & phản ứng bất ngờ của Alpha:** Trong miền vi mô, tương tác vật lí do cụm **4 nucleon $\text{}_{2}^{4}\text{He}^{2+}$** thực hiện 100% không va chạm cơ học; tại `SB-05`, hình bóng bán trong suốt của Alpha (`Pose 4` choáng váng giơ hai tay đỡ) trượt lùi giảm tốc bên cạnh hạt vật lí. | Giữ ranh giới sư phạm rõ ràng giữa nhân vật kể chuyện và thực thể vật lí; dải khăn vàng bị quán tính quật ngược về phía trước hướng về hạt nhân vàng `+79e`; rung chấn cực cận tại điểm periapsis (`Frame 342`). |
| **SB-06** (`Frames 404..504`) | **Phòng tối, chớp sáng `ZnS` & phát hiện Eureka:** `Bust 1` (nghiêng sát thị kính đồng thau tiền cảnh) → tại `Frame 408` tia xanh lục `ZnS` bùng sáng, Linh **giật mình rút lùi đầu `-52px`** sang `Bust 2` → chuyển sang `Bust 3` mỉm cười chỉ tay phấn khích. | Ánh sáng xanh lục `ZnS` hắt lên tròng mắt, sống mũi và vành đồng thau của thị kính; lọn tóc văng trễ theo cú giật lùi; khẩu hình phụ âm khép môi (`m`, `o`, `rest`) cân chỉnh sắc độ phòng tối + chớp mắt tự nhiên. |

---

## 3. Đồng bộ Khẩu hình Thực tế 24 FPS (Audio-Driven Lip-Sync)

- Dữ liệu biên độ RMS và ước lượng tần số cắt không (`ZCR`) được trích xuất trực tiếp từ file WAV giọng đọc thực tế (`48 kHz`) ở chu kỳ chính xác `1/24s` (`41.67 ms/frame`).
- Khi nhân vật im lặng (`energy < ngưỡng thoại`), khẩu hình khóa chặt ở trạng thái `rest` — **tuyệt đối không có hiện tượng miệng đóng mở ngẫu nhiên theo hàm sin**.
- Các phụ âm môi tiếng Việt (*mận, màn, mười, mỏng, mang*) kích hoạt khẩu hình khép môi `m`; các nguyên âm tròn môi (*Thomson, thôi, phóng, nhỏ, khối*) kích hoạt `o`; các nguyên âm mở (*alpha, vàng, ngàn, hạt, sáng*) kích hoạt `a` với biên độ dọc tỉ lệ thuận với RMS từng frame.

---

## 4. Ranh giới Kỹ thuật Trung thực (Technical Transparency)

1. **Kết hợp Cel vẽ tay đa tư thế (Multi-Pose Hand-Drawn Cels) + Biến dạng khớp/lớp Canvas 2D:** Đây là phương pháp *hybrid tradigital cutout + multi-cel exposure* chuẩn cho studio 2D độc lập — kết hợp các tư thế chính/trung gian vẽ tay gouache chất lượng minh họa cao với chuyển động phụ Canvas 2D (tóc, vạt áo, khăn, ánh mắt, mí mắt, khẩu hình), không phải hoạt hình vẽ tay lại 100% từng khung hình đơn lẻ (`full paperless 24 unique drawings/sec`).
2. **Giọng lồng tiếng hiện tại:** Đang sử dụng các bản thu chọn lọc tốt nhất từ engine nội bộ miễn phí `VieNeu-TTS v3 Turbo` (`48 kHz`, giọng miền Nam `Mỹ Duyên` & `Adam`), được đạo diễn hậu kỳ khoảng nghỉ kịch tính (`0.46s` im lặng tuyệt đối trước cú bật ngược Coulomb) và xuất kèm stem riêng để nghiệm thu độc lập. Khi có WAV thu từ Google AI Studio (`Gemini TTS`) hoặc diễn viên thật, chỉ cần chạy `scripts/import-ai-studio-wav.mjs` và tái tổng hợp bảng lip-sync `24fps` tự động.
