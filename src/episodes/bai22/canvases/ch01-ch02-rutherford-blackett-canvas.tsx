import React, {useEffect, useRef} from "react";
import {Easing, interpolate} from "remotion";
import {STUDIO_FONTS} from "../../../studio";
import {
  NuclearSymbol,
  drawNucleonClusterCounted,
  drawScientificCard,
  drawSingleNucleon,
  paintExactAlpha4Nucleons,
} from "../components/nuclear-primitives";
import {mulberry32} from "../stages/bai22-parallax-stages";

export type Ch1Ch2Mode =
  | "c01-notebook-recap"
  | "c02-nz-stamp-1971"
  | "c03-time-travel-1919"
  | "c04-rutherford-h22-1"
  | "c05-rutherford-observation"
  | "c06-mystery-product"
  | "c07-blackett-cutaway"
  | "c08-vapor-condensation"
  | "c09-y-fork-evidence"
  | "c10-reaction-decoded";

export const Ch01Ch02RutherfordBlackettCanvas: React.FC<{
  readonly mode: Ch1Ch2Mode;
  readonly localFrame: number;
  readonly durationFrames: number;
}> = ({mode, localFrame: f, durationFrames: dur}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    const u = f / Math.max(1, dur - 1);

    if (mode === "c01-notebook-recap") {
      // Floating warm notebook card linking Bài 21 -> Bài 22 central question
      const reveal = interpolate(f, [32, 62], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      if (reveal <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = reveal;
      drawScientificCard(ctx, 1180, 140, 650, 360, {
        title: "SỔ GHI CHÉP KHOA HỌC — TỪ BÀI 21 ĐẾN BÀI 22",
      });

      // Left mini atom (Bài 21) -> arrow '?' -> Right different element nucleus
      const ax = 1330;
      const ay = 325;
      ctx.strokeStyle = "rgba(147, 197, 253, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 74, 32, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ax, ay, 74, 32, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      drawNucleonClusterCounted(ctx, ax, ay, 7, 7, 10, f * 0.05);

      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 18px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Tập 01: Hạt nhân nguyên tử X", ax, ay + 95);

      // Animated transformation arrow with pulsing '?'
      const pulse = 1 + Math.sin(f * 0.18) * 0.08;
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1435, ay);
      ctx.lineTo(1565, ay);
      ctx.lineTo(1550, ay - 11);
      ctx.moveTo(1565, ay);
      ctx.lineTo(1550, ay + 11);
      ctx.stroke();

      ctx.fillStyle = "#FDE047";
      ctx.font = `800 ${Math.round(34 * pulse)}px Georgia, serif`;
      ctx.fillText("?", 1500, ay - 22);

      const bx = 1685;
      drawNucleonClusterCounted(ctx, bx, ay, 8, 9, 10.5, -f * 0.05, true);
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Nguyên tố khác Y (?)", bx, ay + 95);
      ctx.restore();
    } else if (mode === "c02-nz-stamp-1971") {
      // Faithful artistic recreation of the 1971 New Zealand 7c Stamp (SGK page 96)
      const zoomStamp = interpolate(u, [0, 0.45, 1], [0.92, 1.06, 1.18], {
        easing: Easing.inOut(Easing.cubic),
      });
      const cx = 1235;
      const cy = 455;
      const sw = 680;
      const sh = 420;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoomStamp, zoomStamp);

      // Perforated cream stamp paper border
      ctx.fillStyle = "#F5ECD8";
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 28;
      ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      ctx.shadowBlur = 0;

      // Stamp perforation notches along all 4 edges
      ctx.fillStyle = "#1E1610";
      for (let x = -sw / 2 + 18; x < sw / 2 - 10; x += 26) {
        ctx.beginPath();
        ctx.arc(x, -sh / 2, 6.5, 0, Math.PI * 2);
        ctx.arc(x, sh / 2, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let y = -sh / 2 + 18; y < sh / 2 - 10; y += 26) {
        ctx.beginPath();
        ctx.arc(-sw / 2, y, 6.5, 0, Math.PI * 2);
        ctx.arc(sw / 2, y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner warm olive-brown historical stamp field (matching actual NZ 1971 7c stamp!)
      ctx.fillStyle = "#5B4631";
      ctx.fillRect(-sw / 2 + 22, -sh / 2 + 22, sw - 44, sh - 44);

      // Right-hand portrait panel of Ernest Rutherford in Prussian-indigo chiaroscuro
      const px = 42;
      const py = -sh / 2 + 38;
      const pw = 258;
      const ph = sh - 76;
      const portGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
      portGrad.addColorStop(0, "#171C36");
      portGrad.addColorStop(1, "#2E2546");
      ctx.fillStyle = portGrad;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = "#D6C3A5";
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);

      // Stylized painterly silhouette & features of Lord Rutherford (mustache, collar, jacket)
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      // Shoulders / dark suit
      ctx.fillStyle = "#111626";
      ctx.beginPath();
      ctx.ellipse(px + pw * 0.52, py + ph + 15, 128, 120, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      // White shirt collar
      ctx.fillStyle = "#F1EAE0";
      ctx.beginPath();
      ctx.moveTo(px + pw * 0.38, py + ph - 92);
      ctx.lineTo(px + pw * 0.52, py + ph - 48);
      ctx.lineTo(px + pw * 0.66, py + ph - 92);
      ctx.closePath();
      ctx.fill();
      // Warm gouache head & distinctive mustache
      ctx.fillStyle = "#DFB499";
      ctx.beginPath();
      ctx.ellipse(px + pw * 0.52, py + 138, 56, 70, -0.05, 0, Math.PI * 2);
      ctx.fill();
      // Silver-parted hair & iconic walrus mustache
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.arc(px + pw * 0.52, py + 108, 57, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(px + pw * 0.49, py + 162, 22, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();

      // Left-side stamp inscription: New Zealand / Lord Rutherford / 1871-1937 / 7c
      ctx.fillStyle = "#F5EDE0";
      ctx.textAlign = "left";
      ctx.font = `500 23px ${STUDIO_FONTS.sans}`;
      ctx.fillText("New Zealand", -sw / 2 + 48, -sh / 2 + 76);
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Lord Rutherford", -sw / 2 + 48, -sh / 2 + 106);
      ctx.font = `500 19px ${STUDIO_FONTS.sans}`;
      ctx.fillText("1871–1937", -sw / 2 + 48, -sh / 2 + 133);

      // Highlighted glow around the stamp's nuclear equation as camera pushes in!
      const eqGlow = interpolate(u, [0.22, 0.55], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (eqGlow > 0.02) {
        ctx.fillStyle = `rgba(253, 224, 71, ${(0.18 * eqGlow).toFixed(3)})`;
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.88 * eqGlow).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-sw / 2 + 38, -26, 336, 78, 12);
        ctx.fill();
        ctx.stroke();
      }

      // Handwritten-style golden equation on stamp: ¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H
      const drawStampNuclide = (lx: number, ly: number, a: string, z: string, sym: string, col: string) => {
        ctx.fillStyle = col;
        ctx.font = "700 17px Georgia, serif";
        ctx.textAlign = "right";
        ctx.fillText(a, lx, ly - 12);
        ctx.fillText(z, lx, ly + 8);
        ctx.font = "700 31px Georgia, serif";
        ctx.textAlign = "left";
        ctx.fillText(sym, lx + 4, ly + 4);
      };
      drawStampNuclide(-sw / 2 + 62, 16, "14", "7", "N", "#FDE047");
      ctx.fillStyle = "#FEF08A";
      ctx.font = "700 26px Georgia, serif";
      ctx.fillText("+", -sw / 2 + 106, 19);
      drawStampNuclide(-sw / 2 + 142, 16, "4", "2", "He", "#FDE047");
      ctx.fillText("→", -sw / 2 + 202, 19);
      drawStampNuclide(-sw / 2 + 252, 16, "17", "8", "O", "#6EE7B7");
      ctx.fillStyle = "#FEF08A";
      ctx.fillText("+", -sw / 2 + 298, 19);
      drawStampNuclide(-sw / 2 + 328, 16, "1", "1", "H", "#FDE047");

      // 7c denomination
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `800 56px ${STUDIO_FONTS.sans}`;
      ctx.fillText("7", -sw / 2 + 54, sh / 2 - 54);
      ctx.font = `700 28px ${STUDIO_FONTS.sans}`;
      ctx.fillText("c", -sw / 2 + 90, sh / 2 - 74);

      ctx.restore();

      // Caption badge underneath matching SGK page 96
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 310, 742, 620, 64, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF3C7";
      ctx.font = `600 21px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Tem bưu chính New Zealand (1971) — Đối chiếu Mở đầu tr. 96 SGK", cx, 781);
      ctx.restore();
    } else if (mode === "c03-time-travel-1919") {
      // Historical milestone comparison card so students NEVER confuse 1909-1911 (Bài 21) with 1919 (Bài 22)!
      const op = interpolate(f, [24, 52], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (op <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = op;
      drawScientificCard(ctx, 1145, 118, 695, 355, {
        title: "DÒNG THỜI GIAN NGHIÊN CỨU CỦA E. RUTHERFORD",
      });

      // Row 1: 1909 - 1911 (Bài 21)
      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.beginPath();
      ctx.roundRect(1172, 178, 640, 118, 12);
      ctx.fill();
      ctx.fillStyle = "#93C5FD";
      ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
      ctx.fillText("1909 – 1911 (Tập 01 • Bài 21): Tán xạ hạt α trên lá vàng mỏng", 1194, 214);
      ctx.fillStyle = "#CBD5E1";
      ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText("→ Hạt α bị lệch hướng do lực đẩy Coulomb (hạt nhân Au KHÔNG đổi)", 1194, 248);
      ctx.fillText("→ Khám phá sự tồn tại của Hạt nhân nguyên tử.", 1194, 276);

      // Row 2: 1919 (Bài 22 — highlighted)
      const r2Op = interpolate(f, [72, 102], [0.25, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      ctx.globalAlpha = op * r2Op;
      ctx.fillStyle = "rgba(120, 53, 15, 0.52)";
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(1172, 314, 640, 134, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FDE047";
      ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
      ctx.fillText("1919 (Tập 02 • Bài 22): Cho chùm hạt α tương tác khí Nitrogen", 1194, 350);
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText("→ KHÔNG dùng lá vàng; nghiên cứu tương tác trực tiếp với hạt nhân ¹⁴₇N", 1194, 384);
      ctx.fillText("→ Mở đường phát hiện phản ứng biến đổi hạt nhân đầu tiên!", 1194, 414);
      ctx.restore();
    } else if (mode === "c04-rutherford-h22-1") {
      // Exact technical cutaway of SGK Hình 22.1 (P, A, S, K)
      ctx.save();
      // Outer backing panel
      drawScientificCard(ctx, 645, 98, 1205, 745, {
        title: "HÌNH 22.1 SGK — SƠ ĐỒ THÍ NGHIỆM CỦA RUTHERFORD (MÔ PHỎNG LỊCH SỬ)",
      });

      // Horizontal Brass & Glass Chamber body
      const boxX = 760;
      const boxY = 340;
      const boxW = 630;
      const boxH = 260;

      // Subtle nitrogen gas tint inside chamber
      const gasGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
      gasGrad.addColorStop(0, "rgba(56, 189, 248, 0.14)");
      gasGrad.addColorStop(1, "rgba(14, 116, 144, 0.22)");
      ctx.fillStyle = gasGrad;
      ctx.fillRect(boxX, boxY, boxW, boxH);

      // Chamber walls & brass flanges (left & right vertical end-plates just like Hình 22.1!)
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 4;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      // Left & Right heavy brass end flanges
      ctx.fillStyle = "#B48332";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2;
      ctx.fillRect(boxX - 24, boxY - 26, 24, boxH + 52);
      ctx.strokeRect(boxX - 24, boxY - 26, 24, boxH + 52);
      ctx.fillRect(boxX + boxW, boxY - 26, 24, boxH + 52);
      ctx.strokeRect(boxX + boxW, boxY - 26, 24, boxH + 52);

      // Two upper gas inlet/outlet tubes A with stopcock valves (exact match to Hình 22.1!)
      const portXs = [boxX + 135, boxX + 465];
      for (const px of portXs) {
        // Erase top wall gap under tube
        ctx.fillStyle = "rgba(18, 36, 56, 0.95)";
        ctx.fillRect(px - 14, boxY - 4, 28, 10);
        // Vertical glass tube
        ctx.strokeStyle = "#BAE6FD";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(px - 14, boxY);
        ctx.lineTo(px - 14, boxY - 125);
        ctx.moveTo(px + 14, boxY);
        ctx.lineTo(px + 14, boxY - 125);
        ctx.stroke();
        // Stopcock valve diamond/handle
        ctx.fillStyle = "#D97706";
        ctx.strokeStyle = "#FEF3C7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(px, boxY - 68, 28, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Movable internal holder rod & radioactive alpha source P inside chamber
      const pX = boxX + 365;
      const pY = boxY + 145;
      // Horizontal guide bar at bottom of chamber
      ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
      ctx.fillRect(boxX + 60, boxY + 210, boxW - 90, 16);
      // Vertical stand holding P
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pX, boxY + 226);
      ctx.lineTo(pX, pY - 28);
      ctx.stroke();
      // Source capsule P
      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 2.5;
      ctx.fillRect(pX - 16, pY - 22, 32, 44);
      ctx.strokeRect(pX - 16, pY - 22, 32, 44);

      // Thin silver window + ZnS fluorescent screen S on right end-plate
      const sX = boxX + boxW + 24;
      const sY = pY;
      ctx.fillStyle = "#34D399";
      ctx.shadowColor = "#10B981";
      ctx.shadowBlur = 14;
      ctx.fillRect(sX, sY - 52, 10, 104);
      ctx.shadowBlur = 0;

      // Optical Microscope K facing screen S on the right
      const kX = sX + 38;
      ctx.fillStyle = "#C2923E";
      ctx.strokeStyle = "#3B2810";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(kX, sY - 16);
      ctx.lineTo(kX + 62, sY - 28);
      ctx.lineTo(kX + 165, sY - 36);
      ctx.lineTo(kX + 165, sY + 36);
      ctx.lineTo(kX + 62, sY + 28);
      ctx.lineTo(kX, sY + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sequential camera callouts: P -> A -> S -> K
      const callouts = [
        {code: "P", desc: "Nguồn phát hạt α (²¹⁰₈₄Po)", x: pX, y: pY, revealF: 22},
        {code: "A", desc: "Đường nạp & hút khí (chứa ¹⁴₇N)", x: portXs[0], y: boxY - 68, revealF: 78},
        {code: "S", desc: "Màn phủ chất huỳnh quang", x: sX + 5, y: sY, revealF: 134},
        {code: "K", desc: "Kính hiển vi quan sát vết sáng", x: kX + 95, y: sY, revealF: 190},
      ];

      callouts.forEach((c, idx) => {
        const a = interpolate(f, [c.revealF, c.revealF + 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        const rPulse = 24 + Math.sin((f - c.revealF) * 0.2) * 3.5;
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(c.x, c.y, rPulse, 0, Math.PI * 2);
        ctx.stroke();

        // Badge label on chamber
        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.arc(c.x, c.y - 38, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.font = "800 20px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(c.code, c.x, c.y - 31);

        // Bottom legend strip
        const lx = 685 + idx * 292;
        const ly = 685;
        ctx.fillStyle = "rgba(30, 41, 59, 0.92)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(lx, ly, 276, 82, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FDE047";
        ctx.font = `800 21px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText(`${c.code}:`, lx + 14, ly + 32);
        ctx.fillStyle = "#F8FAFC";
        ctx.font = `500 16.5px ${STUDIO_FONTS.sans}`;
        ctx.fillText(c.desc, lx + 14, ly + 60);
        ctx.restore();
      });

      // Also mark second A port once A is revealed
      if (f >= 78) {
        ctx.fillStyle = "#FDE047";
        ctx.font = "800 22px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("A", portXs[1], boxY - 102);
      }

      ctx.fillStyle = "rgba(203, 213, 225, 0.85)";
      ctx.font = `italic 16px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText(
        "*Tái hiện mô phỏng lịch sử giáo dục theo Hình 22.1 SGK — không hướng dẫn chế tạo hay thao tác nguồn phóng xạ thật.",
        685,
        812
      );
      ctx.restore();
    } else if (mode === "c05-rutherford-observation") {
      // Left-center: Nitrogen gas interaction inside chamber; Right: Eyepiece K view showing ¹₁H flashes!
      ctx.save();
      drawScientificCard(ctx, 620, 115, 690, 680, {
        title: "TƯƠNG TÁC TRONG KHOANG KHÍ NITROGEN (A)",
      });

      // Nitrogen-14 nuclei floating gently in gas
      for (let i = 0; i < 9; i++) {
        const nx = 760 + (i % 3) * 165 + Math.sin(f * 0.04 + i) * 10;
        const ny = 260 + Math.floor(i / 3) * 175 + Math.cos(f * 0.05 + i) * 10;
        drawNucleonClusterCounted(ctx, nx, ny, 7, 7, 7.5, i + f * 0.02);
        ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
        ctx.font = `600 14px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText("¹⁴₇N", nx, ny + 34);
      }

      // Alpha beam from P (x=675) + fast long-range ¹₁H reaching screen S (x=1265)!
      const sLineX = 1265;
      ctx.fillStyle = "#34D399";
      ctx.fillRect(sLineX, 215, 9, 510);
      ctx.fillStyle = "#A7F3D0";
      ctx.font = `700 18px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Màn S", sLineX - 18, 198);

      const cycle = (f % 72) / 72;
      const hitX = 925;
      const hitY = 435;
      if (cycle < 0.45) {
        const tA = cycle / 0.45;
        const ax = interpolate(tA, [0, 1], [675, hitX]);
        paintExactAlpha4Nucleons(ctx, ax, hitY, 9.5, f * 0.18, 0.55);
      } else {
        const tP = (cycle - 0.45) / 0.55;
        const px = interpolate(tP, [0, 1], [hitX, sLineX]);
        const py = interpolate(tP, [0, 1], [hitY, hitY - 38]);
        // Fast proton ¹₁H shooting to fluorescent screen S!
        ctx.strokeStyle = "rgba(253, 224, 71, 0.65)";
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(hitX, hitY);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);
        drawSingleNucleon(ctx, px, py, 10.5, true, true);
        ctx.fillStyle = "#FEF08A";
        ctx.font = "700 17px Georgia, serif";
        ctx.fillText("¹₁H", px, py - 18);
      }

      // Right Circular Microscope K Eyepiece View
      const eyeX = 1595;
      const eyeY = 425;
      const eyeR = 205;
      ctx.fillStyle = "#040B14";
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crosshair inside eyepiece K
      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(eyeX - eyeR + 16, eyeY);
      ctx.lineTo(eyeX + eyeR - 16, eyeY);
      ctx.moveTo(eyeX, eyeY - eyeR + 16);
      ctx.lineTo(eyeX, eyeY + eyeR - 16);
      ctx.stroke();

      // Scintillation flashes on screen S seen through K
      const flashSeeds = [
        [35, -42, 18],
        [-58, 28, 46],
        [44, 52, 68],
      ];
      for (const [dx, dy, trig] of flashSeeds) {
        const distF = ((f - trig) % 72 + 72) % 72;
        if (distF < 20) {
          const fl = 1 - distF / 20;
          const fg = ctx.createRadialGradient(eyeX + dx, eyeY + dy, 2, eyeX + dx, eyeY + dy, 46 * fl + 12);
          fg.addColorStop(0, `rgba(236, 253, 245, ${fl.toFixed(3)})`);
          fg.addColorStop(0.4, `rgba(52, 211, 153, ${(fl * 0.85).toFixed(3)})`);
          fg.addColorStop(1, "rgba(16, 185, 129, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(eyeX + dx, eyeY + dy, 46 * fl + 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Thị kính K quan sát màn S", eyeX, eyeY - eyeR - 22);

      // Observation notebook badge (does NOT reveal O-17 yet!)
      drawScientificCard(ctx, 1360, 668, 470, 126, {
        borderColor: "#34D399",
        title: "GHI NHẬN CỦA RUTHERFORD:",
        titleColor: "#6EE7B7",
      });
      ctx.fillStyle = "#F8FAFC";
      ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText("Xuất hiện dấu hiệu hạt nhân ¹₁H!", 1384, 742);
      ctx.fillStyle = "#CBD5E1";
      ctx.font = `italic 16px ${STUDIO_FONTS.sans}`;
      ctx.fillText("(Diễn biến đầy đủ bên trong vẫn là bí ẩn...)", 1384, 772);
      ctx.restore();
    } else if (mode === "c06-mystery-product") {
      // Unanswered scientific puzzle in Linh's notebook leading to Blackett's Cloud Chamber
      ctx.save();
      drawScientificCard(ctx, 680, 175, 1120, 480, {
        title: "CÂU HỎI CHƯA CÓ LỜI GIẢI SAU THÍ NGHIỆM RUTHERFORD",
      });

      const cy = 415;
      paintExactAlpha4Nucleons(ctx, 815, cy, 16, f * 0.08, 0.5);
      ctx.fillStyle = "#FDE68A";
      ctx.font = "700 32px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("⁴₂He", 815, cy + 72);

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "700 42px Georgia, serif";
      ctx.fillText("+", 920, cy + 10);

      drawNucleonClusterCounted(ctx, 1045, cy, 7, 7, 13, f * 0.05);
      ctx.fillStyle = "#93C5FD";
      ctx.font = "700 32px Georgia, serif";
      ctx.fillText("¹⁴₇N", 1045, cy + 72);

      ctx.fillStyle = "#FBBF24";
      ctx.font = "700 46px Georgia, serif";
      ctx.fillText("⟶", 1195, cy + 12);

      drawSingleNucleon(ctx, 1335, cy, 18, true, true);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = "700 32px Georgia, serif";
      ctx.fillText("¹₁H", 1335, cy + 72);

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "700 42px Georgia, serif";
      ctx.fillText("+", 1445, cy + 10);

      // Pulsing mystery silhouette '?'
      const qPulse = 1 + Math.sin(f * 0.16) * 0.07;
      ctx.strokeStyle = "#FDE047";
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(1605, cy, 62 * qPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#FDE047";
      ctx.font = "800 58px Georgia, serif";
      ctx.fillText("?", 1605, cy + 20);
      ctx.font = `600 20px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Phần còn lại đi đâu?", 1605, cy + 95);
      ctx.restore();
    } else if (mode === "c07-blackett-cutaway") {
      // Animated cross-section cutaway of Blackett's Cloud Chamber (4 required parts!)
      ctx.save();
      drawScientificCard(ctx, 640, 96, 1210, 760, {
        title: "BUỒNG SƯƠNG PATRICK BLACKETT (1925) — MẶT CẮT NGUYÊN LÍ",
      });

      const chX = 1145;
      const chY = 515;
      const chW = 480;
      const chH = 220;

      // 4. Vintage Camera mounted vertically above observation glass window
      ctx.fillStyle = "#926B2C";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.5;
      ctx.fillRect(chX - 52, 168, 104, 72);
      ctx.strokeRect(chX - 52, 168, 104, 72);
      // Accordion bellows + lens pointing down
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(chX - 36, 240, 72, 48);
      ctx.fillStyle = "#D9A441";
      ctx.fillRect(chX - 24, 288, 48, 24);
      // Camera sight cone
      ctx.fillStyle = "rgba(186, 230, 253, 0.09)";
      ctx.beginPath();
      ctx.moveTo(chX - 22, 312);
      ctx.lineTo(chX + 22, 312);
      ctx.lineTo(chX + chW / 2 - 20, chY - chH / 2);
      ctx.lineTo(chX - chW / 2 + 20, chY - chH / 2);
      ctx.closePath();
      ctx.fill();

      // 3. Side Light Source illuminating the observation zone horizontally
      const lampX = 720;
      const lampY = chY - 22;
      ctx.fillStyle = "#B48332";
      ctx.beginPath();
      ctx.roundRect(lampX, lampY - 36, 76, 72, 10);
      ctx.fill();
      const beamGrad = ctx.createLinearGradient(lampX + 76, lampY, chX + chW / 2, lampY);
      beamGrad.addColorStop(0, "rgba(254, 240, 138, 0.52)");
      beamGrad.addColorStop(0.5, "rgba(254, 249, 195, 0.22)");
      beamGrad.addColorStop(1, "rgba(254, 249, 195, 0.04)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(lampX + 76, lampY - 28);
      ctx.lineTo(chX + chW / 2, chY - chH / 2 + 18);
      ctx.lineTo(chX + chW / 2, chY + 34);
      ctx.lineTo(lampX + 76, lampY + 28);
      ctx.closePath();
      ctx.fill();

      // 2. Dark Velvet Observation Zone + Glass Cylinder Walls
      ctx.fillStyle = "#090D16";
      ctx.strokeStyle = "#BAE6FD";
      ctx.lineWidth = 4;
      ctx.fillRect(chX - chW / 2, chY - chH / 2, chW, chH);
      ctx.strokeRect(chX - chW / 2, chY - chH / 2, chW, chH);

      // 1. Supersaturated Vapor droplets shimmering inside + movable expansion piston floor
      const pistonDrop = interpolate(Math.sin(f * 0.08), [-1, 1], [0, 18]);
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2.5;
      ctx.fillRect(chX - chW / 2 + 6, chY + 46 + pistonDrop, chW - 12, 34);
      ctx.strokeRect(chX - chW / 2 + 6, chY + 46 + pistonDrop, chW - 12, 34);

      const rng = mulberry32(2207);
      for (let i = 0; i < 65; i++) {
        const vx = chX - chW / 2 + 24 + rng() * (chW - 48);
        const vy = chY - chH / 2 + 18 + rng() * 135;
        ctx.fillStyle = "rgba(186, 230, 253, 0.36)";
        ctx.beginPath();
        ctx.arc(vx + Math.sin(f * 0.05 + i) * 3, vy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint sample mist tracks appearing inside observation zone
      const trProgress = interpolate(f, [60, 180], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (trProgress > 0.02) {
        ctx.strokeStyle = `rgba(248, 250, 252, ${(0.82 * trProgress).toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(chX - 180, chY - 12);
        ctx.lineTo(chX - 180 + 310 * trProgress, chY - 34);
        ctx.moveTo(chX - 180, chY + 12);
        ctx.lineTo(chX - 180 + 290 * trProgress, chY + 26);
        ctx.stroke();
      }

      // 4 Clear Numbered Callout Cards on the right
      const items = [
        ["1. Hơi siêu bão hòa", "Hơi nước/cồn sẵn sàng ngưng tụ quanh các ion"],
        ["2. Vùng quan sát nền tối", "Tạo tương phản làm nổi bật các vệt sương trắng"],
        ["3. Chùm sáng chiếu ngang", "Chiếu sáng các giọt sương li ti dọc quỹ đạo"],
        ["4. Thiết bị ghi hình", "Chụp lại dấu vết đường đi của hạt mang điện"],
      ];
      items.forEach(([h, sub], idx) => {
        const appear = interpolate(f, [18 + idx * 32, 38 + idx * 32], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (appear <= 0.01) return;
        const rx = 1430;
        const ry = 185 + idx * 145;
        ctx.save();
        ctx.globalAlpha = appear;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rx, ry, 385, 118, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7DD3FC";
        ctx.font = `700 19.5px ${STUDIO_FONTS.sans}`;
        ctx.fillText(h, rx + 18, ry + 38);
        ctx.fillStyle = "#E2E8F0";
        ctx.font = `500 16px ${STUDIO_FONTS.sans}`;
        ctx.fillText(sub, rx + 18, ry + 74, 350);
        ctx.restore();
      });
      ctx.restore();
    } else if (mode === "c08-vapor-condensation") {
      // Microscopic mechanism: Charged alpha particle ionizes gas -> droplets condense into visible mist trail!
      ctx.save();
      drawScientificCard(ctx, 560, 120, 1270, 690, {
        title: "CƠ CHẾ HÌNH THÀNH VẾT SƯƠNG TRONG BUỒNG SƯƠNG",
      });

      const progress = interpolate(u, [0.06, 0.78], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const startX = 650;
      const endX = 1710;
      const trackY = 445;
      const curAlphaX = interpolate(progress, [0, 1], [startX, endX]);

      // Ion pairs & condensing water/alcohol micro-droplets behind the moving alpha particle!
      const stepCount = 22;
      for (let i = 0; i < stepCount; i++) {
        const ix = startX + (i / (stepCount - 1)) * (endX - startX);
        const dt = (curAlphaX - ix) / 220;
        if (dt <= 0) {
          // Un-ionized neutral vapor molecules ahead of particle
          ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
          ctx.beginPath();
          ctx.arc(ix, trackY + ((i % 2) * 2 - 1) * 24, 5, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const cond = Math.min(1, dt);
        const dy = ((i % 2) * 2 - 1) * 18;
        // Soft glowing condensed mist droplet cloud
        const dg = ctx.createRadialGradient(ix, trackY + dy * 0.4, 2, ix, trackY + dy * 0.4, 34 * cond + 8);
        dg.addColorStop(0, `rgba(248, 250, 252, ${(0.88 * cond).toFixed(3)})`);
        dg.addColorStop(0.55, `rgba(186, 230, 253, ${(0.42 * cond).toFixed(3)})`);
        dg.addColorStop(1, "rgba(186, 230, 253, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(ix, trackY + dy * 0.4, 34 * cond + 8, 0, Math.PI * 2);
        ctx.fill();

        // Ion core label '+'
        ctx.fillStyle = "rgba(56, 189, 248, 0.9)";
        ctx.font = "700 15px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("+", ix, trackY + dy * 0.4 + 5);
      }

      // Moving exact 2p+2n Alpha cluster at the head of the ionization wake
      paintExactAlpha4Nucleons(ctx, curAlphaX, trackY, 17, f * 0.16, 0.65);

      // 3-step visual legend at bottom of card
      const steps = [
        "① Hạt mang điện (α) bay qua môi trường hơi",
        "② Làm ion hóa các phân tử dọc quỹ đạo",
        "③ Hơi siêu bão hòa ngưng tụ thành VẾT SƯƠNG nhìn thấy được",
      ];
      steps.forEach((txt, idx) => {
        ctx.fillStyle = idx === 2 ? "#FDE68A" : "#E2E8F0";
        ctx.font = `${idx === 2 ? 700 : 500} 20px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText(txt, 610, 665 + idx * 42);
      });
      ctx.restore();
    } else if (mode === "c09-y-fork-evidence") {
      // Faithful artistic & scientific recreation of Blackett's 1925 photograph (SGK Hình 22.2, page 96)!
      const trackGrow = interpolate(f, [8, 68], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.quad),
      });
      const focusZoom = interpolate(u, [0.25, 0.85], [1.0, 1.18], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });

      const plateCx = 1230;
      const plateCy = 475;
      const pw = 620;
      const ph = 720;

      ctx.save();
      ctx.translate(plateCx, plateCy);
      ctx.scale(focusZoom, focusZoom);

      // Dark photographic plate matching Hình 22.2 SGK
      ctx.fillStyle = "#07090E";
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 4;
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);

      ctx.save();
      ctx.beginPath();
      ctx.rect(-pw / 2 + 4, -ph / 2 + 4, pw - 8, ph - 8);
      ctx.clip();

      // Fan of straight non-colliding alpha mist tracks rising from bottom (just like Blackett's photo!)
      const fanAngles = [-0.14, -0.09, -0.04, -0.015, 0.015, 0.045, 0.08, 0.125];
      for (const ang of fanAngles) {
        const bx = ang * 420;
        const by = ph / 2 - 12;
        const len = 690 * trackGrow;
        const tx = bx + Math.sin(ang) * len;
        const ty = by - Math.cos(ang) * len;

        ctx.strokeStyle = "rgba(241, 245, 249, 0.78)";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      // THE FAMOUS Y-SHAPED FORKED TRACK ON THE LEFT SIDE OF THE FAN (matching Hình 22.2!)
      const yBaseX = -112;
      const yBaseY = ph / 2 - 12;
      const vertexX = -152;
      const vertexY = 54;

      const stemFrac = Math.min(1, trackGrow / 0.52);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(yBaseX, yBaseY);
      ctx.lineTo(
        interpolate(stemFrac, [0, 1], [yBaseX, vertexX]),
        interpolate(stemFrac, [0, 1], [yBaseY, vertexY])
      );
      ctx.stroke();

      if (trackGrow > 0.52) {
        const branchFrac = (trackGrow - 0.52) / 0.48;
        // Branch 1: Shorter, thicker recoil track of ¹⁷₈O angled upper-left
        const oEndX = vertexX - 58 * branchFrac;
        const oEndY = vertexY - 112 * branchFrac;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5.4;
        ctx.beginPath();
        ctx.moveTo(vertexX, vertexY);
        ctx.lineTo(oEndX, oEndY);
        ctx.stroke();

        // Branch 2: Longer, thinner fast track of ¹₁H angled upper-right
        const hEndX = vertexX + 94 * branchFrac;
        const hEndY = vertexY - 315 * branchFrac;
        ctx.strokeStyle = "rgba(248, 250, 252, 0.92)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(vertexX, vertexY);
        ctx.lineTo(hEndX, hEndY);
        ctx.stroke();
      }

      // Red dashed highlight ellipse around the Y-fork (exact visual cue from Hình 22.2 SGK!)
      const ringAlpha = interpolate(f, [58, 82], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (ringAlpha > 0.02) {
        ctx.strokeStyle = `rgba(248, 113, 113, ${ringAlpha.toFixed(3)})`;
        ctx.setLineDash([9, 6]);
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(vertexX - 8, vertexY - 36, 62, 115, -0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
      ctx.restore();

      // Label card below
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "rgba(248, 113, 113, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(plateCx - 295, 868, 590, 56, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FECACA";
      ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Hình 22.2 SGK — Vết sương rẽ nhánh chữ Y (Blackett, 1925)", plateCx, 903);
      ctx.restore();
    } else if (mode === "c10-reaction-decoded") {
      // Scene 10: Distinguish Experimental Observation (Left) vs. Scientific Nuclear Model (Right)
      ctx.save();
      // Left Panel: Experimental Y-Track Evidence
      drawScientificCard(ctx, 635, 105, 485, 540, {
        borderColor: "rgba(125, 211, 252, 0.75)",
        title: "1. BẰNG CHỨNG QUAN SÁT (VẾT SƯƠNG)",
        titleColor: "#7DD3FC",
      });

      const vx = 865;
      const vy = 445;
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(vx + 36, 605);
      ctx.lineTo(vx, vy);
      ctx.stroke();
      // Short thick branch (O-17)
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx - 74, vy - 135);
      ctx.stroke();
      // Long thin branch (H-1)
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + 112, vy - 245);
      ctx.stroke();

      ctx.fillStyle = "#FDE047";
      ctx.font = "700 20px Georgia, serif";
      ctx.fillText("Vết hạt α tới", vx + 46, 565);
      ctx.fillStyle = "#6EE7B7";
      ctx.fillText("Nhánh ngắn, đậm", vx - 195, vy - 115);
      ctx.fillStyle = "#93C5FD";
      ctx.fillText("Nhánh mảnh, dài", vx + 88, vy - 215);

      // Right Panel: Scientific Nuclear Reaction Model (SGK Hình 22.2 right diagram!)
      drawScientificCard(ctx, 1148, 105, 702, 540, {
        borderColor: "rgba(251, 191, 36, 0.82)",
        title: "2. MÔ HÌNH SUY LUẬN KHOA HỌC",
        titleColor: "#FDE68A",
      });

      const mVx = 1485;
      const mVy = 435;
      const prog = interpolate(u, [0.05, 0.62], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

      // Dashed trajectory lines matching SGK Hình 22.2 schematic
      ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mVx + 45, 595);
      ctx.lineTo(mVx, mVy);
      ctx.lineTo(mVx - 115, mVy - 145);
      ctx.moveTo(mVx, mVy);
      ctx.lineTo(mVx + 135, mVy - 235);
      ctx.stroke();
      ctx.setLineDash([]);

      if (prog < 0.48) {
        const t1 = prog / 0.48;
        drawNucleonClusterCounted(ctx, mVx, mVy, 7, 7, 11, f * 0.05);
        paintExactAlpha4Nucleons(
          ctx,
          interpolate(t1, [0, 1], [mVx + 45, mVx]),
          interpolate(t1, [0, 1], [595, mVy]),
          11,
          f * 0.14,
          0.55
        );
      } else {
        const t2 = (prog - 0.48) / 0.52;
        const ox = interpolate(t2, [0, 1], [mVx, mVx - 115]);
        const oy = interpolate(t2, [0, 1], [mVy, mVy - 145]);
        const hx = interpolate(t2, [0, 1], [mVx, mVx + 135]);
        const hy = interpolate(t2, [0, 1], [mVy, mVy - 235]);
        drawNucleonClusterCounted(ctx, ox, oy, 8, 9, 11.5, f * 0.05, true);
        drawSingleNucleon(ctx, hx, hy, 12.5, true, true);
      }

      ctx.font = "700 24px Georgia, serif";
      ctx.fillStyle = "#FDE047";
      ctx.fillText("⁴₂He (2p+2n)", mVx + 62, 585);
      ctx.fillStyle = "#93C5FD";
      ctx.fillText("¹⁴₇N (7p+7n)", mVx + 22, mVy + 8);
      ctx.fillStyle = "#6EE7B7";
      ctx.fillText("¹⁷₈O (8p+9n)", mVx - 275, mVy - 145);
      ctx.fillStyle = "#FCA5A5";
      ctx.fillText("¹₁H (1p)", mVx + 148, mVy - 228);

      ctx.restore();
    }
  }, [mode, f, dur]);

  const showDecodedEquationBar = mode === "c10-reaction-decoded" && f >= 34;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {showDecodedEquationBar && (
        <div
          style={{
            position: "absolute",
            left: 635,
            width: 1215,
            top: 672,
            padding: "18px 34px",
            borderRadius: 16,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            border: "2.5px solid rgba(251, 191, 36, 0.88)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            boxShadow: "0 10px 30px rgba(0,0,0,0.65)",
          }}
        >
          <NuclearSymbol A={4} Z={2} el="He" size={48} color="#FDE047" />
          <span style={{fontSize: 42, fontWeight: 700, color: "#F8FAFC"}}>+</span>
          <NuclearSymbol A={14} Z={7} el="N" size={48} color="#93C5FD" />
          <span style={{fontSize: 46, fontWeight: 700, color: "#FBBF24"}}>⟶</span>
          <NuclearSymbol A={17} Z={8} el="O" size={48} color="#6EE7B7" />
          <span style={{fontSize: 42, fontWeight: 700, color: "#F8FAFC"}}>+</span>
          <NuclearSymbol A={1} Z={1} el="H" size={48} color="#FCA5A5" />
        </div>
      )}
    </div>
  );
};
