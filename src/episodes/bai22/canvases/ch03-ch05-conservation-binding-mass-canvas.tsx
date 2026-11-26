import React, {useEffect, useRef} from "react";
import {Easing, interpolate} from "remotion";
import {STUDIO_FONTS} from "../../../studio";
import {
  HINH_22_3_BACKBONE,
  NuclearSymbol,
  SGK_HINH_22_3_NUCLIDES,
  drawNucleonClusterCounted,
  drawScientificCard,
  drawSingleNucleon,
  paintExactAlpha4Nucleons,
} from "../components/nuclear-primitives";

export type Ch3ToCh5Mode =
  | "c11-chem-vs-nuclear"
  | "c12-stimulated-vs-spontaneous"
  | "c13-conserve-mass-number"
  | "c14-conserve-charge"
  | "c15-coulomb-paradox"
  | "c16-strong-nuclear-force"
  | "c17-binding-energy"
  | "c18-binding-energy-per-nucleon"
  | "c19-graph-hinh-22-3"
  | "c20-mystery-scale-h22-4"
  | "c21-mass-defect-formula"
  | "c22-einstein-relation"
  | "c23-helium-calculation";

export const Ch03ToCh05PhysicsCanvas: React.FC<{
  readonly mode: Ch3ToCh5Mode;
  readonly localFrame: number;
  readonly durationFrames: number;
}> = ({mode, localFrame: f, durationFrames: dur}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const u = f / Math.max(1, dur - 1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    if (mode === "c11-chem-vs-nuclear") {
      // Split-world visual comparison: Left = Chemical Reaction (atoms rearrange, nuclei unchanged)
      // Right = Nuclear Reaction (nuclei transform into new elements!)
      const mix = interpolate(u, [0.15, 0.72], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

      ctx.save();
      drawScientificCard(ctx, 540, 108, 635, 675, {
        borderColor: "rgba(56, 189, 248, 0.75)",
        title: "PHẢN ỨNG HÓA HỌC (2H₂ + O₂ → 2H₂O)",
        titleColor: "#7DD3FC",
      });

      // Oxygen atom + 2 Hydrogen atoms rearranging electron shells while nuclei stay IDENTICAL
      const ox = 855;
      const oy = 425;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.52)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ox, oy, 76, 0, Math.PI * 2);
      ctx.stroke();
      drawNucleonClusterCounted(ctx, ox, oy, 8, 8, 8.5, f * 0.03);
      ctx.fillStyle = "#BAE6FD";
      ctx.font = `700 18px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Hạt nhân O (giữ nguyên)", ox, oy + 108);

      const hDist = interpolate(mix, [0, 1], [185, 92]);
      for (const sgn of [-1, 1]) {
        const hx = ox + sgn * hDist;
        const hy = oy - 48 * mix;
        ctx.strokeStyle = "rgba(125, 211, 252, 0.52)";
        ctx.beginPath();
        ctx.arc(hx, hy, 36, 0, Math.PI * 2);
        ctx.stroke();
        drawSingleNucleon(ctx, hx, hy, 9.5, true, false);
      }

      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText("• Chỉ sắp xếp lại liên kết electron lớp vỏ", ox, 650);
      ctx.fillText("• Nguyên tố hóa học được bảo toàn", ox, 686);

      // Right Card: Nuclear Reaction
      drawScientificCard(ctx, 1205, 108, 645, 675, {
        borderColor: "rgba(251, 191, 36, 0.85)",
        title: "PHẢN ỨNG HẠT NHÂN (⁴₂He + ¹⁴₇N → ¹⁷₈O + ¹₁H)",
        titleColor: "#FDE047",
      });

      const nCx = 1528;
      const nCy = 425;
      if (mix < 0.5) {
        const k = mix / 0.5;
        paintExactAlpha4Nucleons(ctx, interpolate(k, [0, 1], [1345, nCx - 25]), nCy, 12, f * 0.12, 0.5);
        drawNucleonClusterCounted(ctx, interpolate(k, [0, 1], [1645, nCx + 25]), nCy, 7, 7, 11, f * 0.05);
      } else {
        const k = (mix - 0.5) / 0.5;
        drawNucleonClusterCounted(ctx, interpolate(k, [0, 1], [nCx, 1395]), nCy - 12, 8, 9, 11.5, f * 0.05, true);
        drawSingleNucleon(ctx, interpolate(k, [0, 1], [nCx, 1695]), nCy + 10, 13, true, true);
      }

      ctx.fillStyle = "#FEF08A";
      ctx.font = `700 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText("• Biến đổi trực tiếp bên trong HẠT NHÂN", nCx, 650);
      ctx.fillText("• Tạo thành hạt nhân của nguyên tố mới!", nCx, 686);
      ctx.restore();
    } else if (mode === "c12-stimulated-vs-spontaneous") {
      // Two categories per SGK page 97: Stimulated vs Spontaneous (²³⁸₉₂U -> ²³⁴₉₀Th + ⁴₂He)
      const prog = interpolate(u, [0.12, 0.72], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

      ctx.save();
      drawScientificCard(ctx, 540, 110, 635, 665, {
        borderColor: "rgba(52, 211, 153, 0.8)",
        title: "1. PHẢN ỨNG HẠT NHÂN KÍCH THÍCH",
        titleColor: "#6EE7B7",
      });

      const lCx = 858;
      const lCy = 390;
      if (prog < 0.5) {
        const k = prog / 0.5;
        paintExactAlpha4Nucleons(ctx, interpolate(k, [0, 1], [670, lCx - 22]), lCy, 11, f * 0.14, 0.5);
        drawNucleonClusterCounted(ctx, lCx + 38, lCy, 7, 7, 11, f * 0.04);
      } else {
        const k = (prog - 0.5) / 0.5;
        drawNucleonClusterCounted(ctx, interpolate(k, [0, 1], [lCx, 745]), lCy - 20, 8, 9, 11.5, f * 0.04);
        drawSingleNucleon(ctx, interpolate(k, [0, 1], [lCx, 1020]), lCy + 24, 12, true, true);
      }
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18.5px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Các hạt nhân tương tác với nhau tạo hạt nhân mới", lCx, 635);
      ctx.fillStyle = "#A7F3D0";
      ctx.fillText("(Ví dụ: Phản ứng phân hạch, tổng hợp hạt nhân)", lCx, 672);

      // Right Card: Spontaneous nuclear decay
      drawScientificCard(ctx, 1205, 110, 645, 665, {
        borderColor: "rgba(251, 146, 60, 0.85)",
        title: "2. PHẢN ỨNG HẠT NHÂN TỰ PHÁT",
        titleColor: "#FDBA74",
      });

      const rCx = 1528;
      const rCy = 385;
      if (prog < 0.45) {
        const tremble = Math.sin(f * 0.8) * 3.2;
        drawNucleonClusterCounted(ctx, rCx + tremble, rCy, 92, 146, 11.5, f * 0.03);
      } else {
        const k = (prog - 0.45) / 0.55;
        drawNucleonClusterCounted(ctx, interpolate(k, [0, 1], [rCx, 1425]), rCy, 90, 144, 11.2, f * 0.03);
        paintExactAlpha4Nucleons(ctx, interpolate(k, [0, 1], [rCx, 1695]), rCy - 28 * k, 11, f * 0.16, 0.65);
      }
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Hạt nhân không bền tự phân rã thành hạt nhân mới", rCx, 635);
      ctx.fillStyle = "#FED7AA";
      ctx.fillText("(Chi tiết sẽ khám phá ở Bài 23: Hiện tượng phóng xạ)", rCx, 672);
      ctx.restore();
    } else if (mode === "c13-conserve-mass-number") {
      // Visual nucleon counting: 4 + 14 = 18 BEFORE, 17 + 1 = 18 AFTER!
      ctx.save();
      drawScientificCard(ctx, 560, 96, 1280, 710, {
        title: "ĐỊNH LUẬT BẢO TOÀN SỐ NUCLEON (BẢO TOÀN SỐ KHỐI A)",
      });

      // Before column
      paintExactAlpha4Nucleons(ctx, 765, 315, 14, f * 0.08, 0.45);
      drawNucleonClusterCounted(ctx, 985, 315, 7, 7, 12.5, f * 0.04);
      ctx.fillStyle = "#FDE047";
      ctx.font = "800 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("4   +   14   =   18 nucleon", 875, 455);

      // Arrow
      ctx.fillStyle = "#FBBF24";
      ctx.font = "800 44px Georgia, serif";
      ctx.fillText("⟶", 1195, 325);

      // After column
      drawNucleonClusterCounted(ctx, 1415, 315, 8, 9, 12.5, f * 0.04);
      drawSingleNucleon(ctx, 1655, 315, 15, true, true);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = "800 34px Georgia, serif";
      ctx.fillText("17   +   1   =   18 nucleon", 1525, 455);

      // Highlight formula box
      ctx.fillStyle = "rgba(30, 41, 59, 0.95)";
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(855, 535, 690, 125, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFBEB";
      ctx.font = "800 46px Georgia, serif";
      ctx.fillText("A₁ + A₂ = A₃ + A₄", 1200, 612);

      ctx.fillStyle = "#CBD5E1";
      ctx.font = `600 20px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Tổng số nucleon trước và sau phản ứng luôn bằng nhau.", 1200, 725);
      ctx.restore();
    } else if (mode === "c14-conserve-charge") {
      // Glowing proton charges: 2 + 7 = 9 BEFORE, 8 + 1 = 9 AFTER + Mini equation puzzle!
      ctx.save();
      drawScientificCard(ctx, 560, 92, 1280, 735, {
        title: "ĐỊNH LUẬT BẢO TOÀN ĐIỆN TÍCH (Z₁ + Z₂ = Z₃ + Z₄)",
      });

      // Glowing proton clusters
      paintExactAlpha4Nucleons(ctx, 745, 275, 13, f * 0.08, 0.65);
      drawNucleonClusterCounted(ctx, 955, 275, 7, 7, 11.5, f * 0.04, true);
      ctx.fillStyle = "#FDE047";
      ctx.font = "800 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Z trước:  2  +  7  =  9", 850, 395);

      ctx.fillStyle = "#FBBF24";
      ctx.font = "800 40px Georgia, serif";
      ctx.fillText("⟶", 1185, 285);

      drawNucleonClusterCounted(ctx, 1405, 275, 8, 9, 11.5, f * 0.04, true);
      drawSingleNucleon(ctx, 1635, 275, 14.5, true, true);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = "800 30px Georgia, serif";
      ctx.fillText("Z sau:  8  +  1  =  9", 1515, 395);

      // Quick interactive equation puzzle + reveal
      const ansAlpha = interpolate(f, [dur * 0.52, dur * 0.68], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.8)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(620, 448, 1160, 185, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#7DD3FC";
      ctx.font = `700 21px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText("THỬ TÀI CÂN BẰNG NHANH:", 650, 488);
      ctx.fillStyle = "#FFFBEB";
      ctx.font = "700 34px Georgia, serif";
      ctx.fillText("²⁷₁₃Al  +  ⁴₂He  ⟶  ³⁰₁₅P  +  ?", 650, 548);

      if (ansAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = ansAlpha;
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `700 24px ${STUDIO_FONTS.sans}`;
        ctx.fillText("⇒ A = 31 − 30 = 1 ;  Z = 15 − 15 = 0  ⇒  Hạt neutron ¹₀n !", 1125, 548);
        ctx.restore();
      }

      // Crucial pedagogical warning required by prompt!
      ctx.fillStyle = "#FCA5A5";
      ctx.font = `700 19.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "⚠ Lưu ý: Phản ứng hạt nhân bảo toàn số khối A và điện tích Z — KHÔNG bảo toàn tổng khối lượng nghỉ!",
        650,
        608
      );
      ctx.restore();
    } else if (mode === "c15-coulomb-paradox") {
      // Two positive protons repelling via Coulomb force vs staying bound inside nucleus!
      ctx.save();
      const cx = 1220;
      const cy = 445;
      const sep = interpolate(Math.sin(f * 0.14), [-1, 1], [68, 132]);

      // Electrostatic repulsion field lines & outward arrows
      ctx.strokeStyle = "rgba(248, 113, 113, 0.78)";
      ctx.lineWidth = 4;
      // Left arrow
      ctx.beginPath();
      ctx.moveTo(cx - sep - 32, cy);
      ctx.lineTo(cx - sep - 125, cy);
      ctx.lineTo(cx - sep - 106, cy - 12);
      ctx.moveTo(cx - sep - 125, cy);
      ctx.lineTo(cx - sep - 106, cy + 12);
      ctx.stroke();
      // Right arrow
      ctx.beginPath();
      ctx.moveTo(cx + sep + 32, cy);
      ctx.lineTo(cx + sep + 125, cy);
      ctx.lineTo(cx + sep + 106, cy - 12);
      ctx.moveTo(cx + sep + 125, cy);
      ctx.lineTo(cx + sep + 106, cy + 12);
      ctx.stroke();

      drawSingleNucleon(ctx, cx - sep, cy, 28, true, true);
      drawSingleNucleon(ctx, cx + sep, cy, 28, true, true);

      ctx.fillStyle = "#FCA5A5";
      ctx.font = `700 24px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Lực đẩy tĩnh điện Coulomb (cùng điện tích dương +e)", cx, cy - 88);

      ctx.fillStyle = "#FEF08A";
      ctx.font = `700 28px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Tại sao các proton trong hạt nhân không bị đẩy văng ra xa?", cx, cy + 115);
      ctx.restore();
    } else if (mode === "c16-strong-nuclear-force") {
      // Short-range nuclear interaction aura (~10⁻¹⁵ m) — NO mechanical strings/springs!
      ctx.save();
      const cx = 1235;
      const cy = 445;
      const auraPulse = 1 + Math.sin(f * 0.15) * 0.04;

      // Soft potential-well field glow representing nuclear interaction range ~ 10⁻¹⁵ m
      const wellGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 155 * auraPulse);
      wellGrad.addColorStop(0, "rgba(56, 189, 248, 0.55)");
      wellGrad.addColorStop(0.65, "rgba(16, 185, 129, 0.28)");
      wellGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = wellGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 155 * auraPulse, 0, Math.PI * 2);
      ctx.fill();

      // Dashed range circle r ~ 10⁻¹⁵ m
      ctx.strokeStyle = "rgba(110, 231, 183, 0.82)";
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dimension bracket showing ~ 10⁻¹⁵ m
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 138, cy + 168);
      ctx.lineTo(cx + 138, cy + 168);
      ctx.stroke();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 25px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Bán kính tác dụng cỡ  10⁻¹⁵ m", cx, cy + 204);

      // Nucleon cluster inside potential well (p-p, n-n, p-n all attract!)
      drawNucleonClusterCounted(ctx, cx, cy, 6, 6, 19, f * 0.04, true);

      drawScientificCard(ctx, 640, 108, 1180, 132, {
        borderColor: "rgba(110, 231, 183, 0.8)",
        title: "LỰC HẠT NHÂN (TƯƠNG TÁC MẠNH)",
        titleColor: "#6EE7B7",
      });
      ctx.fillStyle = "#F8FAFC";
      ctx.font = `500 20px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText(
        "• Không phụ thuộc điện tích (hút cả p–p, n–n, p–n) • Rất mạnh trong phạm vi ~10⁻¹⁵ m, giảm cực nhanh ngoài hạt nhân.",
        664,
        198
      );
      ctx.restore();
    } else if (mode === "c17-binding-energy") {
      // Supplying minimum external energy E_lk to separate He-4 into 2p + 2n
      const pull = interpolate(u, [0.18, 0.78], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });

      ctx.save();
      drawScientificCard(ctx, 590, 105, 1240, 700, {
        title: "NĂNG LƯỢNG LIÊN KẾT HẠT NHÂN (Eₗₖ)",
      });

      const cx = 1130;
      const cy = 425;

      // Energy field halo shrinking as nucleons are pulled apart
      if (pull < 0.95) {
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110 * (1 - pull * 0.6));
        g.addColorStop(0, `rgba(251, 191, 36, ${(0.55 * (1 - pull)).toFixed(3)})`);
        g.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 110, 0, Math.PI * 2);
        ctx.fill();
      }

      const dist = interpolate(pull, [0, 1], [19, 155]);
      const dirs: Array<[number, number, boolean]> = [
        [-1, -0.7, true],
        [1, -0.7, false],
        [-1, 0.7, false],
        [1, 0.7, true],
      ];
      for (const [dx, dy, isP] of dirs) {
        drawSingleNucleon(ctx, cx + dx * dist, cy + dy * dist, 24, isP, isP);
      }

      // Vertical Energy Input Meter on right side
      const mx = 1565;
      const my = 240;
      const mw = 58;
      const mh = 360;
      ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2.5;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeRect(mx, my, mw, mh);

      const fillH = mh * pull;
      const barGrad = ctx.createLinearGradient(mx, my + mh, mx, my);
      barGrad.addColorStop(0, "#0284C7");
      barGrad.addColorStop(0.55, "#F59E0B");
      barGrad.addColorStop(1, "#FDE047");
      ctx.fillStyle = barGrad;
      ctx.fillRect(mx + 4, my + mh - fillH, mw - 8, fillH);

      ctx.fillStyle = "#FDE047";
      ctx.font = "800 34px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText("Eₗₖ", mx + 78, my + mh - fillH + 12);
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Năng lượng tối thiểu", mx - 45, my + mh + 38);
      ctx.fillText("cung cấp để tách hạt nhân", mx - 68, my + mh + 64);
      ctx.restore();
    } else if (mode === "c18-binding-energy-per-nucleon") {
      // Comparing total E_lk vs average E_lkr = E_lk / A (MeV/nucleon)
      ctx.save();
      drawScientificCard(ctx, 560, 102, 1280, 710, {
        title: "NĂNG LƯỢNG LIÊN KẾT RIÊNG:  Eₗₖᵣ = Eₗₖ / A  (MeV/nucleon)",
      });

      // Left: Iron-56 (A=56) vs Right: Uranium-238 (A=238)
      drawNucleonClusterCounted(ctx, 855, 330, 26, 30, 11.5, f * 0.03);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("⁵⁶₂₆Fe  (A = 56)", 855, 448);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Tổng Eₗₖ ≈ 492 MeV", 855, 482);
      ctx.fillStyle = "#FDE047";
      ctx.font = `800 23px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Eₗₖᵣ = Eₗₖ / 56 ≈ 8,79 MeV/nucleon (Rất cao!)", 855, 518);

      drawNucleonClusterCounted(ctx, 1485, 330, 92, 146, 12.5, f * 0.03);
      ctx.fillStyle = "#FCA5A5";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.fillText("²³⁸₉₂U  (A = 238)", 1485, 448);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Tổng Eₗₖ ≈ 1802 MeV (Lớn hơn)", 1485, 482);
      ctx.fillStyle = "#FDBA74";
      ctx.font = `800 23px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Nhưng Eₗₖᵣ ≈ 7,57 MeV/nucleon (Thấp hơn!)", 1485, 518);

      // Formula box (22.1)
      ctx.fillStyle = "rgba(30, 41, 59, 0.96)";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(865, 568, 610, 118, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFBEB";
      ctx.font = "800 42px Georgia, serif";
      ctx.fillText("Eₗₖᵣ = Eₗₖ / A   (MeV/nucleon)", 1170, 640);

      ctx.fillStyle = "#CBD5E1";
      ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "Thước đo mức độ liên kết trung bình trên mỗi nucleon (Eₗₖᵣ càng lớn → hạt nhân càng bền vững).",
        1170,
        742
      );
      ctx.restore();
    } else if (mode === "c19-graph-hinh-22-3") {
      // Exact scientific landscape of SGK Hình 22.3 with ALL 22 labelled red nuclides!
      ctx.save();
      drawScientificCard(ctx, 515, 76, 1345, 790, {
        title: "HÌNH 22.3 SGK — ĐỒ THỊ NĂNG LƯỢNG LIÊN KẾT RIÊNG Eₗₖᵣ THEO SỐ KHỐI A",
      });

      const gx0 = 615;
      const gy0 = 760;
      const gw = 1160;
      const gh = 580;

      const mapX = (A: number) => gx0 + (A / 250) * gw;
      const mapY = (elkr: number) => gy0 - (elkr / 10) * gh;

      // Subtle grid lines matching SGK Hình 22.3 (A = 0..240 step 20; E_lkr = 0..10 step 1)
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      for (let a = 0; a <= 240; a += 20) {
        const x = mapX(a);
        ctx.beginPath();
        ctx.moveTo(x, gy0 - gh);
        ctx.lineTo(x, gy0);
        ctx.stroke();
        ctx.fillStyle = "#CBD5E1";
        ctx.font = `600 15px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(String(a), x, gy0 + 24);
      }
      for (let e = 0; e <= 10; e += 1) {
        const y = mapY(e);
        ctx.beginPath();
        ctx.moveTo(gx0, y);
        ctx.lineTo(gx0 + gw, y);
        ctx.stroke();
        ctx.fillStyle = "#CBD5E1";
        ctx.font = `600 15px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "right";
        ctx.fillText(String(e), gx0 - 12, y + 5);
      }

      // Highlight zone around Peak (50 <= A <= 95, Fe-56 / Ni)
      const peakAlpha = interpolate(u, [0.35, 0.62], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (peakAlpha > 0.02) {
        ctx.fillStyle = `rgba(16, 185, 129, ${(0.14 * peakAlpha).toFixed(3)})`;
        ctx.fillRect(mapX(50), gy0 - gh, mapX(95) - mapX(50), gh);
        ctx.fillStyle = `rgba(110, 231, 183, ${peakAlpha.toFixed(3)})`;
        ctx.font = `700 17px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText("Vùng bền vững nhất (~8,8 MeV/nucleon)", mapX(72), gy0 - gh + 28);
      }

      // Axes
      ctx.strokeStyle = "#7DD3FC";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0 - gh - 16);
      ctx.lineTo(gx0, gy0);
      ctx.lineTo(gx0 + gw + 18, gy0);
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 18px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText("Eₗₖᵣ (MeV/nucleon)", gx0 - 45, gy0 - gh - 26);
      ctx.fillText("Số khối A", gx0 + gw - 35, gy0 + 52);

      // Progressive sweep along the empirical backbone curve
      const maxARevealed = interpolate(u, [0.05, 0.78], [4, 245], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      let started = false;
      for (const [A, elkr] of HINH_22_3_BACKBONE) {
        if (A > maxARevealed) break;
        const px = mapX(A);
        const py = mapY(elkr);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      // Plot all 22 exact red points from SGK Hình 22.3!
      for (const pt of SGK_HINH_22_3_NUCLIDES) {
        if (pt.A > maxARevealed) continue;
        const px = mapX(pt.A);
        const py = mapY(pt.elkr);
        const isPeak = pt.sym === "Fe";

        ctx.fillStyle = isPeak ? "#FDE047" : "#EF4444";
        ctx.strokeStyle = "#FFFBEB";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, isPeak ? 6.5 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isPeak ? "#FDE047" : "#F8FAFC";
        ctx.font = `${isPeak ? 800 : 600} ${isPeak ? 16 : 13.5}px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(`${pt.A}${pt.sym}`, px + pt.labelOffset[0], py + pt.labelOffset[1]);
      }
      ctx.restore();
    } else if (mode === "c20-mystery-scale-h22-4") {
      // Faithful animated precision balance scale matching SGK Hình 22.4 (page 99)!
      // Left pan: bound He-4 nucleus (LIGHTER -> HIGHER!)
      // Right pan: 2p + 2n free nucleons (HEAVIER -> LOWER!)
      const tilt = interpolate(u, [0.14, 0.55], [0, 0.19], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.back(1.4)),
      });

      const bx = 1235;
      const pivotY = 275;

      ctx.save();
      drawScientificCard(ctx, 595, 92, 1245, 735, {
        title: "HÌNH 22.4 SGK — SO SÁNH KHỐI LƯỢNG NUCLEON RỜI VÀ HẠT NHÂN LIÊN KẾT",
      });

      // Brass central pillar & base
      ctx.fillStyle = "#B48332";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.5;
      ctx.fillRect(bx - 14, pivotY, 28, 430);
      ctx.beginPath();
      ctx.ellipse(bx, 715, 135, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tilted Balance Beam (positive clockwise tilt -> Right pan goes DOWN, Left pan goes UP!)
      const armLen = 305;
      const leftX = bx - Math.cos(tilt) * armLen;
      const leftY = pivotY - Math.sin(tilt) * armLen;
      const rightX = bx + Math.cos(tilt) * armLen;
      const rightY = pivotY + Math.sin(tilt) * armLen;

      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(rightX, rightY);
      ctx.stroke();

      // Left Pan: Bound He-4 nucleus (4,001506 u — LIGHTER!)
      const panDrop = 195;
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(leftX - 78, leftY + panDrop);
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(leftX + 78, leftY + panDrop);
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(leftX, leftY + panDrop, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      paintExactAlpha4Nucleons(ctx, leftX, leftY + panDrop - 30, 17, f * 0.06, 0.5);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Hạt nhân ⁴₂He đã liên kết", leftX, leftY + panDrop + 54);
      ctx.fillText("m(He) < 2mₚ + 2mₙ", leftX, leftY + panDrop + 82);

      // Right Pan: 2 free protons + 2 free neutrons (4,031882 u — HEAVIER!)
      ctx.strokeStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.moveTo(rightX, rightY);
      ctx.lineTo(rightX - 78, rightY + panDrop);
      ctx.moveTo(rightX, rightY);
      ctx.lineTo(rightX + 78, rightY + panDrop);
      ctx.stroke();
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.ellipse(rightX, rightY + panDrop, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      const offsets = [-45, -15, 15, 45];
      offsets.forEach((ox, idx) => {
        drawSingleNucleon(ctx, rightX + ox, rightY + panDrop - 24, 15, idx < 2, idx < 2);
      });
      ctx.fillStyle = "#FCA5A5";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.fillText("2 proton + 2 neutron rời", rightX, rightY + panDrop + 54);
      ctx.fillText("2mₚ + 2mₙ (Nặng hơn!)", rightX, rightY + panDrop + 82);
      ctx.restore();
    } else if (mode === "c21-mass-defect-formula") {
      // Step-by-step Mass Defect Formula (22.2) + Atomic vs Nuclear mass distinction!
      ctx.save();
      drawScientificCard(ctx, 560, 102, 1280, 710, {
        title: "ĐỘ HỤT KHỐI CỦA HẠT NHÂN (Δm) — CÔNG THỨC (22.2)",
      });

      const s1 = interpolate(f, [15, 40], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const s2 = interpolate(f, [65, 95], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const s3 = interpolate(f, [120, 155], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

      ctx.textAlign = "left";
      if (s1 > 0.01) {
        ctx.globalAlpha = s1;
        ctx.fillStyle = "#93C5FD";
        ctx.font = `600 24px ${STUDIO_FONTS.sans}`;
        ctx.fillText("• Tổng khối lượng các nucleon riêng lẻ:   Z·mₚ + (A − Z)·mₙ", 620, 225);
      }
      if (s2 > 0.01) {
        ctx.globalAlpha = s2;
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `600 24px ${STUDIO_FONTS.sans}`;
        ctx.fillText("• Khối lượng hạt nhân ᴬᶻX sau khi liên kết:   mₓ  (luôn nhỏ hơn!)", 620, 290);
      }
      if (s3 > 0.01) {
        ctx.globalAlpha = s3;
        ctx.fillStyle = "rgba(30, 41, 59, 0.96)";
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(680, 350, 1040, 145, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFBEB";
        ctx.font = "800 46px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("Δm  =  [ Z·mₚ + (A − Z)·mₙ ]  −  mₓ", 1200, 438);

        // Distinction box: Nuclear mass vs Neutral Atomic mass
        ctx.fillStyle = "rgba(120, 53, 15, 0.45)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(620, 545, 1160, 195, 14);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#FDE047";
        ctx.font = `700 21px ${STUDIO_FONTS.sans}`;
        ctx.fillText("📌 PHÂN BIỆT QUAN TRỌNG KHI TRA BẢNG SỐ LIỆU:", 650, 588);
        ctx.fillStyle = "#F8FAFC";
        ctx.font = `500 19.5px ${STUDIO_FONTS.sans}`;
        ctx.fillText("• Số nucleon (Z proton và A−Z neutron) KHÔNG hề biến mất!", 650, 628);
        ctx.fillText(
          "• mₓ là khối lượng HẠT NHÂN trần (khác khối lượng nguyên tử trung hòa có cộng thêm Z electron).",
          650,
          666
        );
        ctx.fillText("• Đơn vị khối lượng nguyên tử:  1 amu (kí hiệu quốc tế: 1 u) ≈ 1,66054 × 10⁻²⁷ kg.", 650, 704);
      }
      ctx.restore();
    } else if (mode === "c22-einstein-relation") {
      // Einstein Rest Energy & Binding Energy E_lk = (E_2 - E_1) = Δm·c²
      ctx.save();
      drawScientificCard(ctx, 560, 96, 1280, 715, {
        title: "HỆ THỨC EINSTEIN — MỐI LIÊN HỆ KHỐI LƯỢNG VÀ NĂNG LƯỢNG",
      });

      ctx.fillStyle = "rgba(20, 48, 38, 0.92)";
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(620, 165, 1160, 465, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#FEF9C3";
      ctx.font = "800 50px Georgia, serif";
      ctx.fillText("E₀ = m₀c²       (và  E = mc²)", 1200, 255);

      const rev2 = interpolate(f, [62, 105], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (rev2 > 0.02) {
        ctx.globalAlpha = rev2;
        ctx.fillStyle = "#BAE6FD";
        ctx.font = `600 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText(
          "Hệ nucleon rời:  E₂ = [Zmₚ + (A − Z)mₙ]c²     ⟶     Hạt nhân liên kết:  E₁ = mₓc²  (thấp hơn!)",
          1200,
          340
        );

        ctx.fillStyle = "#6EE7B7";
        ctx.font = "800 52px Georgia, serif";
        ctx.fillText("Eₗₖ  =  E₂ − E₁  =  Δm · c²", 1200, 445);

        ctx.fillStyle = "#FDE68A";
        ctx.font = `700 25px ${STUDIO_FONTS.sans}`;
        ctx.fillText("Quy đổi tiện dụng:   1 u · c²  ≈  931,5 MeV", 1200, 545);
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `500 19.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "Năng lượng không xuất hiện từ hư vô: độ giảm năng lượng nghỉ của hệ chính bằng năng lượng liên kết.",
        1200,
        705
      );
      ctx.restore();
    } else if (mode === "c23-helium-calculation") {
      // Clear step-by-step Helium-4 calculation using consistent CODATA nuclear masses!
      ctx.save();
      drawScientificCard(ctx, 540, 88, 1310, 745, {
        title: "VÍ DỤ TÍNH TOÁN CHUẨN XÁC CHO HẠT NHÂN HELIUM (⁴₂He)",
      });

      const step1 = interpolate(f, [10, 36], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const step2 = interpolate(f, [58, 90], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const step3 = interpolate(f, [120, 155], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const step4 = interpolate(f, [182, 215], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

      ctx.textAlign = "left";
      if (step1 > 0.01) {
        ctx.globalAlpha = step1;
        ctx.fillStyle = "#93C5FD";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText("1. Bộ khối lượng hạt nhân nhất quán (Z = 2, N = 2):", 590, 185);
        ctx.fillStyle = "#F8FAFC";
        ctx.font = "600 24px Georgia, serif";
        ctx.fillText("mₚ ≈ 1,007276 u    •    mₙ ≈ 1,008665 u    •    mα ≈ 4,001506 u", 625, 228);
      }
      if (step2 > 0.01) {
        ctx.globalAlpha = step2;
        ctx.fillStyle = "#FDE047";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText("2. Độ hụt khối Δm:", 590, 305);
        ctx.fillStyle = "#FFFBEB";
        ctx.font = "700 28px Georgia, serif";
        ctx.fillText("Δm = (2 × 1,007276 + 2 × 1,008665) − 4,001506 = 0,030376 u ≈ 0,03038 u", 625, 352);
      }
      if (step3 > 0.01) {
        ctx.globalAlpha = step3;
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText("3. Năng lượng liên kết Eₗₖ (với 1 u·c² ≈ 931,5 MeV):", 590, 435);
        ctx.fillStyle = "#ECFDF5";
        ctx.font = "700 30px Georgia, serif";
        ctx.fillText("Eₗₖ = Δm · c² ≈ 0,03038 × 931,5 ≈ 28,3 MeV", 625, 482);
      }
      if (step4 > 0.01) {
        ctx.globalAlpha = step4;
        ctx.fillStyle = "#FDBA74";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText("4. Năng lượng liên kết riêng Eₗₖᵣ (cho A = 4 nucleon):", 590, 565);
        ctx.fillStyle = "#FFF7ED";
        ctx.font = "800 32px Georgia, serif";
        ctx.fillText("Eₗₖᵣ = Eₗₖ / A ≈ 28,3 / 4 ≈ 7,07 MeV/nucleon", 625, 615);

        ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
        ctx.font = `italic 17px ${STUDIO_FONTS.sans}`;
        ctx.fillText(
          "*Ghi chú: Giá trị Eₗₖᵣ ≈ 7,07 MeV/nucleon khớp chính xác điểm ⁴He trên đồ thị Hình 22.3 SGK.",
          590,
          778
        );
      }
      ctx.restore();
    }
  }, [mode, f, dur, u]);

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {mode === "c12-stimulated-vs-spontaneous" && (
        <>
          <div
            style={{
              position: "absolute",
              left: 585,
              width: 545,
              top: 525,
              padding: "10px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid rgba(52, 211, 153, 0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <NuclearSymbol A={4} Z={2} el="He" size={32} color="#FDE047" />
            <span style={{fontSize: 28, color: "#F8FAFC", fontWeight: 700}}>+</span>
            <NuclearSymbol A={14} Z={7} el="N" size={32} color="#93C5FD" />
            <span style={{fontSize: 30, color: "#6EE7B7", fontWeight: 700}}>→</span>
            <NuclearSymbol A={17} Z={8} el="O" size={32} color="#6EE7B7" />
            <span style={{fontSize: 28, color: "#F8FAFC", fontWeight: 700}}>+</span>
            <NuclearSymbol A={1} Z={1} el="H" size={32} color="#FCA5A5" />
          </div>
          <div
            style={{
              position: "absolute",
              left: 1255,
              width: 545,
              top: 525,
              padding: "10px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(15, 23, 42, 0.9)",
              border: "1.5px solid rgba(251, 146, 60, 0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <NuclearSymbol A={238} Z={92} el="U" size={32} color="#FDBA74" />
            <span style={{fontSize: 30, color: "#FBBF24", fontWeight: 700}}>→</span>
            <NuclearSymbol A={234} Z={90} el="Th" size={32} color="#93C5FD" />
            <span style={{fontSize: 28, color: "#F8FAFC", fontWeight: 700}}>+</span>
            <NuclearSymbol A={4} Z={2} el="He" size={32} color="#FDE047" />
          </div>
        </>
      )}
    </div>
  );
};
