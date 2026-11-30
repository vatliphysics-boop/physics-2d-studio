# ANIMATION STYLE BIBLE — SERIES PHIM HOẠT HÌNH KHOA HỌC VẬT LÍ THPT (MASTER V1.0)

**Video tham chiếu gốc (Golden Reference):** `out/bai-21-phase-c/BAI21-CINEMATIC-MASTER-V1.0.mp4`  
**Độ phân giải & Nhịp khung hình chuẩn:** `1920 × 1080` (16:9 Full HD) • **`24 fps` chuẩn điện ảnh**

---

## 1. Định hướng Mỹ thuật Đã Khóa (Art Direction Lock)

Series sử dụng ngôn ngữ **Original Cinematic Hand-Drawn 2D Animated Science Adventure Film** kết hợp hài hòa 3 không gian thị giác đã được phê duyệt:

1. **Concept A1 — Phòng thí nghiệm Vật lí THPT Việt Nam nắng chiều ấm:**
   - Chất liệu hội họa **gouache trên giấy vẽ hạt lạnh (cold-press cotton paper)** kết hợp nét viền chì màu / mực sepia ấm (`#361D16`).
   - Ánh nắng chiều xuyên qua cửa chớp gỗ tạo luồng tia Tyndall (`1.12x` parallax) và hạt bụi lơ lửng bắt sáng vàng ấm (`#F7DDA4`).
2. **Concept A2 — Phòng tối Chiaroscuro & Thị kính Phát hiện Khoa học:**
   - Tương phản sáng tối kịch tính (`#0B0E17` / `#241914`), tôn vinh ánh kim đồng thau của thị kính (`#B99049`) và chớp sáng huỳnh quang xanh lục bảo (`#34D399` / `#D1FAE5`) hắt trực tiếp lên gò má và đồng tử nhân vật.
3. **Concept A3 — Thế giới Vi mô Hạ nguyên tử Giàu chiều sâu:**
   - Không gian thăm thẳm như vũ trụ hội họa (`#040A12`), mây electron mỏng như sương phấn (`0.75x` parallax) và màn sương lượng tử tiền cảnh (`1.45x` parallax), tạo cảm giác phiêu lưu khám phá thực thụ.

---

## 2. Danh mục Phong cách Tuyệt đối Cấm (Zero-Tolerance Prohibitions)

- **CẤM** phong cách quảng cáo thương mại điện tử (Shopee/Lazada), corporate flat vector explainer, mascot marketing trẻ con.
- **CẤM** nhân vật cắt ghép từ hình học cơ bản hoặc đứng yên như sticker.
- **CẤM** biến storyboard tĩnh thành slideshow chỉ bằng zoom/pan/fade/rung ảnh (Ken-Burns).
- **CẤM** giao diện giống dashboard, nhãn tên bài học cố định ở góc khung hình, hộp thông tin đồ họa thông tin (infographic boxes), hiệu ứng neon lòe loẹt.
- **CẤM** phụ đề karaoke đổi màu từng từ. Phụ đề phải đặt thấp ở đáy khung hình (`bottom: 54px`), chữ sáng ấm (`#FAF6EC` / `#FFF6D6`), bóng đổ mềm điện ảnh, không đóng khung hộp đen thô.

---

## 3. Tiêu chuẩn Chuyển động & Ngôn ngữ Góc máy (24 FPS)

1. **Nguyên tắc Diễn xuất Nhân vật:**
   - Chuyển đổi tư thế chính (Key/Breakdown poses) theo nhịp **stepped cel swap** dứt khoát đúng pha chớp mắt hoặc pha lấy đà (*anticipation dip*), **tuyệt đối không dùng cross-dissolve mờ chồng (`50%/50% opacity`) giữa hai góc đầu khác nhau** gây bóng ma hai khuôn mặt.
   - Bắt buộc có chuyển động thứ cấp (*secondary & overlapping action*) bằng Canvas 2D cho tóc mai, đuôi tóc, vạt áo blouse, dải khăn năng lượng, ánh mắt và nhịp thở lồng ngực.
2. **Chiều sâu Đa lớp (Multi-Plane Parallax):**
   - Mọi cảnh phải có tối thiểu **3 lớp chiều sâu**: Hậu cảnh xa (`0.35x–0.55x`), Mặt phẳng diễn xuất chính (`1.0x`), và Tiền cảnh/Ánh sáng khí quyển (`1.12x–1.45x`).
3. **Chuyển động Camera Có Chủ đích:**
   - Chỉ sử dụng các chuyển động máy quay mang ý nghĩa kể chuyện từ `SERIES_CAMERA_PRESETS` (`establishingFollowWalk`, `intimateOtsPushIn`, `macroToMicroDive`, `subatomicLateralTrack`, `darkroomRecoilRelease`) với đường cong gia tốc mượt (`Easing.out` / `Easing.inOut`).
4. **Hiệu năng Kết xuất GPU:**
   - Sử dụng lớp chất liệu hạt giấy tiền kết xuất `paper-grain-1080p.jpg` qua `<Img>` với `mixBlendMode: "soft-light"`. Không dùng bộ lọc SVG `<feTurbulence>` toàn màn hình theo thời gian thực để bảo đảm tốc độ render nhanh và ổn định.
