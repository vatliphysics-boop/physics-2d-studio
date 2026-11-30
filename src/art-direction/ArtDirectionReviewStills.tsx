import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { STUDIO_FONTS } from "../studio/theme/typography";

export const SinglePlateStill: React.FC<{
  readonly src: string;
  readonly scientificNote?: string;
}> = ({ src, scientificNote }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#121110" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      {scientificNote ? (
        <div
          style={{
            position: "absolute",
            right: 36,
            bottom: 24,
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 18,
            fontStyle: "italic",
            color: "rgba(244, 238, 225, 0.72)",
            textShadow: "0 2px 8px rgba(0, 0, 0, 0.85)",
          }}
        >
          {scientificNote}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const PhaseAConceptsBoard: React.FC = () => {
  const concepts = [
    {
      title: "Concept A1 • Gouache & Chì Màu Nắng Hoàng Hôn (Đề xuất)",
      src: "art-direction/phase-a-concepts/concept-01-warm-gouache-cinema.jpg",
    },
    {
      title: "Concept A2 • Bản Thảo Mực Nho & Chiaroscuro Phòng Tối",
      src: "art-direction/phase-a-concepts/concept-02-ink-crosshatch-chiaroscuro.jpg",
    },
    {
      title: "Concept A3 • Phấn Màu Khí Quyển & Không Gian Liên Thang Đo",
      src: "art-direction/phase-a-concepts/concept-03-atmospheric-pastel-cosmos.jpg",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#161514",
        padding: "56px 52px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 32,
          fontWeight: 600,
          color: "#EDE6D6",
          letterSpacing: "0.02em",
        }}
      >
        GIAI ĐOẠN A — BA PHƯƠNG ÁN CONCEPT ART ĐIỆN ẢNH 2D VẼ TAY NGUYÊN BẢN
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 28,
          alignItems: "start",
          marginTop: 28,
          marginBottom: "auto",
        }}
      >
        {concepts.map((c) => (
          <div key={c.src} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                borderRadius: 6,
                overflow: "hidden",
                boxShadow: "0 18px 42px rgba(0,0,0,0.55)",
                border: "1px solid rgba(237, 230, 214, 0.16)",
              }}
            >
              <Img
                src={staticFile(c.src)}
                style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }}
              />
            </div>
            <div
              style={{
                fontFamily: STUDIO_FONTS.sans,
                fontSize: 20,
                fontWeight: 600,
                color: "#D6CBB5",
                lineHeight: 1.4,
              }}
            >
              {c.title}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 18,
          color: "rgba(214, 203, 181, 0.68)",
        }}
      >
        Bài 21: Cấu trúc hạt nhân • Nghệ thuật hoạt hình phiêu lưu khoa học dành cho học sinh THPT (Chưa kết xuất phim cho tới khi duyệt mỹ thuật)
      </div>
    </AbsoluteFill>
  );
};

export const PhaseBStoryboardBoard: React.FC = () => {
  const panels = [
    {
      shot: "SB-01 • Establishing Wide Shot",
      desc: "Linh bước tới bàn thí nghiệm dưới nắng chiều cửa chớp gỗ",
      src: "art-direction/phase-b-storyboard/sb-01-establishing-lab.jpg",
    },
    {
      shot: "SB-02 • Over-the-Shoulder Shot",
      desc: "Nghiêng người đối chiếu viên bi thủy tinh đặc với lá vàng mỏng",
      src: "art-direction/phase-b-storyboard/sb-02-ots-marble-hypothesis.jpg",
    },
    {
      shot: "SB-03 • Camera Push-In / Action",
      desc: "Alpha nhân cách hóa tại khe chuẩn trực trước màn tinh thể vàng",
      src: "art-direction/phase-b-storyboard/sb-03-pushin-alpha-collimator.jpg",
    },
    {
      shot: "SB-04 • Lateral Tracking Shot",
      desc: "Mô hình vật lí hạt α xuyên qua khoảng không nguyên tử rỗng*",
      src: "art-direction/phase-b-storyboard/sb-04-tracking-subatomic-void.jpg",
    },
    {
      shot: "SB-05 • Dramatic Close-Up",
      desc: "Tán xạ tĩnh điện góc lớn (>130°), không va chạm cơ học trực tiếp*",
      src: "art-direction/phase-b-storyboard/sb-05-closeup-coulomb-deflection.jpg",
    },
    {
      shot: "SB-06 • Extreme Close-Up Reaction",
      desc: "Ánh chớp huỳnh quang ZnS phản chiếu trong mắt Linh & khoảnh khắc khám phá",
      src: "art-direction/phase-b-storyboard/sb-06-ecu-scintillation-eureka.jpg",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#141312",
        padding: "36px 48px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <div
          style={{
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 28,
            fontWeight: 700,
            color: "#EFE8D8",
          }}
        >
          GIAI ĐOẠN B — BẢNG STORYBOARD ĐIỆN ẢNH 6 KHUNG HÌNH (BÀI 21: CẤU TRÚC HẠT NHÂN)
        </div>
        <div
          style={{
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 16,
            fontStyle: "italic",
            color: "rgba(239, 232, 216, 0.65)",
          }}
        >
          *Lưu ý khoa học: Mô hình vi mô minh họa khái niệm, không theo tỉ lệ kích thước thực (r_nt / r_hn ≈ 10⁴–10⁵).
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: "20px 26px",
          marginTop: 18,
          marginBottom: 8,
        }}
      >
        {panels.map((p) => (
          <div key={p.shot} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                borderRadius: 5,
                overflow: "hidden",
                border: "1px solid rgba(239, 232, 216, 0.18)",
                boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
              }}
            >
              <Img
                src={staticFile(p.src)}
                style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }}
              />
            </div>
            <div style={{ fontFamily: STUDIO_FONTS.sans, fontSize: 16, fontWeight: 700, color: "#E7DEC8" }}>
              {p.shot}
            </div>
            <div style={{ fontFamily: STUDIO_FONTS.sans, fontSize: 14.5, color: "#B8AF9E", lineHeight: 1.3 }}>
              {p.desc}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
