import React, {useEffect, useRef} from "react";
import {Easing, interpolate} from "remotion";
import {STUDIO_FONTS} from "../../../studio";
import {
  NuclearSymbol,
  drawNucleonClusterCounted,
  drawScientificCard,
  drawSingleNucleon,
} from "../components/nuclear-primitives";

export type Ch6ToCh8Mode =
  | "c24-curve-hinh-22-5"
  | "c25-fission-process-h22-6"
  | "c26-chain-reaction-qualitative"
  | "c27-solar-journey"
  | "c28-fusion-d-d"
  | "c29-conditions-and-comparison"
  | "c30-finale-challenge";

export const Ch06ToCh08FissionFusionCanvas: React.FC<{
  readonly mode: Ch6ToCh8Mode;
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

    if (mode === "c24-curve-hinh-22-5") {
      // Exact simplified binding-energy curve Hình 22.5 SGK (page 100) with points M, N, T, Q, P!
      ctx.save();
      drawScientificCard(ctx, 530, 88, 1320, 745, {
        title: "HÌNH 22.5 SGK — ĐỒ THỊ ĐƠN GIẢN HÓA Eₗₖᵣ THEO SỐ KHỐI A",
      });

      const gx0 = 640;
      const gy0 = 720;
      const gw = 1100;
      const gh = 520;
      const mapX = (A: number) => gx0 + (A / 270) * gw;
      const mapY = (e: number) => gy0 - (e / 10) * gh;

      // Grid matching Hình 22.5 (A = 0..270 step 30; E = 0..10 step 2)
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      for (let a = 0; a <= 270; a += 30) {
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
      for (let e = 0; e <= 10; e += 2) {
        const y = mapY(e);
        ctx.beginPath();
        ctx.moveTo(gx0, y);
        ctx.lineTo(gx0 + gw, y);
        ctx.stroke();
        ctx.fillStyle = "#CBD5E1";
        ctx.textAlign = "right";
        ctx.fillText(String(e), gx0 - 12, y + 5);
      }

      // Axes
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0 - gh - 15);
      ctx.lineTo(gx0, gy0);
      ctx.lineTo(gx0 + gw + 18, gy0);
      ctx.stroke();

      // Smooth simplified curve M -> N -> T -> Q -> P
      const pts = {
        M: [mapX(4), mapY(1.2)],
        N: [mapX(24), mapY(6.2)],
        T: [mapX(62), mapY(8.8)],
        Q: [mapX(148), mapY(8.35)],
        P: [mapX(242), mapY(7.55)],
      } as const;

      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(pts.M[0], pts.M[1]);
      ctx.quadraticCurveTo(mapX(10), mapY(5.0), pts.N[0], pts.N[1]);
      ctx.quadraticCurveTo(mapX(36), mapY(8.75), pts.T[0], pts.T[1]);
      ctx.quadraticCurveTo(mapX(105), mapY(8.72), pts.Q[0], pts.Q[1]);
      ctx.lineTo(pts.P[0], pts.P[1]);
      ctx.stroke();

      // Mark points M, N, T, Q, P
      (Object.entries(pts) as Array<[string, readonly [number, number]]>).forEach(([k, [px, py]]) => {
        ctx.fillStyle = k === "T" || k === "Q" ? "#FDE047" : "#38BDF8";
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.font = `800 20px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText(k, px + (k === "M" ? 16 : 0), py - 14);
      });

      // Animated Fission Transition Arrow from P (heavy) -> Q -> T (intermediate, higher E_lkr!)
      const arrowProg = interpolate(u, [0.18, 0.72], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      const axStart = pts.P[0] - 8;
      const ayStart = pts.P[1] + 28;
      const axEnd = interpolate(arrowProg, [0, 1], [axStart, (pts.Q[0] + pts.T[0]) * 0.5]);
      const ayEnd = interpolate(arrowProg, [0, 1], [ayStart, (pts.Q[1] + pts.T[1]) * 0.5 + 28]);

      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(axStart, ayStart);
      ctx.lineTo(axEnd, ayEnd);
      ctx.lineTo(axEnd + 16, ayEnd - 8);
      ctx.moveTo(axEnd, ayEnd);
      ctx.lineTo(axEnd + 14, ayEnd + 12);
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.font = `700 21px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Phân hạch hạt nhân (Đoạn PQ → vùng trung bình QT)", (axStart + pts.Q[0]) / 2, ayStart + 46);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "Eₗₖᵣ tăng  ⇒  Tổng năng lượng nghỉ của hệ giảm  ⇒  Giải phóng năng lượng!",
        gx0 + gw * 0.52,
        gy0 + 76
      );
      ctx.restore();
    } else if (mode === "c25-fission-process-h22-6") {
      // Clean educational 4-stage liquid-drop fission process of U-235 matching SGK Hình 22.6 (page 101)!
      ctx.save();
      drawScientificCard(ctx, 530, 84, 1320, 755, {
        title: "HÌNH 22.6 SGK — TIẾN TRÌNH PHÂN HẠCH CỦA HẠT NHÂN ²³⁵₉₂U",
      });

      const cx = 1140;
      const cy = 395;

      if (u < 0.24) {
        // Stage 1: Slow neutron approaches U-235
        const k = u / 0.24;
        drawSingleNucleon(ctx, interpolate(k, [0, 1], [760, cx - 72]), cy, 15, false, false);
        drawNucleonClusterCounted(ctx, cx, cy, 92, 143, 13, f * 0.03);
        ctx.fillStyle = "#93C5FD";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText("Bước 1: Hạt nhân ²³⁵₉₂U hấp thụ một neutron chậm (¹₀n)", cx, 555);
      } else if (u < 0.52) {
        // Stage 2 & 3: Excited compound nucleus ²³⁶₉₂U* elongates into dumbbell (~10⁻¹⁴ s)
        const k = (u - 0.24) / 0.28;
        const neckSep = interpolate(k, [0, 1], [12, 62]);
        const osc = Math.sin(f * 0.55) * 4;
        // Glowing excited halo
        const hg = ctx.createRadialGradient(cx, cy, 14, cx, cy, 145);
        hg.addColorStop(0, "rgba(251, 191, 36, 0.45)");
        hg.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, cy, 145, 0, Math.PI * 2);
        ctx.fill();

        drawNucleonClusterCounted(ctx, cx - neckSep - osc, cy, 39, 56, 11.5, f * 0.04);
        drawNucleonClusterCounted(ctx, cx + neckSep + osc, cy, 53, 88, 12.2, -f * 0.04);

        ctx.fillStyle = "#FDE047";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(
          "Bước 2–3: Tạo trạng thái kích thích ²³⁶₉₂U* không bền, biến dạng mạnh (~10⁻¹⁴ s)",
          cx,
          555
        );
      } else {
        // Stage 4: Splits into two medium nuclei (⁹⁵₃₉Y + ¹³⁸₅₃I) + 3 neutrons + kinetic energy (~200 MeV)
        const k = (u - 0.52) / 0.48;
        const fragDist = interpolate(k, [0, 1], [68, 225], {easing: Easing.out(Easing.cubic)});

        // Gentle concentric golden kinetic-energy wave rings (NOT explosion/fireball!)
        for (let r = 0; r < 2; r++) {
          const rad = 50 + ((k * 240 + r * 90) % 240);
          const op = Math.max(0, 1 - rad / 240) * 0.45;
          ctx.strokeStyle = `rgba(253, 224, 71, ${op.toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }

        drawNucleonClusterCounted(ctx, cx - fragDist, cy - 22 * k, 39, 56, 11.2, f * 0.05);
        drawNucleonClusterCounted(ctx, cx + fragDist, cy + 18 * k, 53, 85, 12.0, -f * 0.05);

        ctx.font = "700 24px Georgia, serif";
        ctx.fillStyle = "#6EE7B7";
        ctx.textAlign = "center";
        ctx.fillText("⁹⁵₃₉Y", cx - fragDist, cy - 22 * k - 62);
        ctx.fillText("¹³⁸₅₃I", cx + fragDist, cy + 18 * k - 68);

        // 3 emitted prompt neutrons
        const nAngles = [-0.65, 0.0, 0.65];
        for (const a of nAngles) {
          const nr = interpolate(k, [0, 1], [30, 265]);
          const nx = cx + Math.cos(a) * nr;
          const ny = cy - 95 * k + Math.sin(a) * nr * 0.55;
          drawSingleNucleon(ctx, nx, ny, 12.5, false, false);
        }

        ctx.fillStyle = "#FDE047";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText(
          "Bước 4: Tách thành hai hạt nhân trung bình + 3 neutron + Tỏa ~200 MeV (động năng sản phẩm)",
          cx,
          555
        );
      }
      ctx.restore();
    } else if (mode === "c26-chain-reaction-qualitative") {
      // Strictly educational qualitative 3-regime comparison (Tắt dần / Duy trì ổn định / Tăng dần)
      ctx.save();
      drawScientificCard(ctx, 515, 86, 1345, 750, {
        title: "NGUYÊN LÍ PHẢN ỨNG PHÂN HẠCH DÂY CHUYỀN — BA TRẠNG THÁI ĐỊNH TÍNH",
      });

      const cols = [
        {
          x: 550,
          title: "1. TẮT DẦN (k < 1)",
          color: "#94A3B8",
          border: "rgba(148, 163, 184, 0.65)",
          counts: [2, 1, 0],
          desc: "Số phân hạch giảm dần rồi dừng hẳn.",
        },
        {
          x: 985,
          title: "2. DUY TRÌ ỔN ĐỊNH (k = 1)",
          color: "#6EE7B7",
          border: "rgba(52, 211, 153, 0.9)",
          counts: [1, 1, 1],
          desc: "Được kiểm soát chặt chẽ để phát điện dân sự an toàn.",
        },
        {
          x: 1420,
          title: "3. TĂNG DẦN (k > 1)",
          color: "#FDBA74",
          border: "rgba(251, 146, 60, 0.75)",
          counts: [1, 2, 4],
          desc: "Số phân hạch tăng nhanh qua từng thế hệ.",
        },
      ];

      cols.forEach((col, cIdx) => {
        const rev = interpolate(f, [15 + cIdx * 34, 42 + cIdx * 34], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (rev <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = rev;
        ctx.fillStyle = cIdx === 1 ? "rgba(6, 78, 59, 0.36)" : "rgba(15, 23, 42, 0.88)";
        ctx.strokeStyle = col.border;
        ctx.lineWidth = cIdx === 1 ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(col.x, 162, 405, 545, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col.color;
        ctx.font = `800 20.5px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(col.title, col.x + 202, 204);

        // Draw 3 symbolic generations of neutral nuclear circles
        col.counts.forEach((cnt, genIdx) => {
          const gy = 278 + genIdx * 112;
          if (cnt === 0) {
            ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
            ctx.font = `italic 18px ${STUDIO_FONTS.sans}`;
            ctx.fillText("(Dừng chuỗi)", col.x + 202, gy + 8);
            return;
          }
          const span = (cnt - 1) * 74;
          for (let i = 0; i < cnt; i++) {
            const nx = col.x + 202 - span / 2 + i * 74;
            if (genIdx > 0) {
              ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(col.x + 202, gy - 82);
              ctx.lineTo(nx, gy - 24);
              ctx.stroke();
            }
            ctx.fillStyle = col.color;
            ctx.beginPath();
            ctx.arc(nx, gy, 20, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        ctx.fillStyle = "#F8FAFC";
        ctx.font = `500 17.5px ${STUDIO_FONTS.sans}`;
        ctx.fillText(col.desc, col.x + 202, 655, 365);
        ctx.restore();
      });

      ctx.fillStyle = "#FDE68A";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText(
        "Trong công nghiệp năng lượng hòa bình, việc kiểm soát duy trì k = 1 giúp cung cấp nguồn điện ổn định.",
        1188,
        785
      );
      ctx.restore();
    } else if (mode === "c27-solar-journey") {
      // Shimmering solar plasma waves & hot plasma callout on top of `bg-solar-core-cosmos.jpg`
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(f * 0.12);
      const sunGrad = ctx.createRadialGradient(1480, 480, 60, 1480, 480, 620);
      sunGrad.addColorStop(0, `rgba(254, 249, 195, ${(0.28 * pulse).toFixed(3)})`);
      sunGrad.addColorStop(0.5, `rgba(251, 146, 60, ${(0.16 * pulse).toFixed(3)})`);
      sunGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, 1920, 1080);

      drawScientificCard(ctx, 110, 96, 670, 155, {
        borderColor: "rgba(251, 191, 36, 0.85)",
        title: "MẶT TRỜI — NGÔI SAO PLASMA NÓNG KHỔNG LỒ",
        titleColor: "#FDE047",
      });
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `500 19.5px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText("Nguồn năng lượng chiếu sáng và sưởi ấm Trái Đất hàng tỉ năm", 134, 178);
      ctx.fillStyle = "#FDE68A";
      ctx.fillText("được sinh ra từ các phản ứng TỔNG HỢP HẠT NHÂN!", 134, 214);
      ctx.restore();
    } else if (mode === "c28-fusion-d-d") {
      // SGK page 102 Deuterium + Deuterium -> Helium-3 + Neutron (~ 4 MeV)
      const prog = interpolate(u, [0.12, 0.68], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });

      ctx.save();
      drawScientificCard(ctx, 545, 92, 1300, 735, {
        title: "PHẢN ỨNG TỔNG HỢP HẠT NHÂN (MINH HỌA THEO SGK TR. 102)",
      });

      const cx = 1195;
      const cy = 375;

      if (prog < 0.52) {
        const k = prog / 0.52;
        const d = interpolate(k, [0, 1], [275, 22]);
        drawNucleonClusterCounted(ctx, cx - d, cy, 1, 1, 21, f * 0.08, true);
        drawNucleonClusterCounted(ctx, cx + d, cy, 1, 1, 21, -f * 0.08, true);
        ctx.fillStyle = "#93C5FD";
        ctx.font = "700 28px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("²₁H", cx - d, cy - 52);
        ctx.fillText("²₁H", cx + d, cy - 52);
      } else {
        const k = (prog - 0.52) / 0.48;
        // Golden fusion energy wave
        const rWave = 35 + k * 230;
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.75 * (1 - k)).toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, rWave, 0, Math.PI * 2);
        ctx.stroke();

        const heX = interpolate(k, [0, 1], [cx, cx - 165]);
        const nX = interpolate(k, [0, 1], [cx, cx + 215]);
        drawNucleonClusterCounted(ctx, heX, cy - 12 * k, 2, 1, 21, f * 0.08, true);
        drawSingleNucleon(ctx, nX, cy + 16 * k, 20, false, false);

        ctx.font = "700 28px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#6EE7B7";
        ctx.fillText("³₂He", heX, cy - 12 * k - 56);
        ctx.fillStyle = "#BAE6FD";
        ctx.fillText("¹₀n", nX, cy + 16 * k - 50);
        ctx.fillStyle = "#FDE047";
        ctx.font = `800 24px ${STUDIO_FONTS.sans}`;
        ctx.fillText("Tỏa năng lượng (~4 MeV)", cx, cy + 98);
      }

      ctx.fillStyle = "rgba(203, 213, 225, 0.9)";
      ctx.font = `italic 17.5px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText(
        "*Ghi chú: Đây là ví dụ phản ứng tổng hợp hạt nhân trong SGK; bên trong Mặt Trời diễn ra chuỗi phản ứng tổng hợp các hạt nhân nhẹ phức tạp hơn.",
        cx,
        782,
        1210
      );
      ctx.restore();
    } else if (mode === "c29-conditions-and-comparison") {
      // Visual Conditions (Temperature, Density, Confinement time) + Visual Side-by-Side Fission vs Fusion!
      ctx.save();
      // Top card: Conditions to overcome Coulomb barrier
      drawScientificCard(ctx, 535, 84, 1315, 255, {
        borderColor: "rgba(251, 146, 60, 0.85)",
        title: "ĐIỀU KIỆN XẢY RA TỔNG HỢP HẠT NHÂN (PHẢN ỨNG NHIỆT HẠCH)",
        titleColor: "#FDBA74",
      });

      // Visual mini diagram of two positive nuclei overcoming Coulomb barrier at ~10⁷ - 10⁸ K
      drawSingleNucleon(ctx, 645, 232, 19, true, true);
      drawSingleNucleon(ctx, 735, 232, 19, true, true);
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(595, 232);
      ctx.lineTo(622, 232);
      ctx.moveTo(785, 232);
      ctx.lineTo(758, 232);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `600 19.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText("• Nhiệt độ cực cao (10⁷ – 10⁸ K) để thắng lực đẩy Coulomb, tiến vào tầm 10⁻¹⁵ m.", 830, 188);
      ctx.fillText("• Mật độ hạt nhân đủ lớn  &  Thời gian duy trì trạng thái plasma đủ dài.", 830, 228);
      ctx.fillStyle = "#FDE68A";
      ctx.fillText("→ Vì cần nhiệt độ rất cao nên còn gọi là PHẢN ỨNG NHIỆT HẠCH.", 830, 268);

      // Bottom visual comparison: FISSION vs FUSION
      drawScientificCard(ctx, 535, 368, 635, 340, {
        borderColor: "rgba(125, 211, 252, 0.8)",
        title: "PHÂN HẠCH",
        titleColor: "#7DD3FC",
      });
      drawNucleonClusterCounted(ctx, 665, 515, 28, 42, 10, f * 0.03);
      ctx.fillStyle = "#FBBF24";
      ctx.font = "800 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("⟶", 820, 524);
      drawNucleonClusterCounted(ctx, 945, 485, 14, 18, 9, f * 0.04);
      drawNucleonClusterCounted(ctx, 945, 558, 14, 18, 9, -f * 0.04);
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Hạt nhân rất nặng → Các hạt nhân nhẹ hơn", 852, 658);

      drawScientificCard(ctx, 1205, 368, 645, 340, {
        borderColor: "rgba(52, 211, 153, 0.8)",
        title: "TỔNG HỢP HẠT NHÂN",
        titleColor: "#6EE7B7",
      });
      drawNucleonClusterCounted(ctx, 1345, 485, 1, 1, 15, f * 0.06, true);
      drawNucleonClusterCounted(ctx, 1345, 558, 1, 1, 15, -f * 0.06, true);
      ctx.fillStyle = "#FBBF24";
      ctx.font = "800 34px Georgia, serif";
      ctx.fillText("⟶", 1505, 524);
      drawNucleonClusterCounted(ctx, 1655, 518, 2, 2, 16, f * 0.05, true);
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Các hạt nhân rất nhẹ → Hạt nhân nặng hơn", 1528, 658);

      // Shared energy-release banner
      ctx.fillStyle = "rgba(120, 53, 15, 0.55)";
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(535, 732, 1315, 82, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.font = `700 20.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "Điểm chung: Sản phẩm đều tiến về vùng bền vững hơn (tổng năng lượng nghỉ giảm) ⇒ TỎA NĂNG LƯỢNG!",
        1192,
        780
      );
      ctx.restore();
    } else if (mode === "c30-finale-challenge") {
      // Closing Challenge Question + 6 Interactive Web Lab Activities for Bài 22
      ctx.save();
      drawScientificCard(ctx, 560, 86, 1290, 218, {
        borderColor: "rgba(253, 224, 71, 0.92)",
        title: "THỬ THÁCH CUỐI PHIM — ĐẾN LƯỢT BẠN GIẢI THÍCH!",
        titleColor: "#FDE047",
      });

      ctx.fillStyle = "#FFFBEB";
      ctx.font = `700 25px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText(
        "“Vì sao phân hạch (tách hạt nhân nặng) và nhiệt hạch (gộp hạt nhân nhẹ)",
        592,
        178
      );
      ctx.fillText("ngược chiều nhau nhưng CẢ HAI đều có thể tỏa năng lượng?”", 592, 218);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = `600 18.5px ${STUDIO_FONTS.sans}`;
      ctx.fillText(
        "Gợi ý: Hãy nhìn vào đỉnh đồ thị năng lượng liên kết riêng Eₗₖᵣ (Hình 22.3 & 22.5)!",
        592,
        268
      );

      // 6 Interactive Web Activities Grid
      drawScientificCard(ctx, 560, 328, 1290, 495, {
        borderColor: "rgba(56, 189, 248, 0.8)",
        title: "TIẾP TỤC TRẢI NGHIỆM TRÊN HỆ THỐNG HỌC LIỆU TƯƠNG TÁC BÀI 22:",
        titleColor: "#7DD3FC",
      });

      const activities = [
        ["01. Khám phá buồng sương", "Quan sát nguyên lí hơi siêu bão hòa & chùm hạt α"],
        ["02. Nhận dạng vết sương chữ Y", "Phân tích ảnh thực nghiệm Blackett năm 1925"],
        ["03. Cân bằng phản ứng hạt nhân", "Vận dụng bảo toàn số khối A và điện tích Z"],
        ["04. Khảo sát năng lượng liên kết riêng", "Tra cứu trực tiếp đồ thị Eₗₖᵣ theo số khối A"],
        ["05. Tìm hiểu độ hụt khối", "Thí nghiệm chiếc cân vi mô Δm và Eₗₖ = Δmc²"],
        ["06. So sánh phân hạch & tổng hợp", "Mô phỏng 3D U-235 và tổng hợp hạt nhân nhẹ"],
      ];

      activities.forEach(([h, sub], idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const ax = 592 + col * 622;
        const ay = 398 + row * 132;
        const appear = interpolate(f, [24 + idx * 14, 44 + idx * 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (appear <= 0.01) return;

        ctx.save();
        ctx.globalAlpha = appear;
        ctx.fillStyle = "rgba(30, 41, 59, 0.92)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(ax, ay, 598, 112, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FDE68A";
        ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText(h, ax + 20, ay + 42);
        ctx.fillStyle = "#CBD5E1";
        ctx.font = `500 17px ${STUDIO_FONTS.sans}`;
        ctx.fillText(sub, ax + 20, ay + 78);
        ctx.restore();
      });
      ctx.restore();
    }
  }, [mode, f, dur, u]);

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {mode === "c25-fission-process-h22-6" && (
        <div
          style={{
            position: "absolute",
            left: 590,
            width: 1200,
            top: 635,
            padding: "16px 28px",
            borderRadius: 14,
            backgroundColor: "rgba(15, 23, 42, 0.94)",
            border: "2px solid rgba(251, 191, 36, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
          }}
        >
          <NuclearSymbol A={1} Z={0} el="n" size={40} color="#BAE6FD" />
          <span style={{fontSize: 36, color: "#F8FAFC", fontWeight: 700}}>+</span>
          <NuclearSymbol A={235} Z={92} el="U" size={40} color="#FDE047" />
          <span style={{fontSize: 38, color: "#FBBF24", fontWeight: 700}}>⟶</span>
          <NuclearSymbol A={236} Z={92} el="U" excited={true} size={40} color="#FDBA74" />
          <span style={{fontSize: 38, color: "#FBBF24", fontWeight: 700}}>⟶</span>
          <NuclearSymbol A={95} Z={39} el="Y" size={40} color="#6EE7B7" />
          <span style={{fontSize: 36, color: "#F8FAFC", fontWeight: 700}}>+</span>
          <NuclearSymbol A={138} Z={53} el="I" size={40} color="#6EE7B7" />
          <span style={{fontSize: 36, color: "#F8FAFC", fontWeight: 700}}>+ 3</span>
          <NuclearSymbol A={1} Z={0} el="n" size={40} color="#BAE6FD" />
        </div>
      )}

      {mode === "c28-fusion-d-d" && (
        <div
          style={{
            position: "absolute",
            left: 695,
            width: 1000,
            top: 595,
            padding: "18px 30px",
            borderRadius: 16,
            backgroundColor: "rgba(15, 23, 42, 0.94)",
            border: "2.5px solid rgba(52, 211, 153, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <NuclearSymbol A={2} Z={1} el="H" size={46} color="#93C5FD" />
          <span style={{fontSize: 40, color: "#F8FAFC", fontWeight: 700}}>+</span>
          <NuclearSymbol A={2} Z={1} el="H" size={46} color="#93C5FD" />
          <span style={{fontSize: 44, color: "#FBBF24", fontWeight: 700}}>⟶</span>
          <NuclearSymbol A={3} Z={2} el="He" size={46} color="#6EE7B7" />
          <span style={{fontSize: 40, color: "#F8FAFC", fontWeight: 700}}>+</span>
          <NuclearSymbol A={1} Z={0} el="n" size={46} color="#BAE6FD" />
        </div>
      )}
    </div>
  );
};
