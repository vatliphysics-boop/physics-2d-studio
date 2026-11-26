import React from "react";
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {z} from "zod";
import {STUDIO_FONTS} from "../../studio";
import {NuclearSymbol, SGK_HINH_22_3_NUCLIDES} from "./components/nuclear-primitives";
import {Bai22LinhRig} from "./rigs/bai22-character-rigs";
import {Bai22SubatomicStage} from "./stages/bai22-parallax-stages";

export const ExtendedModuleSchema = z.object({
  moduleIndex: z.number().int().min(1).max(11),
});

export type ExtendedModuleProps = z.infer<typeof ExtendedModuleSchema>;

const MODULE_HEADERS: Record<number, {code: string; title: string; sgkRef: string}> = {
  1: {code: "HỌC LIỆU MỞ RỘNG 01", title: "Nhận biết phản ứng hạt nhân kích thích và tự phát", sgkRef: "SGK Vật lí 12 KNTT — Mục I.2, tr. 97"},
  2: {code: "HỌC LIỆU MỞ RỘNG 02", title: "So sánh phản ứng hóa học với phản ứng hạt nhân", sgkRef: "SGK Vật lí 12 KNTT — Câu hỏi tr. 97"},
  3: {code: "HỌC LIỆU MỞ RỘNG 03", title: "Luyện tập bảo toàn điện tích Z và số nucleon A", sgkRef: "SGK Vật lí 12 KNTT — Hoạt động 1 & 2, tr. 97"},
  4: {code: "HỌC LIỆU MỞ RỘNG 04", title: "Đọc đầy đủ 22 điểm dữ liệu trên đồ thị Hình 22.3", sgkRef: "SGK Vật lí 12 KNTT — Hình 22.3 & Hoạt động 2, tr. 98"},
  5: {code: "HỌC LIỆU MỞ RỘNG 05", title: "Tính độ hụt khối hạt nhân ¹⁶₈O (Phân biệt m nguyên tử & m hạt nhân)", sgkRef: "SGK Vật lí 12 KNTT — Mục II.2, tr. 99 & AME2020"},
  6: {code: "HỌC LIỆU MỞ RỘNG 06", title: "Tính năng lượng liên kết Eₗₖ và Eₗₖᵣ của hạt nhân Helium-4", sgkRef: "SGK Vật lí 12 KNTT — Hoạt động tr. 100 & CODATA 2022"},
  7: {code: "HỌC LIỆU MỞ RỘNG 07", title: "Chứng minh hệ số quy đổi 1 u·c² ≈ 931,5 MeV", sgkRef: "SGK Vật lí 12 KNTT — Hoạt động b, tr. 100"},
  8: {code: "HỌC LIỆU MỞ RỘNG 08", title: "Giải thích ý nghĩa đồ thị đơn giản hóa Hình 22.5 (M–N–T–Q–P)", sgkRef: "SGK Vật lí 12 KNTT — Hình 22.5, tr. 100"},
  9: {code: "HỌC LIỆU MỞ RỘNG 09", title: "So sánh phản ứng phân hạch và phản ứng tổng hợp hạt nhân", sgkRef: "SGK Vật lí 12 KNTT — Câu hỏi 2, tr. 103"},
  10: {code: "HỌC LIỆU MỞ RỘNG 10", title: "Tiềm năng ứng dụng năng lượng hạt nhân vì mục đích hòa bình", sgkRef: "SGK Vật lí 12 KNTT — Em có thể, tr. 103"},
  11: {code: "HỌC LIỆU MỞ RỘNG 11", title: "Câu hỏi tự kiểm tra nhanh theo 4 mục SGK Bài 22", sgkRef: "SGK Vật lí 12 KNTT — Tổng kết Bài 22 (tr. 96–103)"},
};

