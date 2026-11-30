# QUALITY ACCEPTANCE CHECKLIST — PHIẾU NGHIỆM THU CHUẨN MASTER V1.0

Mọi tập phim mới trong series **Phim hoạt hình khoa học Vật lí THPT** phải tích đạt **100% các mục dưới đây** trước khi trình người dùng nghiệm thu:

---

## A. Kiểm định Mỹ thuật & Hoạt hình 24 FPS
- [ ] Đúng chuẩn `1920 × 1080`, `24 fps`, phong cách vẽ tay gouache & chì màu điện ảnh (Concept A1 + A2 + A3).
- [ ] **0%** yếu tố quảng cáo thương mại điện tử, flat vector, mascot sticker, hộp dashboard hay nhãn bài học cố định ở góc màn hình.
- [ ] Nhân vật có chuyển động cơ thể thực sự (bước chân, chuyển trọng tâm, thao tác tay với dụng cụ, nghiêng đầu, rút lùi phản xạ), chuyển động thứ cấp (tóc, vạt áo, khăn) và chớp mắt tự nhiên.
- [ ] Chuyển cảnh tư thế đầu dứt khoát theo cel (`stepped cel swap`), không dùng hòa mờ `opacity` gây bóng ma hai đầu.
- [ ] Bối cảnh tách tối thiểu 3 lớp chiều sâu parallax với chuyển động máy quay có chủ đích.

## B. Kiểm định Khẩu hình & Biểu cảm (Zero Double-Mouth Gate)
- [ ] Toàn bộ tư thế nhân vật có thoại đều dùng sprite nền đã xóa sạch miệng gốc (`*-mouthless.png`).
- [ ] Mỗi tư thế khuôn mặt có `MouthAnchor` và `EyeAnchor` riêng theo hệ tọa độ đầu cục bộ.
- [ ] Đã kiểm tra phóng đại `400%` xác nhận **không lệch lên mũi, không lộ miệng gốc phía dưới, không lệch viền màu da**.
- [ ] Khẩu hình khớp âm tiết tiếng Việt (`m/b/ph/v/-m/-ong`, `a`, `e`, `o`) và trở về trạng thái biểu cảm tự nhiên (`rest` / `curious` / `smile`) khi ngừng nói.

## C. Kiểm định Chính xác Khoa học (SGK Vật lí 12 — Kết nối tri thức)
- [ ] Mọi cấu trúc vi mô (số proton, neutron, điện tích hạt nhân `+Ze`, chiều lực, quỹ đạo trường) đúng tuyệt đối theo SGK.
- [ ] Tương tác tĩnh điện / từ trường được biểu diễn đúng bản chất tương tác từ xa, không vẽ thành va chạm cơ học sai bản chất.
- [ ] Tỉ lệ phân bố thống kê của chùm hạt đúng thực nghiệm.
- [ ] Hiển thị đầy đủ ghi chú tinh tế góc dưới phải khi mô hình vi mô không vẽ theo tỉ lệ kích thước thực.

## D. Kiểm định Âm thanh, Kỹ thuật Xuất file & Bảo toàn Hệ thống
- [ ] Xuất đủ 5 WAV stems `48 kHz / 16-bit Stereo` đồng bộ từng mẫu; bản Master đạt `-14.0 LUFS` (`±0.5 LU`), True Peak `≤ -1.0 dBFS`.
- [ ] Có khoảng lặng kịch tính (`≥ 0.4s`, `-∞ dBFS`) trước điểm bùng nổ khám phá khoa học.
- [ ] Phụ đề điện ảnh sạch ở đáy khung hình, không dùng hiệu ứng karaoke nhiều màu.
- [ ] `npm run lint` (`eslint src && tsc`) đạt `0 errors, 0 warnings`.
- [ ] Kiểm chứng thực tế file MP4 bằng `FFprobe`, xuất Contact Sheet kiểm định trực quan và mở sẵn trên Remotion Studio.
- [ ] Bảo toàn 100% các bản xuất cũ, website NCKH và mô phỏng tương tác hiện hữu; không gọi API trả phí khi chưa được phép.
