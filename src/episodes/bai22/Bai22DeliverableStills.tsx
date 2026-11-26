import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {STUDIO_FONTS} from "../../studio";
import {NuclearSymbol} from "./components/nuclear-primitives";

// ============================================================================
// 1. OFFICIAL BÀI 22 THEATRICAL FILM POSTER (1920 x 1080)
// ============================================================================
export const Bai22OfficialPosterStill: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: "#060B16", overflow: "hidden"}}>
      <Img
        src={staticFile("art/bai22/plates/bai22-poster-key-art.jpg")}
        style={{width: "100%", height: "100%", objectFit: "cover"}}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(5, 10, 20, 0.80) 0%, rgba(5, 10, 20, 0.08) 32%, rgba(5, 10, 20, 0.12) 66%, rgba(5, 10, 20, 0.90) 100%)",
        }}
      />

      {/* Top Series Banner */}
      <div
        style={{
          position: "absolute",
          top: 42,
          left: 66,
          right: 66,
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
            backgroundColor: "rgba(15, 23, 42, 0.82)",
            border: "1.5px solid rgba(251, 191, 36, 0.7)",
            color: "#FDE68A",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.09em",
          }}
        >
          SERIES HOẠT HÌNH KHOA HỌC 2D • HÀNH TRÌNH KHÁM PHÁ VẬT LÍ
        </div>
        <div
          style={{
            color: "#E2E8F0",
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: "0.04em",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          VẬT LÍ 12 • BÀI 22: PHẢN ỨNG HẠT NHÂN &amp; NĂNG LƯỢNG LIÊN KẾT
        </div>
      </div>

      {/* Bottom Theatrical Title Block */}
      <div
        style={{
          position: "absolute",
          left: 66,
          right: 66,
          bottom: 44,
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
              letterSpacing: "0.11em",
              marginBottom: 6,
            }}
          >
            TẬP 02 • PHIM HOẠT HÌNH NGHIÊN CỨU KHOA HỌC GIÁO DỤC (30 PHÂN CẢNH)
          </div>
          <div
            style={{
              fontFamily: "Georgia, 'Noto Serif', serif",
              fontSize: 43,
              fontWeight: 700,
              color: "#FFFBEB",
              letterSpacing: "0.015em",
              textShadow: "0 4px 22px rgba(0, 0, 0, 0.95)",
              lineHeight: 1.14,
              whiteSpace: "nowrap",
            }}
          >
            BÍ MẬT NĂNG LƯỢNG BÊN TRONG HẠT NHÂN
          </div>
        </div>

        <div
          style={{
            textAlign: "right",
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 16,
            color: "#CBD5E1",
            lineHeight: 1.55,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{color: "#FDE68A", fontWeight: 700}}>
            Nhân vật chính: Linh &amp; Hạt Alpha (
            <NuclearSymbol A={4} Z={2} el="He" size={17} color="#FDE68A" subColor="#FDE68A" /> +{" "}
            <NuclearSymbol A={14} Z={7} el="N" size={17} color="#93C5FD" subColor="#93C5FD" /> →{" "}
            <NuclearSymbol A={17} Z={8} el="O" size={17} color="#6EE7B7" subColor="#6EE7B7" /> +{" "}
            <NuclearSymbol A={1} Z={1} el="H" size={17} color="#FCA5A5" subColor="#FCA5A5" />)
          </div>
          <div>Bám sát SGK Kết nối tri thức với cuộc sống (trang 96–103)</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// 2. BÀI 22 CHARACTER & MOUTHLESS LIP-SYNC V3.0 VERIFICATION SHEET (1920 x 1080)
// ============================================================================
export const Bai22CharacterLipSyncSheetStill: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#111622",
        padding: "34px 46px",
        fontFamily: STUDIO_FONTS.sans,
        color: "#F8FAFC",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline"}}>
        <div style={{fontSize: 27, fontWeight: 800, color: "#FEF3C7"}}>
          MASTER CHARACTER &amp; SINGLE-MOUTH RIG SHEET — TẬP 02 (BÀI 22)
        </div>
        <div style={{fontSize: 16, color: "#7DD3FC"}}>
          Mouthless Base V3.0 (16/16 Poses) • Upper-Lip Pivot Locked (`50% 18%`) • 24fps Isolated RMS/ZCR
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
            src={staticFile("art/bai22/character-sheets/linh-character-sheet.jpg")}
            style={{width: "100%", flex: 1, minHeight: 0, objectFit: "contain", backgroundColor: "#F5EDE0"}}
          />
          <div style={{padding: "14px 20px", color: "#1E293B"}}>
            <div style={{fontSize: 20, fontWeight: 800, color: "#78350F"}}>
              LINH — Nữ sinh lớp 12 THPT (Giọng Sài Gòn: Mỹ Duyên)
            </div>
            <div style={{fontSize: 15.5, marginTop: 4, lineHeight: 1.45}}>
              Đồng nhất 100% tạo hình Master Bài 21. Toàn bộ 10/10 tư thế đều xóa sạch miệng gốc bằng nội suy điều hòa Dirichlet, khoảng cách an toàn dưới chóp mũi từ +7,44 px đến +15,24 px.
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
            src={staticFile("art/bai22/character-sheets/alpha-dual-mode-sheet.jpg")}
            style={{width: "100%", flex: 1, minHeight: 0, objectFit: "contain", backgroundColor: "#F5EDE0"}}
          />
          <div style={{padding: "14px 20px", color: "#1E293B"}}>
            <div style={{fontSize: 20, fontWeight: 800, color: "#0369A1"}}>
              HẠT ALPHA — Thiết kế Hình thái Kép (Giọng Sài Gòn: Adam)
            </div>
            <div style={{fontSize: 15.5, marginTop: 4, lineHeight: 1.45}}>
              Kết nối xuyên suốt từ thí nghiệm Rutherford 1919 sang vết sương chữ Y Blackett 1925 và bài toán năng lượng liên kết Helium-4 (28,3 MeV). Khóa chặt một miệng duy nhất trên 6/6 tư thế thoại.
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          background: "rgba(30, 41, 59, 0.92)",
          borderRadius: 12,
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          border: "1px solid rgba(251, 191, 36, 0.5)",
        }}
      >
        <div style={{fontSize: 17, fontWeight: 700, color: "#FDE68A"}}>
          Chuẩn Khẩu hình V3.0 (Sunlit / Darkroom / Solar — Khóa hàm trên dưới mũi):
        </div>
        <div style={{display: "flex", gap: 28, alignItems: "center"}}>
          {(["rest", "m", "e", "a", "o", "smile"] as const).map((v) => (
            <div key={v} style={{display: "flex", alignItems: "center", gap: 8}}>
              <Img
                src={staticFile(`art/bai22/character-sprites/linh-sunlit-mouth-${v}.png`)}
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