export const Bai22ExtendedModuleComp: React.FC<ExtendedModuleProps> = ({moduleIndex}) => {
  const f = useCurrentFrame();
  const {durationInFrames: dur} = useVideoConfig();
  const meta = MODULE_HEADERS[moduleIndex] ?? MODULE_HEADERS[1];

  const cardIn = interpolate(f, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const stepReveal = interpolate(f, [42, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const answerReveal = interpolate(f, [Math.floor(dur * 0.54), Math.floor(dur * 0.66)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Bai22SubatomicStage zoom={1.03} panX={Math.sin(f * 0.02) * 8}>
      <Bai22LinhRig pose="explain" localFrame={f} x={36} y={208} scale={1.15} />

      <div
        style={{
          position: "absolute",
          left: 495,
          top: 56,
          width: 1365,
          height: 960,
          borderRadius: 20,
          backgroundColor: "rgba(10, 18, 32, 0.92)",
          border: "2.5px solid rgba(251, 191, 36, 0.8)",
          padding: "28px 38px",
          fontFamily: STUDIO_FONTS.sans,
          color: "#F8FAFC",
          opacity: cardIn,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
        }}
      >
        {/* Header */}
        <div>
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
            <span
              style={{
                padding: "5px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(217, 119, 6, 0.25)",
                border: "1px solid #FBBF24",
                color: "#FDE047",
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: "0.08em",
              }}
            >
              {meta.code} • CÓ THỂ TẠM DỪNG ĐỂ GHI CHÉP
            </span>
            <span style={{color: "#93C5FD", fontSize: 16, fontWeight: 600}}>{meta.sgkRef}</span>
          </div>
          <div style={{fontSize: 31, fontWeight: 800, color: "#FFFBEB", marginTop: 12}}>
            {meta.title}
          </div>
        </div>

        {/* Module-specific rich educational body */}
        <div style={{flex: 1, marginTop: 22, fontSize: 20.5, lineHeight: 1.55}}>
          {moduleIndex === 1 && (
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, height: "100%"}}>
              <div style={{background: "rgba(6,78,59,0.32)", border: "1.5px solid #34D399", borderRadius: 14, padding: 24}}>
                <div style={{fontSize: 23, fontWeight: 800, color: "#6EE7B7", marginBottom: 10}}>
                  1. Phản ứng hạt nhân KÍCH THÍCH
                </div>
                <p>• Xảy ra khi các hạt nhân tương tác với hạt khác từ bên ngoài (hạt α, proton, neutron,...).</p>
                <p style={{marginTop: 12}}>• Ví dụ lịch sử Blackett:</p>
                <div style={{marginTop: 10, fontSize: 26}}>
                  <NuclearSymbol A={4} Z={2} el="He" size={28} /> + <NuclearSymbol A={14} Z={7} el="N" size={28} /> ⟶{" "}
                  <NuclearSymbol A={17} Z={8} el="O" size={28} color="#6EE7B7" /> + <NuclearSymbol A={1} Z={1} el="H" size={28} />
                </div>
                <p style={{marginTop: 14}}>• Bao gồm cả phản ứng phân hạch kích thích và phản ứng tổng hợp hạt nhân.</p>
              </div>
              <div style={{background: "rgba(124,45,18,0.32)", border: "1.5px solid #FB923C", borderRadius: 14, padding: 24, opacity: stepReveal}}>
                <div style={{fontSize: 23, fontWeight: 800, color: "#FDBA74", marginBottom: 10}}>
                  2. Phản ứng hạt nhân TỰ PHÁT
                </div>
                <p>• Quá trình tự phân rã của một hạt nhân không bền vững thành các hạt nhân mới mà không cần va chạm kích thích từ bên ngoài.</p>
                <p style={{marginTop: 12}}>• Ví dụ phân rã Uranium-238 (tr. 97 SGK):</p>
                <div style={{marginTop: 10, fontSize: 26}}>
                  <NuclearSymbol A={238} Z={92} el="U" size={28} color="#FDBA74" /> ⟶{" "}
                  <NuclearSymbol A={234} Z={90} el="Th" size={28} /> + <NuclearSymbol A={4} Z={2} el="He" size={28} />
                </div>
                <p style={{marginTop: 14, color: "#FED7AA", fontSize: 18}}>
                  (Cơ chế định lượng được học tiếp tại Bài 23: Hiện tượng phóng xạ).
                </p>
              </div>
            </div>
          )}

          {moduleIndex === 2 && (
            <table style={{width: "100%", borderCollapse: "collapse", fontSize: 19.5}}>
              <thead>
                <tr style={{background: "rgba(30,41,59,0.95)", color: "#FDE047"}}>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Tiêu chí so sánh</th>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Phản ứng hóa học</th>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Phản ứng hạt nhân</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Vị trí biến đổi</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Chỉ thay đổi liên kết electron ở lớp vỏ nguyên tử.</td>
                  <td style={{padding: 14, border: "1px solid #334155", color: "#FEF08A"}}>Biến đổi trực tiếp bên trong hạt nhân nguyên tử.</td>
                </tr>
                <tr style={{opacity: stepReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Nguyên tố hóa học</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Bảo toàn số nguyên tử của mỗi nguyên tố.</td>
                  <td style={{padding: 14, border: "1px solid #334155", color: "#6EE7B7"}}>Có thể tạo ra hạt nhân của nguyên tố mới.</td>
                </tr>
                <tr style={{opacity: stepReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Ảnh hưởng ngoại cảnh</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Phụ thuộc mạnh vào nhiệt độ, áp suất, xúc tác.</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Phản ứng tự phát hầu như độc lập với nhiệt độ, áp suất thường.</td>
                </tr>
                <tr style={{opacity: answerReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Năng lượng mỗi phản ứng</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Cỡ vài eV trên mỗi phân tử.</td>
                  <td style={{padding: 14, border: "1px solid #334155", color: "#FDBA74"}}>Cỡ hàng triệu eV (MeV) — lớn gấp hàng triệu lần!</td>
                </tr>
              </tbody>
            </table>
          )}

          {moduleIndex === 3 && (
            <div style={{display: "flex", flexDirection: "column", gap: 18}}>
              <div style={{background: "rgba(30,41,59,0.88)", padding: "18px 24px", borderRadius: 14, border: "1px solid #60A5FA"}}>
                <div style={{color: "#93C5FD", fontWeight: 700}}>Bài toán Hoạt động 2 (trang 97 SGK):</div>
                <div>
                  Bắn phá <NuclearSymbol A={235} Z={92} el="U" size={24} /> bằng neutron <NuclearSymbol A={1} Z={0} el="n" size={24} /> hợp nhất thành hạt nhân X*, ngay sau đó X* vỡ thành{" "}
                  <NuclearSymbol A={99} Z={42} el="Mo" size={24} />, 3 hạt neutron và hạt nhân Y. Xác định X* và Y!
                </div>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(15,23,42,0.92)", padding: "18px 24px", borderRadius: 14, border: "1px solid #FBBF24"}}>
                <div style={{color: "#FDE047", fontWeight: 700}}>Bước 1 — Tìm hạt nhân trung gian X*:</div>
                <div style={{marginTop: 6}}>
                  Aₓ = 1 + 235 = <b>236</b> ; Zₓ = 0 + 92 = <b>92</b> ⇒ X* chính là{" "}
                  <NuclearSymbol A={236} Z={92} el="U" excited={true} size={28} color="#FDE047" />
                </div>
              </div>
              <div style={{opacity: answerReveal, background: "rgba(6,78,59,0.4)", padding: "18px 24px", borderRadius: 14, border: "1.5px solid #34D399"}}>
                <div style={{color: "#6EE7B7", fontWeight: 700}}>Bước 2 — Tìm hạt nhân sản phẩm Y (tra bảng tuần hoàn Z = 50):</div>
                <div style={{marginTop: 6}}>
                  • Bảo toàn số khối: 236 = 99 + 3×1 + Aᵧ ⇒ <b>Aᵧ = 134</b>
                  <br />• Bảo toàn điện tích: 92 = 42 + 3×0 + Zᵧ ⇒ <b>Zᵧ = 50</b> (Nguyên tố Thiếc — Tin, kí hiệu <b>Sn</b>) ⇒{" "}
                  <NuclearSymbol A={134} Z={50} el="Sn" size={28} color="#6EE7B7" />
                </div>
              </div>
            </div>
          )}

          {moduleIndex === 4 && (
            <div>
              <div style={{marginBottom: 10, color: "#BAE6FD"}}>
                Toàn bộ <b>22 hạt nhân chấm đỏ trên Hình 22.3 SGK (tr. 98)</b> đối chiếu dữ liệu chuẩn AME2020 (đơn vị: MeV/nucleon):
              </div>
              <div style={{display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, fontSize: 16.5}}>
                {SGK_HINH_22_3_NUCLIDES.map((pt) => {
                  const isHigh = pt.elkr >= 8.2;
                  return (
                    <div
                      key={`${pt.A}${pt.sym}`}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        background: pt.sym === "Fe" ? "rgba(217,119,6,0.35)" : isHigh ? "rgba(6,78,59,0.38)" : "rgba(30,41,59,0.88)",
                        border: `1px solid ${pt.sym === "Fe" ? "#FDE047" : isHigh ? "#34D399" : "#475569"}`,
                      }}
                    >
                      <span style={{fontWeight: 800, color: "#FFFBEB"}}>
                        <sup>{pt.A}</sup>
                        <sub>{pt.Z}</sub>
                        {pt.sym}
                      </span>
                      : <span style={{color: "#FDE68A", fontWeight: 700}}>{pt.elkr.toFixed(2).replace(".", ",")}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{marginTop: 16, padding: "12px 18px", borderRadius: 12, background: "rgba(15,23,42,0.92)", border: "1px solid #38BDF8", fontSize: 18, opacity: stepReveal}}>
                • <b>Đỉnh bền vững nhất (Hoạt động 2a):</b> <sup>56</sup>Fe (≈ 8,79 MeV/nucleon) và vùng lân cận <sup>62</sup>Ni / <sup>89</sup>Y (~8,7–8,8 MeV/nucleon).
                <br />• <b>Nhóm nhẹ A ≤ 30 có Eₗₖᵣ &lt; 8,2 MeV (Hoạt động 2b):</b> <sup>2</sup>H, <sup>6</sup>Li, <sup>9</sup>Be, <sup>11</sup>B, <sup>4</sup>He, <sup>14</sup>N, <sup>12</sup>C, <sup>19</sup>F, <sup>20</sup>Ne.
                <br />• <b>Nhóm nặng A ≥ 160 có Eₗₖᵣ &lt; 8,2 MeV:</b> <sup>160</sup>Dy, <sup>180</sup>Hf, <sup>197</sup>Au, <sup>209</sup>Bi, <sup>238</sup>U.
              </div>
            </div>
          )}

          {moduleIndex === 5 && (
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              <div style={{background: "rgba(120,53,15,0.42)", border: "1.5px solid #FBBF24", borderRadius: 14, padding: "16px 22px"}}>
                <b style={{color: "#FDE047"}}>Lưu ý khoa học quan trọng (Câu hỏi tr. 99 SGK):</b> Trong bảng chuẩn AME2020/NIST, con số{" "}
                <b>15,99492 u</b> là khối lượng <b>nguyên tử trung hòa ¹⁶O</b> (gồm hạt nhân + 8 electron). Khối lượng <b>hạt nhân trần ¹⁶₈O</b> sau khi trừ 8mₑ (8 × 0,0005486 u ≈ 0,00439 u) là <b>mₕₙ ≈ 15,99053 u</b>.
              </div>
              <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, opacity: stepReveal}}>
                <div style={{background: "rgba(6,78,59,0.36)", border: "1.5px solid #34D399", borderRadius: 14, padding: 20}}>
                  <div style={{color: "#6EE7B7", fontWeight: 800}}>Cách 1 — Chuẩn hạt nhân trần (CODATA/AME2020):</div>
                  <div style={{marginTop: 8, fontSize: 19}}>
                    • 8mₚ + 8mₙ = 8(1,007276) + 8(1,008665) = <b>16,12753 u</b>
                    <br />• mₕₙ(¹⁶₈O) ≈ <b>15,99053 u</b>
                    <br />⇒ <b>Δm = 0,13700 u</b> ⇒ Eₗₖ ≈ <b>127,6 MeV</b> (Eₗₖᵣ ≈ 7,98 MeV/nucleon).
                  </div>
                </div>
                <div style={{background: "rgba(30,41,59,0.92)", border: "1.5px solid #93C5FD", borderRadius: 14, padding: 20}}>
                  <div style={{color: "#93C5FD", fontWeight: 800}}>Cách 2 — Thay trực tiếp số in trong đề SGK tr. 99:</div>
                  <div style={{marginTop: 8, fontSize: 19}}>
                    • Nếu dùng số cho sẵn trong câu hỏi SGK (15,99492 amu, mₚ = 1,00728, mₙ = 1,00866):
                    <br />• Δm_SGK = 16,12752 − 15,99492 = <b>0,13260 amu</b>
                    <br /><i>(Chênh lệch 0,00439 u đúng bằng khối lượng 8 electron lớp vỏ!).</i>
                  </div>
                </div>
              </div>
            </div>
          )}

          {moduleIndex === 6 && (
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              <div style={{background: "rgba(15,23,42,0.94)", border: "1.5px solid #6EE7B7", borderRadius: 14, padding: 22}}>
                <div style={{color: "#6EE7B7", fontWeight: 800, fontSize: 22}}>
                  Tính toán chuẩn nhất quán cho hạt nhân Helium-4 (⁴₂He: Z = 2, N = 2):
                </div>
                <div style={{marginTop: 10, fontFamily: "Georgia, serif", fontSize: 23, lineHeight: 1.65}}>
                  • Δm = 2 × 1,007276 u + 2 × 1,008665 u − 4,001506 u = <b>0,030376 u ≈ 0,03038 u</b>
                  <br />• Eₗₖ = Δm · c² ≈ 0,030376 × 931,494 MeV ≈ <b>28,30 MeV</b>
                  <br />• Eₗₖᵣ = Eₗₖ / 4 ≈ 28,30 / 4 ≈ <b>7,07 MeV/nucleon</b>
                </div>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(120,53,15,0.38)", border: "1px solid #FBBF24", borderRadius: 14, padding: 18, fontSize: 18.5}}>
                <b style={{color: "#FDE047"}}>Đối chiếu văn bản SGK tr. 99:</b> Một số bản in SGK ghi m(He) ≈ 4,00015 amu (dư một chữ số 0 so với 4,0015 amu), dẫn đến Δm ≈ 0,03173 amu và Eₗₖ ≈ 29,6 MeV. Khi dùng giá trị CODATA chuẩn mα ≈ 4,001506 u, kết quả Eₗₖᵣ ≈ 7,07 MeV/nucleon khớp hoàn toàn với điểm ⁴He trên đồ thị Hình 22.3 trang 98 SGK!
              </div>
            </div>
          )}

          {moduleIndex === 7 && (
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              <div style={{background: "rgba(30,41,59,0.9)", padding: 22, borderRadius: 14, border: "1.5px solid #93C5FD"}}>
                <div style={{color: "#93C5FD", fontWeight: 800}}>Các hằng số vật lí cơ bản (CODATA / SGK Vật lí 12):</div>
                <div style={{marginTop: 8}}>
                  • 1 amu (1 u) ≈ <b>1,66054 × 10⁻²⁷ kg</b>
                  <br />• Tốc độ ánh sáng trong chân không: <b>c = 299 792 458 m/s ≈ 2,99792 × 10⁸ m/s</b>
                  <br />• 1 MeV = 10⁶ eV ≈ <b>1,60218 × 10⁻¹³ J</b>
                </div>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(6,78,59,0.38)", padding: 22, borderRadius: 14, border: "2px solid #FDE047"}}>
                <div style={{color: "#FDE047", fontWeight: 800}}>Biến đổi theo hệ thức Einstein E = m·c²:</div>
                <div style={{marginTop: 8, fontFamily: "Georgia, serif", fontSize: 23}}>
                  1 u · c² = (1,66054 × 10⁻²⁷ kg) × (2,99792458 × 10⁸ m/s)² ≈ <b>1,49242 × 10⁻¹⁰ J</b>
                  <br />⇒ Đổi sang MeV:  (1,49242 × 10⁻¹⁰ J) / (1,60218 × 10⁻¹³ J/MeV) ≈ <b>931,494 MeV ≈ 931,5 MeV</b> !
                </div>
              </div>
            </div>
          )}

          {moduleIndex === 8 && (
            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              <div style={{background: "rgba(30,41,59,0.92)", padding: 22, borderRadius: 14, border: "1.5px solid #38BDF8"}}>
                <b style={{color: "#7DD3FC"}}>Cấu trúc 3 vùng trên đồ thị Hình 22.5 (trang 100 SGK):</b>
                <ul style={{marginTop: 8, paddingLeft: 24}}>
                  <li><b>Đoạn MN (Hạt nhân rất nhẹ, A &lt; 30):</b> Eₗₖᵣ thấp, tăng vọt khi A tăng tiến về đỉnh T.</li>
                  <li><b>Vùng đỉnh QT quanh T (50 ≤ A ≤ 95):</b> Eₗₖᵣ đạt cực đại (~8,8 MeV/nucleon) — các hạt nhân bền vững nhất.</li>
                  <li><b>Đoạn PQ (Hạt nhân rất nặng, A &gt; 150):</b> Eₗₖᵣ giảm dần (~7,6 MeV/nucleon ở Uranium).</li>
                </ul>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(120,53,15,0.42)", padding: 22, borderRadius: 14, border: "1.5px solid #FDE047"}}>
                <b style={{color: "#FDE047"}}>Nguyên lí giải phóng năng lượng thống nhất:</b>
                <div style={{marginTop: 6}}>
                  Mọi quá trình chuyển hệ hạt nhân từ vùng có Eₗₖᵣ thấp sang vùng sản phẩm có <b>Eₗₖᵣ lớn hơn</b> (dù đi từ <b>M → N → T</b> qua tổng hợp hạt nhân hay đi từ <b>P → Q → T</b> qua phân hạch) đều làm tổng độ hụt khối tăng lên (tổng năng lượng nghỉ giảm xuống), phần năng lượng chênh lệch được giải phóng ra ngoài!
                </div>
              </div>
            </div>
          )}

          {moduleIndex === 9 && (
            <table style={{width: "100%", borderCollapse: "collapse", fontSize: 19.5}}>
              <thead>
                <tr style={{background: "rgba(30,41,59,0.95)", color: "#FDE047"}}>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Đặc điểm</th>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Phản ứng phân hạch</th>
                  <th style={{padding: 14, border: "1px solid #475569", textAlign: "left"}}>Phản ứng tổng hợp hạt nhân (Nhiệt hạch)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Bản chất biến đổi</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Một hạt nhân rất nặng vỡ thành hai hạt nhân trung bình.</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Hai hạt nhân rất nhẹ hợp lại thành hạt nhân nặng hơn.</td>
                </tr>
                <tr style={{opacity: stepReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Nhiên liệu tiêu biểu</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>²³⁵₉₂U, ²³⁹₉₄Pu,...</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Các đồng vị nhẹ của Hydrogen: ²₁H (Deuterium), ³₁H (Tritium).</td>
                </tr>
                <tr style={{opacity: stepReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Điều kiện xảy ra</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>Hấp thụ neutron chậm; xảy ra được ở nhiệt độ thường.</td>
                  <td style={{padding: 14, border: "1px solid #334155", color: "#FDBA74"}}>Nhiệt độ cực cao (10⁷–10⁸ K), mật độ n &amp; thời gian Δt đủ lớn.</td>
                </tr>
                <tr style={{opacity: answerReveal}}>
                  <td style={{padding: 14, border: "1px solid #334155", fontWeight: 700, color: "#93C5FD"}}>Năng lượng tỏa ra</td>
                  <td style={{padding: 14, border: "1px solid #334155"}}>~200 MeV mỗi phân hạch (~0,85 MeV/nucleon).</td>
                  <td style={{padding: 14, border: "1px solid #334155", color: "#6EE7B7"}}>Tính trên cùng 1 gam nhiên liệu thì lớn gấp nhiều lần phân hạch!</td>
                </tr>
              </tbody>
            </table>
          )}

          {moduleIndex === 10 && (
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20}}>
              <div style={{background: "rgba(6,78,59,0.36)", padding: 20, borderRadius: 14, border: "1.5px solid #34D399"}}>
                <b style={{color: "#6EE7B7", fontSize: 22}}>1. Điện năng phát thải carbon thấp</b>
                <p style={{marginTop: 8}}>Các nhà máy điện hạt nhân dân sự cung cấp nguồn điện nền ổn định, hầu như không phát thải khí nhà kính CO₂ trong quá trình vận hành, góp phần chống biến đổi khí hậu.</p>
              </div>
              <div style={{background: "rgba(30,58,138,0.36)", padding: 20, borderRadius: 14, border: "1.5px solid #60A5FA"}}>
                <b style={{color: "#93C5FD", fontSize: 22}}>2. Y học hạt nhân &amp; Chẩn đoán</b>
                <p style={{marginTop: 8}}>Các phản ứng hạt nhân trong máy gia tốc và lò nghiên cứu tạo ra đồng vị phục vụ chẩn đoán hình ảnh (PET/SPECT) và điều trị ung thư chính xác.</p>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(120,53,15,0.36)", padding: 20, borderRadius: 14, border: "1.5px solid #FBBF24"}}>
                <b style={{color: "#FDE047", fontSize: 22}}>3. Nông nghiệp &amp; Bảo quản thực phẩm</b>
                <p style={{marginTop: 8}}>Tạo giống cây trồng năng suất cao, khử trùng thiết bị y tế và bảo quản nông sản xuất khẩu an toàn.</p>
              </div>
              <div style={{opacity: stepReveal, background: "rgba(88,28,135,0.36)", padding: 20, borderRadius: 14, border: "1.5px solid #C084FC"}}>
                <b style={{color: "#E9D5FF", fontSize: 22}}>4. Triển vọng điện nhiệt hạch sạch</b>
                <p style={{marginTop: 8}}>Nghiên cứu tổng hợp hạt nhân có kiểm soát hướng tới nguồn năng lượng dồi dào từ Deuterium trong nước biển và an toàn bức xạ dài hạn.</p>
              </div>
            </div>
          )}

          {moduleIndex === 11 && (
            <div style={{display: "flex", flexDirection: "column", gap: 14, fontSize: 19}}>
              <div style={{padding: "14px 20px", borderRadius: 12, background: "rgba(30,41,59,0.9)"}}>
                <b style={{color: "#93C5FD"}}>Câu 1 (Mục I):</b> Trong phản ứng ⁴₂He + ¹⁴₇N → ¹⁷₈O + X, hạt X là gì?{" "}
                {answerReveal > 0.1 && <b style={{color: "#6EE7B7"}}> → Đáp án: Proton ¹₁H (A = 18 − 17 = 1, Z = 9 − 8 = 1).</b>}
              </div>
              <div style={{padding: "14px 20px", borderRadius: 12, background: "rgba(30,41,59,0.9)"}}>
                <b style={{color: "#93C5FD"}}>Câu 2 (Mục II):</b> Đại lượng nào đặc trưng cho mức độ bền vững của hạt nhân?{" "}
                {answerReveal > 0.1 && <b style={{color: "#6EE7B7"}}> → Đáp án: Năng lượng liên kết riêng Eₗₖᵣ = Eₗₖ / A.</b>}
              </div>
              <div style={{padding: "14px 20px", borderRadius: 12, background: "rgba(30,41,59,0.9)"}}>
                <b style={{color: "#93C5FD"}}>Câu 3 (Mục III):</b> Điều kiện hệ số nhân neutron k để phản ứng phân hạch dây chuyền duy trì ổn định trong lò điện hạt nhân?{" "}
                {answerReveal > 0.1 && <b style={{color: "#6EE7B7"}}> → Đáp án: k = 1.</b>}
              </div>
              <div style={{padding: "14px 20px", borderRadius: 12, background: "rgba(30,41,59,0.9)"}}>
                <b style={{color: "#93C5FD"}}>Câu 4 (Mục IV):</b> Vì sao phản ứng tổng hợp hạt nhân cần nhiệt độ hàng chục triệu độ Kelvin?{" "}
                {answerReveal > 0.1 && (
                  <b style={{color: "#6EE7B7"}}>
                    {" "}
                    → Đáp án: Để các hạt nhân dương có đủ động năng thắng lực đẩy Coulomb, tiến gần tới tầm lực hạt nhân (~10⁻¹⁵ m).
                  </b>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer progress bar */}
        <div style={{display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14}}>
          <span style={{fontSize: 15.5, color: "#94A3B8"}}>
            Series: HÀNH TRÌNH KHÁM PHÁ VẬT LÍ • Tập 02 (Bài 22)
          </span>
          <div style={{width: 320, height: 6, background: "rgba(51,65,85,0.8)", borderRadius: 999, overflow: "hidden"}}>
            <div
              style={{
                width: `${((f / Math.max(1, dur - 1)) * 100).toFixed(1)}%`,
                height: "100%",
                background: "linear-gradient(90deg, #38BDF8, #FDE047)",
              }}
            />
          </div>
        </div>
      </div>
    </Bai22SubatomicStage>
  );
};
