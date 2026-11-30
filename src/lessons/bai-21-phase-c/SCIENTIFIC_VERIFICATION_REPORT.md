# BÁO CÁO KIỂM CHỨNG KHOA HỌC GIAI ĐOẠN C (SCIENTIFIC VERIFICATION REPORT)

**Dự án:** Phim hoạt hình khoa học 2D điện ảnh — *Bài 21: Cấu trúc hạt nhân (Vật lí 12 — CTGDPT 2018)*  
**Mô-đun kiểm chứng:** [SubatomicPhysicsCanvas24.tsx](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/src/lessons/bai-21-phase-c/SubatomicPhysicsCanvas24.tsx) & [PhaseCCharacterRigs.tsx](file:///Users/vodoandangkhoi/Documents/VIDEO%20KHOA%20HỌC%20NGẮN/physics-2d-studio/src/lessons/bai-21-phase-c/PhaseCCharacterRigs.tsx)

---

## 1. Bảng Đối chiếu Các Yêu cầu Khoa học Bắt buộc

| STT | Tiêu chuẩn Vật lí Hạt nhân (SGK Vật lí 12) | Trạng thái | Cơ chế Đảm bảo trong Code & Hình ảnh |
| :---: | :--- | :---: | :--- |
| **1** | **Khắc phục triệt để lỗi thừa nucleon ở `SB-04`: Hạt $\alpha$ luôn gồm ĐÚNG 2 proton + 2 neutron (`4 nucleon`, $\text{}_{2}^{4}\text{He}^{2+}$)** | **ĐẠT 100%** | Hằng số kiểu bất biến `EXACT_ALPHA_4_NUCLEONS` định nghĩa kiểu tuple độ dài cố định `4` phần tử (`2 "proton"` đỏ thẫm mang dấu `+` và `2 "neutron"` xanh xám trung hòa). Áp dụng đồng nhất cho cả hạt $\alpha$ chính lẫn toàn bộ 8 chùm hạt $\alpha$ nền ở `SB-03`, `SB-04`, `SB-05`. |
| **2** | **Phân tách rõ nhân vật Alpha kể chuyện và mô hình vật lí thực** | **ĐẠT 100%** | Ở `SB-03` (`Frames 278..286`), nhân vật Alpha kể chuyện biến hình mượt sang cụm `4 nucleon` vật lí trước khi đi vào lá vàng. Ở `SB-04` và `SB-05`, tương tác tán xạ do cụm `4 nucleon` thực hiện; hình bóng Alpha choáng váng ở `SB-05` chỉ xuất hiện như lớp biểu cảm bán trong suốt tách rời bên cạnh quỹ đạo vật lí. |
| **3** | **Hạt nhân vàng ($\text{}_{79}^{197}\text{Au}$) mang điện tích dương lớn (`+79e`) và rất nhỏ** | **ĐẠT 100%** | Hạt nhân vàng được vẽ dưới dạng lõi đa nucleon đậm đặc sắc vàng hổ phách kèm nhãn `Au (+79e)` và các vòng đẳng thế trường tĩnh điện tỏa ra xung quanh. |
| **4** | **Tỉ lệ phân bố chùm hạt tán xạ Rutherford** | **ĐẠT 100%** | Trong không gian nguyên tử chủ yếu là khoảng trống: đa số tuyệt đối các hạt $\alpha$ nền đi thẳng xuyên qua không lệch (`deflect = 0.0`); một số ít hạt đi gần hơn bị lệch góc nhỏ (`deflect = ±0.08..0.09`); chỉ duy nhất hạt $\alpha$ chính đi trực diện vùng tâm mới bị bật ngược góc lớn. |
| **5** | **Cơ chế tán xạ góc lớn (`> 135°`) do lực đẩy tĩnh điện Coulomb từ xa, KHÔNG va chạm cơ học** | **ĐẠT 100%** | Quỹ đạo trong `getHeroAlphaScreenPosShot5` tuân theo nhánh hyperbol đẩy Coulomb với góc tán xạ $\theta = 180^\circ - 2\psi_{\max} = 148^\circ > 135^\circ$. Khoảng cách cực cận tại đỉnh periapsis (`Frame 347`) là $r_{\min} = 176\text{ px} \gg R_{\text{Au}}(56\text{ px}) + R_{\alpha}(24\text{ px})$, giữ khoảng trống rõ rệt `~96 px` với các đường sức điện trường bị nén cong giữa `+2e` và `+79e`. |
| **6** | **Hiện tượng lấp lánh trên màn huỳnh quang `ZnS` trong phòng tối** | **ĐẠT 100%** | Ở `SB-06` (`Frame 408` = `17.00s`), tia $\alpha$ bật ngược đập vào màn kẽm sunfua (`ZnS`) tạo chớp sáng điểm màu lục bảo đặc trưng (`~520–530 nm`) nhìn qua thị kính đồng thau trong buồng tối. |
| **7** | **Ghi chú trung thực về tỉ lệ kích thước mô hình** | **ĐẠT 100%** | Hiển thị dòng chú thích tinh tế góc dưới phải trong toàn bộ các cảnh vi mô (`SB-04`, `SB-05`): *`*Mô hình minh họa khái niệm, không theo tỉ lệ kích thước thực`* (vì trong thực tế bán kính nguyên tử vàng $\sim 1.4 \times 10^{-10}\text{ m}$ lớn gấp $\sim 20\,000$ lần bán kính hạt nhân vàng $\sim 7.0 \times 10^{-15}\text{ m}$). |

---

## 2. Kiểm tra Ngôn ngữ Khoa học trong Lời thoại & Diễn tiến Nhận thức

1. **Linh (`SB-02`, `2.30s – 9.00s`):** *"Khoan đã… Nếu nguyên tử đặc kín như viên bi, làm sao hạt alpha xuyên qua được ta?"* — Đặt vấn đề trực quan bằng phép tương tự viên bi thủy tinh đối chiếu với giả thuyết nguyên tử đặc trước thí nghiệm tán xạ hạt $\alpha$ của Rutherford.
2. **Alpha (`SB-03`, `9.45s – 11.61s`):** *"[cười] Chuyện nhỏ! Để tui thử cho coi!"* — Ngay sau câu thoại, Alpha lấy đà phóng vọt qua khe chuẩn trực và **biến hình sang cụm 4 nucleon ($\text{}_{2}^{4}\text{He}^{2+}$)** lao vào lá vàng mỏng.
3. **Khoảng lặng kịch tính & Tán xạ Coulomb (`SB-04 → SB-05`, `13.79s – 16.41s`):** Âm thanh tắt lặng hoàn toàn `0.46s` khi hạt $\alpha$ áp sát điện trường mạnh của hạt nhân `Au (+79e)`, trước khi bị lực đẩy tĩnh điện Coulomb hất văng ngược $\theta \approx 148^\circ > 135^\circ$ không hề chạm mặt hạt nhân; Alpha thốt lên: *"Ủa trời?! Cái gì vừa đẩy tui vậy?"*
4. **Linh (`SB-06`, `17.00s – 20.74s`):** Chớp sáng xanh lục bảo `ZnS` lóe lên trong thị kính phòng tối khiến Linh giật lùi ngạc nhiên rồi bừng sáng niềm vui khám phá: *"Hình như tụi mình vừa phát hiện một bí mật bên trong nguyên tử!"* — Dẫn mở tự nhiên vào kết luận cốt lõi của **Bài 21 – Cấu trúc hạt nhân** (hạt nhân rất nhỏ, mang điện dương `+Ze`, tập trung gần như toàn bộ khối lượng nguyên tử).
