import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {STUDIO_FONTS} from "../../studio";
import {NuclearSymbol} from "./nuclear-structure-canvas";

// ============================================================================
// 1. OFFICIAL THEATRICAL FILM POSTER (1920 x 1080)
// ============================================================================
export const Bai21OfficialPosterStill: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: "#090E1A", overflow: "hidden"}}>
      <Img
        src={staticFile("art-direction/master-plates/poster-key-art-clean.jpg")}
        style={{width: "100%", height: "100%", objectFit: "cover"}}
      />
      {/* Subtle cinematic gradient vignette for crisp Vietnamese typography */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(6, 11, 22, 0.72) 0%, rgba(6, 11, 22, 0.08) 38%, rgba(6, 11, 22, 0.14) 68%, rgba(6, 11, 22, 0.88) 100%)",
        }}
      />

      {/* Top Series Header */}
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: STUDIO_FONTS.sans,
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.78)",
            border: "1.5px solid rgba(251, 191, 36, 0.65)",
            color: "#FDE68A",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.1em",
          }}
        >
          SERIES HOẠT HÌNH KHOA HỌC 2D • HÀNH TRÌNH KHÁM PHÁ VẬT LÍ
        </div>
        <div
          style={{
            color: "#E2E8F0",
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: "0.04em",
            textShadow: "0 2px 8px rgba(0,0,0,0.85)",
          }}
        >
          VẬT LÍ 12 • BÀI 21: CẤU TRÚC HẠT NHÂN
        </div>
      </div>

      {/* Bottom Theatrical Title Block */}
      <div
        style={{
          position: "absolute",
          left: 68,
          right: 68,
          bottom: 46,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: STUDIO_FONTS.sans,
              fontSize: 21,
              fontWeight: 700,
              color: "#7DD3FC",
              letterSpacing: "0.12em",
              marginBottom: 6,
            }}
          >
            TẬP 01 • PHIM HOẠT HÌNH NGHIÊN CỨU KHOA HỌC GIÁO DỤC
          </div>
          <div
            style={{
              fontFamily: "Georgia, 'Noto Serif', serif",
              fontSize: 58,
              fontWeight: 700,
              color: "#FFFBEB",
              letterSpacing: "0.02em",
              textShadow: "0 4px 20px rgba(0, 0, 0, 0.92)",
              lineHeight: 1.12,
            }}
          >
            BÍ MẬT BÊN TRONG NGUYÊN TỬ
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 17,
            color: "#CBD5E1",
            lineHeight: 1.5,
          }}
        >
          <div style={{color: "#FDE68A", fontWeight: 700}}>
            Nhân vật chính: Linh &amp; Hạt Alpha (<NuclearSymbol A={4} Z={2} el="He" size={17} color="#FDE68A" subColor="#FDE68A" />
            <sup>2+</sup>)
          </div>
          <div>Bám sát SGK Kết nối tri thức với cuộc sống (tr. 91–95)</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// 2. COMPLETE MASTER CHARACTER & RIGGING SHEET (1920 x 1080)
// ============================================================================
export const Bai21MasterCharacterSheetStill: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#141821",
        padding: "36px 48px",
        fontFamily: STUDIO_FONTS.sans,
        color: "#F8FAFC",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline"}}>
        <div style={{fontSize: 28, fontWeight: 800, color: "#FEF3C7"}}>
          MASTER CHARACTER &amp; VISEME RIG SHEET — TẬP 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ
        </div>
        <div style={{fontSize: 16, color: "#93C5FD"}}>
          Chuẩn Mỹ thuật Master Gouache &amp; Chì màu • Mouthless Base + Pose-Anchored Single Mouth V2.1
        </div>
      </div>

      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, marginTop: 18, flex: 1}}>
        <div
          style={{
            background: "#FAF5EA",
            borderRadius: 14,
            overflow: "hidden",
            border: "2px solid #D97706",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Img
            src={staticFile("art-direction/phase-b-characters/linh-character-sheet.jpg")}
            style={{width: "100%", flex: 1, minHeight: 0, objectFit: "contain", backgroundColor: "#F5EDE0"}}
          />
          <div style={{padding: "14px 20px", color: "#1E293B"}}>
            <div style={{fontSize: 20, fontWeight: 800, color: "#78350F"}}>
              LINH — Nữ sinh lớp 12 THPT (Giọng Sài Gòn: Mỹ Duyên)
            </div>
            <div style={{fontSize: 15.5, marginTop: 4, lineHeight: 1.45}}>
              Tò mò, thông minh, suy luận từ bằng chứng thực nghiệm. Gồm 10 tư thế diễn xuất vẽ tay (bước đi 4 cels, kính hiển vi, ghi sổ tay, suy tư, đặt câu hỏi, phòng tối chiaroscuro, Eureka) với đế mặt xóa sạch miệng gốc + 6 khẩu hình riêng.
            </div>
          </div>
        </div>

        <div
          style={{
            background: "#FAF5EA",
            borderRadius: 14,
            overflow: "hidden",
            border: "2px solid #0284C7",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Img
            src={staticFile("art-direction/phase-b-characters/alpha-dual-mode-sheet.jpg")}
            style={{width: "100%", flex: 1, minHeight: 0, objectFit: "contain", backgroundColor: "#F5EDE0"}}
          />
          <div style={{padding: "14px 20px", color: "#1E293B"}}>
            <div style={{fontSize: 20, fontWeight: 800, color: "#0369A1"}}>
              HẠT ALPHA — Thiết kế Hình thái Kép (Giọng Sài Gòn: Adam)
            </div>
            <div style={{fontSize: 15.5, marginTop: 4, lineHeight: 1.45}}>
              Tách biệt nghiêm ngặt giữa <b>Nhân cách hóa kể chuyện</b> (8 tư thế biểu cảm năng lượng mặt trời) và <b>Mô hình vật lí chuẩn xác</b> (cụm tứ diện đúng 2 proton + 2 neutron, tán xạ tĩnh điện Coulomb không va chạm cơ học).
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Viseme Strip */}
      <div
        style={{
          marginTop: 18,
          background: "rgba(30, 41, 59, 0.9)",
          borderRadius: 12,
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          border: "1px solid rgba(251, 191, 36, 0.45)",
        }}
      >
        <div style={{fontSize: 17, fontWeight: 700, color: "#FDE68A"}}>
          Bộ Khẩu hình 24fps (Sunlit / Darkroom / Solar):
        </div>
        <div style={{display: "flex", gap: 28, alignItems: "center"}}>
          {(["rest", "m", "e", "a", "o", "smile"] as const).map((v) => (
            <div key={v} style={{display: "flex", alignItems: "center", gap: 8}}>
              <Img
                src={staticFile(`art-direction/master-sprites/linh-sunlit-mouth-${v}.png`)}
                style={{width: 46, height: 30, objectFit: "contain", background: "#E8C39E", borderRadius: 6}}
              />
              <span style={{fontSize: 15, color: "#CBD5E1", fontWeight: 600}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
