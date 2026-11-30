import React, {useEffect, useRef} from "react";
import {Easing, interpolate} from "remotion";
import {STUDIO_FONTS} from "../../studio";

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Draws an exact 4-nucleon (2 red Protons + 2 slate Neutrons) Alpha cluster on any 2D canvas.
 */
export function paintExactAlpha4Nucleons(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rNuc: number,
  spin: number,
  glow = 0.45
): void {
  if (glow > 0.01) {
    const aura = ctx.createRadialGradient(cx, cy, rNuc * 0.25, cx, cy, rNuc * 3.0);
    aura.addColorStop(0, `rgba(253, 224, 71, ${(glow * 0.72).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(245, 158, 11, ${(glow * 0.28).toFixed(3)})`);
    aura.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, rNuc * 3.0, 0, Math.PI * 2);
    ctx.fill();
  }

  const spread = rNuc * 0.75;
  const pts: Array<{kind: "p" | "n"; x: number; y: number; z: number}> = [
    {kind: "p", x: cx + Math.cos(spin) * spread, y: cy + Math.sin(spin) * spread * 0.7, z: Math.sin(spin)},
    {
      kind: "n",
      x: cx + Math.cos(spin + Math.PI * 0.5) * spread,
      y: cy + Math.sin(spin + Math.PI * 0.5) * spread * 0.7,
      z: Math.cos(spin),
    },
    {
      kind: "p",
      x: cx + Math.cos(spin + Math.PI) * spread,
      y: cy + Math.sin(spin + Math.PI) * spread * 0.7,
      z: -Math.sin(spin),
    },
    {
      kind: "n",
      x: cx + Math.cos(spin + Math.PI * 1.5) * spread,
      y: cy + Math.sin(spin + Math.PI * 1.5) * spread * 0.7,
      z: -Math.cos(spin),
    },
  ];
  pts.sort((a, b) => a.z - b.z);

  for (const p of pts) {
    const g = ctx.createRadialGradient(p.x - rNuc * 0.3, p.y - rNuc * 0.3, 1, p.x, p.y, rNuc);
    if (p.kind === "p") {
      g.addColorStop(0, "#FECACA");
      g.addColorStop(0.5, "#DC2626");
      g.addColorStop(1, "#7F1D1D");
    } else {
      g.addColorStop(0, "#E2E8F0");
      g.addColorStop(0.52, "#475569");
      g.addColorStop(1, "#0F172A");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rNuc, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.lineWidth = Math.max(1.2, rNuc * 0.14);
    ctx.stroke();

    if (p.kind === "p" && rNuc >= 8) {
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `700 ${Math.round(rNuc * 0.9)}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", p.x, p.y + 0.5);
    }
  }
}

// ============================================================================
// 1. SCENES 05, 07, 08: RUTHERFORD APPARATUS V3 & SGK HÌNH 21.2a EXPLORER
// ============================================================================
export interface RutherfordApparatusDiagramProps {
  readonly mode: "c05-overview" | "c07-foil-vacuum" | "c08-screen-microscope";
  readonly localFrame: number;
  readonly durationFrames: number;
}

export const RutherfordApparatusDiagram: React.FC<RutherfordApparatusDiagramProps> = ({
  mode,
  localFrame: f,
  durationFrames: dur,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    if (mode === "c05-overview") {
      // Painterly technical callout card synchronized with SGK Hình 21.2a & Rutherford V3
      const cardAlpha = interpolate(f, [24, 42], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (cardAlpha <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = cardAlpha;

      // Sequential part highlights matching Narrator timing: G -> R -> D -> S -> M
      const parts = [
        {code: "R", name: "Nguồn phát hạt α", x: 790, y: 445, revealF: 95},
        {code: "D", name: "Lá vàng mỏng", x: 888, y: 430, revealF: 135},
        {code: "G", name: "Hộp chân không", x: 895, y: 315, revealF: 62},
        {code: "S", name: "Màn huỳnh quang ZnS", x: 960, y: 456, revealF: 185},
        {code: "M", name: "Kính hiển vi xoay", x: 1082, y: 428, revealF: 225},
      ];

      for (const p of parts) {
        const pAlpha = interpolate(f, [p.revealF, p.revealF + 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (pAlpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = cardAlpha * pAlpha;

        // Pulsing warm golden target ring on the painted Rutherford chamber
        const pulse = 1 + Math.sin((f - p.revealF) * 0.22) * 0.12;
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#FEF9C3";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Legend panel on upper-right chalkboard area (warm gouache parchment-on-slate)
      const panelX = 1365;
      const panelY = 128;
      ctx.fillStyle = "rgba(18, 28, 36, 0.86)";
      ctx.strokeStyle = "rgba(217, 164, 65, 0.78)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(panelX, panelY, 485, 365, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.fillText("THIẾT BỊ TÁN XẠ RUTHERFORD (H.21.2a)", panelX + 24, panelY + 42);

      parts.forEach((p, idx) => {
        const pAlpha = interpolate(f, [p.revealF, p.revealF + 14], [0.22, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const ry = panelY + 92 + idx * 54;
        ctx.save();
        ctx.globalAlpha = cardAlpha * pAlpha;
        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.arc(panelX + 42, ry - 7, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFBEB";
        ctx.font = `800 18px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.code, panelX + 42, ry - 1);
        ctx.textAlign = "left";
        ctx.fillStyle = "#F8FAFC";
        ctx.font = `600 21px ${STUDIO_FONTS.sans}`;
        ctx.fillText(p.name, panelX + 74, ry);
        ctx.restore();
      });

      ctx.restore();
    } else if (mode === "c07-foil-vacuum") {
      // Cutaway schematic of Vacuum Chamber G + Gold Foil D magnified to d ≈ 4 × 10⁻⁷ m
      const cx = 1230;
      const cy = 485;

      // Vacuum extraction particles streaming out of port on left (first half of scene)
      const vacProgress = interpolate(f, [0, dur * 0.65], [0, 1], {extrapolateRight: "clamp"});
      const rng = mulberry32(2107);
      ctx.save();
      for (let i = 0; i < 28; i++) {
        const baseA = rng() * Math.PI * 2;
        const baseR = 30 + rng() * 185;
        const px = cx + Math.cos(baseA) * baseR * (1 - vacProgress * 0.65) - vacProgress * 145;
        const py = cy + Math.sin(baseA) * baseR * 0.65;
        const airAlpha = Math.max(0.03, (1 - vacProgress * 0.92) * 0.55);
        ctx.fillStyle = `rgba(186, 230, 253, ${airAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cutaway Chamber G outer brass & glass cylinder
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = "#D9A441";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(cx - 260, cy - 210, 520, 420, 28);
      ctx.fill();
      ctx.stroke();

      // Label G (Chân không)
      ctx.fillStyle = "#93C5FD";
      ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Hộp chân không G (áp suất cực thấp)", cx - 225, cy - 165);

      // Gold Foil D at center
      ctx.fillStyle = "#FBBF24";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2.5;
      ctx.fillRect(cx - 8, cy - 115, 16, 230);
      ctx.strokeRect(cx - 8, cy - 115, 16, 230);

      // Magnifier callout lens zooming into Gold Foil D atomic layers (d ≈ 4 × 10⁻⁷ m)
      const zoomReveal = interpolate(f, [24, 54], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      if (zoomReveal > 0.02) {
        const zx = cx + 195;
        const zy = cy - 45;
        const zr = 128 * zoomReveal;

        ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + 8, cy - 35);
        ctx.lineTo(zx - zr * 0.7, zy - zr * 0.5);
        ctx.moveTo(cx + 8, cy + 35);
        ctx.lineTo(zx - zr * 0.7, zy + zr * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.save();
        ctx.beginPath();
        ctx.arc(zx, zy, zr, 0, Math.PI * 2);
        ctx.fillStyle = "#0F172A";
        ctx.fill();
        ctx.clip();

        // Thin stacked columns of Gold atoms inside the magnified foil slice
        for (let col = -2; col <= 2; col++) {
          for (let row = -5; row <= 5; row++) {
            const ax = zx + col * 22;
            const ay = zy + row * 22 + (col % 2) * 11;
            ctx.strokeStyle = "rgba(251, 191, 36, 0.42)";
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(ax, ay, 9.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#F59E0B";
            ctx.beginPath();
            ctx.arc(ax, ay, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        ctx.strokeStyle = "#FBBF24";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(zx, zy, zr, 0, Math.PI * 2);
        ctx.stroke();

        // Dimension caliper arrow & exact SGK value: d ≈ 4 × 10⁻⁷ m
        ctx.fillStyle = "#FEF3C7";
        ctx.font = `700 25px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText("Lá vàng D: d ≈ 4 × 10⁻⁷ m", zx - 20, zy + zr + 42);
      }
      ctx.restore();
    } else {
      // Scene 08: Coupled ZnS Screen S + Rotating Microscope M around Gold Foil D
      const cx = 1245;
      const cy = 485;
      const ringR = 205;

      // Smooth demonstration sweep of Microscope M + Screen S around D
      const sweepAngleDeg =
        f < 120
          ? 0
          : interpolate(f, [120, dur - 24], [0, 68], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.sin),
            });
      const angRad = (sweepAngleDeg * Math.PI) / 180;

      ctx.save();
      // Vacuum ring & angular scale
      ctx.fillStyle = "rgba(12, 20, 32, 0.84)";
      ctx.strokeStyle = "#B88933";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR + 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.setLineDash([4, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Source R on left (-ringR + 35) shooting toward Gold Foil D at center
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 2;
      ctx.fillRect(cx - ringR + 12, cy - 24, 58, 48);
      ctx.strokeRect(cx - ringR + 12, cy - 24, 58, 48);
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 20px Georgia, serif`;
      ctx.fillText("R", cx - ringR + 34, cy - 32);

      // Gold Foil D at center
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.2);
      ctx.fillStyle = "#FBBF24";
      ctx.fillRect(-4, -46, 8, 92);
      ctx.restore();
      ctx.fillStyle = "#FDE68A";
      ctx.fillText("D", cx - 8, cy - 56);

      // Alpha particle flying from D to Screen S & sparking an emerald ZnS flash!
      const detX = cx + Math.cos(angRad) * ringR;
      const detY = cy + Math.sin(angRad) * ringR;
      const pulseCycle = (f % 48) / 48;
      const partX = cx + (detX - cx) * Math.min(1, pulseCycle * 1.45);
      const partY = cy + (detY - cy) * Math.min(1, pulseCycle * 1.45);

      ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - ringR + 70, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(partX, partY);
      ctx.stroke();

      if (pulseCycle < 0.7) {
        paintExactAlpha4Nucleons(ctx, partX, partY, 8.5, f * 0.2, 0.4);
      } else {
        // Emerald ZnS Scintillation flash right on Screen S!
        const flashA = 1 - (pulseCycle - 0.7) / 0.3;
        const fl = ctx.createRadialGradient(detX, detY, 2, detX, detY, 44);
        fl.addColorStop(0, `rgba(209, 250, 229, ${flashA.toFixed(3)})`);
        fl.addColorStop(0.4, `rgba(16, 185, 129, ${(flashA * 0.8).toFixed(3)})`);
        fl.addColorStop(1, "rgba(6, 78, 59, 0)");
        ctx.fillStyle = fl;
        ctx.beginPath();
        ctx.arc(detX, detY, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // Coupled ZnS Screen S + Brass Microscope M at angle angRad (strictly matching Hình 21.2b!)
      ctx.save();
      ctx.translate(detX, detY);
      ctx.rotate(angRad);
      // ZnS Screen S plate
      ctx.fillStyle = "#34D399";
      ctx.fillRect(-5, -28, 8, 56);
      // Brass Microscope M barrel
      ctx.fillStyle = "#B99246";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 2;
      ctx.fillRect(10, -16, 74, 32);
      ctx.strokeRect(10, -16, 74, 32);
      ctx.fillStyle = "#785A22";
      ctx.fillRect(84, -22, 16, 44);
      ctx.restore();

      ctx.fillStyle = "#6EE7B7";
      ctx.font = `700 21px ${STUDIO_FONTS.sans}`;
      ctx.fillText("Màn huỳnh quang S + Kính hiển vi M (xoay quanh D)", cx - 225, cy + ringR + 72);
      ctx.restore();
    }
  }, [mode, f, dur]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    />
  );
};

// ============================================================================
// 2. CHAPTER 4 (SCENES 09, 10, 11, 12): PREDICTION & CROSS-SECTION HÌNH 21.2b
// ============================================================================
export interface ExperimentObservationCanvasProps {
  readonly mode: "c09-predict" | "c10-pos1" | "c11-angles" | "c12-pos2-shock";
  readonly localFrame: number;
  readonly durationFrames: number;
}

export const ExperimentObservationCanvas: React.FC<ExperimentObservationCanvasProps> = ({
  mode,
  localFrame: f,
  durationFrames: dur,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    if (mode === "c09-predict") {
      // Linh's open science notebook card showing the 3 visual prediction paths
      const cardX = 835;
      const cardY = 148;
      const cardW = 940;
      const cardH = 620;

      ctx.save();
      ctx.fillStyle = "rgba(251, 245, 232, 0.95)";
      ctx.strokeStyle = "#8B5E34";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3E2723";
      ctx.font = `700 28px ${STUDIO_FONTS.sans}`;
      ctx.fillText("DỰ ĐOÁN TRƯỚC THỰC NGHIỆM: HẠT α SẼ BAY THẾ NÀO?", cardX + 42, cardY + 58);

      const cases = [
        {
          title: "Khả năng 1: Đi gần như thẳng xuyên qua lá vàng",
          color: "#0284C7",
          reveal: 18,
          endYOffset: 0,
          back: false,
        },
        {
          title: "Khả năng 2: Bị lệch hướng nhẹ",
          color: "#D97706",
          reveal: 54,
          endYOffset: -42,
          back: false,
        },
        {
          title: "Khả năng 3: Bị lệch góc lớn hoặc bật ngược (?)",
          color: "#DC2626",
          reveal: 92,
          endYOffset: -64,
          back: true,
        },
      ];

      cases.forEach((c, idx) => {
        const prog = interpolate(f, [c.reveal, c.reveal + 28], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        if (prog <= 0.01) return;
        const ry = cardY + 155 + idx * 165;
        ctx.save();
        ctx.globalAlpha = prog;

        ctx.fillStyle = "#1E293B";
        ctx.font = `600 23px ${STUDIO_FONTS.sans}`;
        ctx.fillText(c.title, cardX + 48, ry - 26);

        // Mini gold foil bar at x = cardX + 490
        const foilX = cardX + 490;
        ctx.fillStyle = "#F59E0B";
        ctx.fillRect(foilX - 4, ry - 18, 8, 68);

        // Animated trajectory line
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cardX + 95, ry + 16);
        if (!c.back) {
          ctx.quadraticCurveTo(foilX, ry + 16, cardX + 835, ry + 16 + c.endYOffset);
        } else {
          ctx.quadraticCurveTo(foilX - 18, ry + 16, cardX + 215, ry + 16 + c.endYOffset);
        }
        ctx.stroke();

        const tipX = !c.back ? cardX + 835 : cardX + 215;
        const tipY = ry + 16 + c.endYOffset;
        paintExactAlpha4Nucleons(ctx, tipX, tipY, 9, f * 0.14 + idx, 0.2);
        ctx.restore();
      });
      ctx.restore();
      return;
    }

    // Modes C10, C11, C12: Exact SGK Hình 21.2b Cross-Section + Eyepiece Scintillation Scope!
    const diagX = 980;
    const diagY = 470;
    const R_CHAMBER = 225;

    // In SGK Hình 21.2b: Source R is on the RIGHT shooting LEFT through D to Position (1) on the LEFT!
    // Let's match SGK Hình 21.2b orientation faithfully so students comparing with page 91 recognize (1) and (2) instantly!
    const detAngleRad =
      mode === "c10-pos1"
        ? Math.PI // Position (1): 180 deg = directly opposite source R on the left!
        : mode === "c11-angles"
          ? interpolate(f, [25, dur - 45], [Math.PI, Math.PI * 1.42], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.quad),
            })
          : Math.PI * 0.22; // Position (2): back-scattered toward right-bottom just like Hình 21.2b!

    ctx.save();
    // 1. Cross-section circular Vacuum Chamber G (SGK Hình 21.2b)
    ctx.fillStyle = "rgba(10, 18, 30, 0.88)";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(diagX, diagY, R_CHAMBER, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.beginPath();
    ctx.roundRect(diagX - 155, diagY - R_CHAMBER - 48, 310, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = `600 19px ${STUDIO_FONTS.sans}`;
    ctx.textAlign = "center";
    ctx.fillText("Chân không (Hình 21.2b SGK)", diagX, diagY - R_CHAMBER - 25);

    // 2. Source R on right inside chamber shooting left toward Gold Foil D at center
    const srcX = diagX + R_CHAMBER - 68;
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2.5;
    ctx.fillRect(srcX, diagY - 26, 56, 52);
    ctx.strokeRect(srcX, diagY - 26, 56, 52);
    ctx.fillStyle = "#10B981";
    ctx.fillRect(srcX + 14, diagY - 8, 22, 16);
    ctx.fillStyle = "#FDE68A";
    ctx.font = `700 21px Georgia, serif`;
    ctx.fillText("R", srcX + 26, diagY - 36);

    // Gold Foil D at center
    ctx.save();
    ctx.translate(diagX, diagY);
    ctx.rotate(0.28);
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(-4, -58, 8, 116);
    ctx.restore();
    ctx.fillStyle = "#FDE68A";
    ctx.fillText("D", diagX - 18, diagY - 68);

    // Incident alpha beam + scattered rays matching Hình 21.2b
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 2.6;
    for (const dy of [-9, -3, 3, 9]) {
      ctx.beginPath();
      ctx.moveTo(srcX, diagY + dy);
      ctx.lineTo(diagX - R_CHAMBER + 16, diagY + dy);
      ctx.stroke();
    }
    // Scattered rays at angles
    const scatterAngles = [Math.PI * 0.88, Math.PI * 1.15, Math.PI * 1.35, Math.PI * 0.22];
    for (const sa of scatterAngles) {
      ctx.strokeStyle = sa === Math.PI * 0.22 ? "rgba(251, 113, 133, 0.85)" : "rgba(248, 113, 113, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(diagX, diagY);
      ctx.lineTo(diagX + Math.cos(sa) * (R_CHAMBER - 16), diagY + Math.sin(sa) * (R_CHAMBER - 16));
      ctx.stroke();
    }

    // Position labels (1) and (2)
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.arc(diagX - R_CHAMBER - 28, diagY - 1, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FEF08A";
    ctx.font = `700 21px ${STUDIO_FONTS.sans}`;
    ctx.fillText("(1)", diagX - R_CHAMBER - 28, diagY + 6);
    if (mode === "c12-pos2-shock") {
      ctx.fillStyle = "#6EE7B7";
      ctx.fillText("(2)", diagX + Math.cos(Math.PI * 0.22) * (R_CHAMBER + 34), diagY + Math.sin(Math.PI * 0.22) * (R_CHAMBER + 34));
    }

    // Coupled Screen S + Microscope M positioned at detAngleRad
    const sx = diagX + Math.cos(detAngleRad) * (R_CHAMBER - 14);
    const sy = diagY + Math.sin(detAngleRad) * (R_CHAMBER - 14);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(detAngleRad);
    ctx.fillStyle = "#34D399";
    ctx.fillRect(-4, -26, 7, 52);
    ctx.fillStyle = "#B99246";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2;
    ctx.fillRect(10, -15, 68, 30);
    ctx.strokeRect(10, -15, 68, 30);
    ctx.restore();

    // 3. RIGHT SIDE: Circular Eyepiece POV Scope + Qualitative Graph / Ratio Callout!
    const scopeX = 1565;
    const scopeY = 345;
    const scopeR = 165;

    ctx.fillStyle = "#040D0A";
    ctx.strokeStyle = "#B99246";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(scopeX, scopeY, scopeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.beginPath();
    ctx.roundRect(scopeX - 135, scopeY - scopeR - 50, 270, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = `700 19px ${STUDIO_FONTS.sans}`;
    ctx.fillText("Thị kính quan sát màn S", scopeX, scopeY - scopeR - 27);

    // Deterministic ZnS flashes inside eyepiece POV:
    const rng = mulberry32(mode === "c10-pos1" ? 1010 : 1111);
    if (mode === "c10-pos1") {
      // Dense, rapid emerald flashes at Position (1)!
      for (let i = 0; i < 22; i++) {
        const phase = (f + i * 7) % 18;
        if (phase < 9) {
          const a = rng() * Math.PI * 2;
          const r = Math.sqrt(rng()) * (scopeR - 28);
          const fx = scopeX + Math.cos(a + Math.floor((f + i * 7) / 18)) * r * 0.72;
          const fy = scopeY + Math.sin(a + Math.floor((f + i * 7) / 18)) * r * 0.72;
          const alpha = 1 - phase / 9;
          const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
          g.addColorStop(0, `rgba(209, 250, 229, ${alpha.toFixed(3)})`);
          g.addColorStop(0.45, `rgba(16, 185, 129, ${(alpha * 0.75).toFixed(3)})`);
          g.addColorStop(1, "rgba(6, 78, 59, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(fx, fy, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (mode === "c11-angles") {
      // Sparse flashes decreasing rapidly as angle increases + Qualitative Chart below!
      const angleProg = clamp01((f - 25) / Math.max(1, dur - 70));
      const activeSpots = Math.max(1, Math.round(12 * Math.pow(1 - angleProg, 2.2)));
      for (let i = 0; i < activeSpots; i++) {
        const phase = (f + i * 13) % 26;
        if (phase < 8) {
          const a = i * 2.1 + Math.floor(f / 26);
          const r = 25 + ((i * 37) % (scopeR - 45));
          const fx = scopeX + Math.cos(a) * r;
          const fy = scopeY + Math.sin(a) * r;
          const alpha = 1 - phase / 8;
          ctx.fillStyle = `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Qualitative trend chart (ZERO fabricated numbers — strictly qualitative!)
      const gx = 1365;
      const gy = 605;
      const gw = 410;
      const gh = 225;
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(gx, gy, gw, gh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gx + 48, gy + 28);
      ctx.lineTo(gx + 48, gy + gh - 38);
      ctx.lineTo(gx + gw - 26, gy + gh - 38);
      ctx.stroke();

      // Steeply falling qualitative curve
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 4;
      ctx.beginPath();
      const maxPlotX = gx + 48 + (gw - 84) * Math.min(1, f / (dur * 0.75));
      for (let px = gx + 48; px <= maxPlotX; px += 4) {
        const u = (px - (gx + 48)) / (gw - 84);
        const py = gy + gh - 42 - Math.exp(-u * 5.2) * (gh - 78);
        if (px === gx + 48) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 17px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "left";
      ctx.fillText("Tần suất đốm sáng (định tính)", gx + 58, gy + 32);
      ctx.fillText("Góc lệch tăng dần →", gx + gw - 195, gy + gh - 12);
    } else if (mode === "c12-pos2-shock") {
      // Scene 12: Complete quiet in scope until sudden emerald flash @ localFrame = 41 (1.71s)!
      const flashFrame = 41;
      if (f >= flashFrame) {
        const dt = f - flashFrame;
        const glow = Math.min(1, Math.exp(-dt * 0.11) + Math.exp(-dt * 0.025) * 0.35);
        const fl = ctx.createRadialGradient(scopeX + 12, scopeY - 8, 2, scopeX + 12, scopeY - 8, 125);
        fl.addColorStop(0, `rgba(236, 253, 245, ${glow.toFixed(3)})`);
        fl.addColorStop(0.3, `rgba(52, 211, 153, ${(glow * 0.82).toFixed(3)})`);
        fl.addColorStop(1, "rgba(6, 78, 59, 0)");
        ctx.fillStyle = fl;
        ctx.beginPath();
        ctx.arc(scopeX + 12, scopeY - 8, 125, 0, Math.PI * 2);
        ctx.fill();
      }

      // Display textbook frequency ratio f₂ / f₁ ≈ 10⁻⁴ when Narrator speaks
      const ratioAlpha = interpolate(f, [155, 178], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (ratioAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = ratioAlpha;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#34D399";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(1360, 615, 420, 138, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#6EE7B7";
        ctx.font = `700 38px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText("f₂ / f₁ ≈ 10⁻⁴", 1570, 678);
        ctx.fillStyle = "#CBD5E1";
        ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
        ctx.fillText("(Tần suất tại vị trí (2) nhỏ hơn vị trí (1) cỡ 10⁴ lần)", 1570, 722);
        ctx.restore();
      }
    }

    ctx.restore();
  }, [mode, f, dur]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    />
  );
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

// ============================================================================
// 3. CHAPTER 5 (SCENES 13–18): SUBATOMIC LATTICE, 3 COULOMB TRAJECTORIES,
//    DEDUCTION, NUCLEUS REVEAL & ATOMIC MODEL EVOLUTION (THOMSON->MODERN)
// ============================================================================
export interface SubatomicDiscoveryCanvasProps {
  readonly mode:
    | "c13-lattice-void"
    | "c14-three-trajectories"
    | "c15-deduction"
    | "c16-nucleus-reveal"
    | "c17-rutherford-planetary"
    | "c18-modern-cloud";
  readonly localFrame: number;
  readonly durationFrames: number;
}

export const SubatomicDiscoveryCanvas: React.FC<SubatomicDiscoveryCanvasProps> = ({
  mode,
  localFrame: f,
  durationFrames: dur,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    if (mode === "c13-lattice-void") {
      // SGK Hình 21.3: Multi-layer Gold Atoms with vast empty space & straight-passing 4-nucleon α rays
      const atoms = [
        {x: 680, y: 230}, {x: 680, y: 540}, {x: 680, y: 850},
        {x: 980, y: 385}, {x: 980, y: 695},
        {x: 1280, y: 230}, {x: 1280, y: 540}, {x: 1280, y: 850},
      ];
      ctx.save();
      for (const a of atoms) {
        ctx.strokeStyle = "rgba(251, 191, 36, 0.24)";
        ctx.setLineDash([7, 7]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 138, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tiny bright gold nucleus at center of vast empty space
        const g = ctx.createRadialGradient(a.x, a.y, 1, a.x, a.y, 18);
        g.addColorStop(0, "#FEF9C3");
        g.addColorStop(0.45, "#F59E0B");
        g.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // 11 straight alpha rays gliding effortlessly through empty atomic space
      const rayYs = [135, 195, 295, 345, 455, 505, 610, 660, 765, 815, 925];
      rayYs.forEach((ry, idx) => {
        const px = ((f * 18 + idx * 175) % 2100) - 100;
        const grad = ctx.createLinearGradient(px - 180, ry, px, ry);
        grad.addColorStop(0, "rgba(253, 224, 71, 0)");
        grad.addColorStop(1, "rgba(254, 240, 138, 0.65)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(px - 180, ry);
        ctx.lineTo(px, ry);
        ctx.stroke();
        paintExactAlpha4Nucleons(ctx, px, ry, 8.5, f * 0.15 + idx, 0.3);
      });
      ctx.restore();
    } else if (mode === "c14-three-trajectories") {
      // SGK Hình 21.4: Three simultaneous Coulomb trajectories around Gold Nucleus (+79e) — ZERO mechanical contact!
      const gx = 1220;
      const gy = 520;

      // Electrostatic equipotential rings
      ctx.save();
      for (let r = 1; r <= 4; r++) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${(0.28 - r * 0.05).toFixed(3)})`;
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(gx, gy, 54 + r * 52, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Gold nucleus (+79e)
      const halo = ctx.createRadialGradient(gx, gy, 8, gx, gy, 115);
      halo.addColorStop(0, "#FEF3C7");
      halo.addColorStop(0.35, "rgba(245, 158, 11, 0.65)");
      halo.addColorStop(1, "rgba(180, 83, 9, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(gx, gy, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gx, gy, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `700 20px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillText("+79e", gx, gy + 7);
      ctx.fillText("Hạt nhân vàng", gx, gy + 66);

      // Helper for 3 trajectories parameterized by u in [0, 1]
      const u1 = clamp01((f - 8) / 110);
      const u2 = clamp01((f - 48) / 125);
      const u3 = clamp01((f - 105) / 145);

      const sampleCase1 = (u: number) => ({x: 180 + u * 1620, y: 825});
      const sampleCase2 = (u: number) => {
        const x = 180 + u * 1580;
        const bend = u > 0.45 ? Math.pow((u - 0.45) / 0.55, 1.7) * 195 : 0;
        return {x, y: 655 + bend * 0.85};
      };
      // Case 3: Exact repulsive Coulomb hyperbola turning back at r_min = 148px >> 36px + 18px (ZERO CONTACT!)
      const sampleCase3 = (u: number) => {
        const psiMax = (16 * Math.PI) / 180;
        const ecc = 1 / Math.cos(psiMax);
        const rMin = 148;
        const p = rMin * (ecc - 1);
        const s = (u - 0.52) * 5.2;
        const psi = (Math.atan(s) / (Math.PI / 2)) * (psiMax * 0.96);
        const r = Math.min(1080, p / Math.max(0.002, ecc * Math.cos(psi) - 1));
        const ang = (196 * Math.PI) / 180 + psi;
        return {x: gx + Math.cos(ang) * r, y: gy + Math.sin(ang) * r};
      };

      const drawTrace = (
        uMax: number,
        fn: (u: number) => {x: number; y: number},
        color: string,
        label: string,
        lx: number,
        ly: number
      ) => {
        if (uMax <= 0.01) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        for (let s = 0; s <= uMax; s += 0.015) {
          const pt = fn(s);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        const head = fn(uMax);
        paintExactAlpha4Nucleons(ctx, head.x, head.y, 13, f * 0.16, 0.5);
        ctx.fillStyle = color;
        ctx.font = `600 20px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText(label, lx, ly);
      };

      drawTrace(u1, sampleCase1, "#7DD3FC", "1. Xa hạt nhân → đi gần như thẳng", 210, 795);
      drawTrace(u2, sampleCase2, "#FCD34D", "2. Gần hạt nhân → bị lệch hướng", 210, 628);
      drawTrace(
        u3,
        sampleCase3,
        "#FDA4AF",
        "3. Rất gần tâm → lực đẩy Coulomb bật ngược (không chạm!)",
        210,
        465
      );
      ctx.restore();
    } else if (mode === "c15-deduction") {
      // Deductive synthesis board linking 3 experimental observations -> 3 conclusions
      const cardX = 770;
      const cardY = 128;
      ctx.save();
      ctx.fillStyle = "rgba(251, 245, 232, 0.96)";
      ctx.strokeStyle = "#8B5E34";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, 1040, 680, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3E2723";
      ctx.font = `700 28px ${STUDIO_FONTS.sans}`;
      ctx.fillText("SUY LUẬN KHOA HỌC TỪ BẰNG CHỨNG THỰC NGHIỆM", cardX + 44, cardY + 58);

      const rows = [
        {
          obs: "Phần lớn hạt α đi thẳng",
          concl: "Nguyên tử phần lớn là không gian rỗng",
          color: "#0284C7",
          rev: 12,
        },
        {
          obs: "Một số hạt α bị lệch hướng",
          concl: "Có vùng mang điện tích dương đẩy hạt α",
          color: "#D97706",
          rev: 95,
        },
        {
          obs: "Rất ít hạt α bật ngược (≈ 10⁻⁴)",
          concl: "Vùng dương cực nhỏ nhưng gây lực đẩy cực mạnh!",
          color: "#DC2626",
          rev: 195,
        },
      ];

      rows.forEach((r, idx) => {
        const p = interpolate(f, [r.rev, r.rev + 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (p <= 0.01) return;
        const ry = cardY + 145 + idx * 175;
        ctx.save();
        ctx.globalAlpha = p;

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cardX + 42, ry, 956, 128, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#334155";
        ctx.font = `600 22px ${STUDIO_FONTS.sans}`;
        ctx.fillText(`Bằng chứng: ${r.obs}`, cardX + 70, ry + 48);

        ctx.fillStyle = r.color;
        ctx.font = `700 25px ${STUDIO_FONTS.sans}`;
        ctx.fillText(`⇒ Kết luận: ${r.concl}`, cardX + 70, ry + 96);
        ctx.restore();
      });
      ctx.restore();
    } else if (mode === "c16-nucleus-reveal") {
      // Dramatic Discovery Climax: Blazing tiny Nucleus + 3 Core Characteristics
      const cx = 1230;
      const cy = 445;
      const pulse = 1 + Math.sin(f * 0.18) * 0.08;

      ctx.save();
      const bigGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 280 * pulse);
      bigGlow.addColorStop(0, "rgba(255, 251, 235, 0.98)");
      bigGlow.addColorStop(0.18, "rgba(251, 191, 36, 0.72)");
      bigGlow.addColorStop(0.55, "rgba(217, 119, 6, 0.18)");
      bigGlow.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = bigGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 280 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * pulse, 0, Math.PI * 2);
      ctx.fill();

      const badges = [
        "1. Kích thước rất nhỏ ở tâm nguyên tử",
        "2. Mang điện tích dương (+Ze)",
        "3. Chứa gần như toàn bộ khối lượng nguyên tử",
      ];
      badges.forEach((b, idx) => {
        const a = interpolate(f, [85 + idx * 24, 108 + idx * 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (a <= 0.01) return;
        const by = 635 + idx * 72;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.strokeStyle = "#FBBF24";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(885, by, 720, 56, 28);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FEF3C7";
        ctx.font = `700 23px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(b, 1245, by + 36);
        ctx.restore();
      });
      ctx.restore();
    } else if (mode === "c17-rutherford-planetary") {
      // Morph from Thomson Plum-Pudding to Historical Rutherford Planetary Model (Hình 21.5a SGK)
      const morph = interpolate(f, [28, 92], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      const cx = 1185;
      const cy = 475;

      ctx.save();
      // Thomson diffuse positive sphere shrinking into tiny dense Rutherford nucleus!
      const posR = interpolate(morph, [0, 1], [210, 20]);
      const posGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, posR * 1.2);
      posGrad.addColorStop(0, morph > 0.5 ? "#FEF08A" : "rgba(251, 146, 60, 0.65)");
      posGrad.addColorStop(0.75, morph > 0.5 ? "#D97706" : "rgba(234, 88, 12, 0.35)");
      posGrad.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = posGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, posR * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // 4 tilted elliptical orbits of Historical Rutherford Model (Hình 21.5a)
      const tilts = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];
      tilts.forEach((tilt, idx) => {
        if (morph > 0.15) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tilt);
          ctx.strokeStyle = `rgba(226, 232, 240, ${(morph * 0.65).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 225, 78, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Electrons transitioning from static plums to planetary orbits
        const plumX = cx + Math.cos(idx * 1.57 + 0.4) * 115;
        const plumY = cy + Math.sin(idx * 1.57 + 0.4) * 115;
        const orbAng = f * 0.08 + idx * 1.57;
        const oxLocal = Math.cos(orbAng) * 225;
        const oyLocal = Math.sin(orbAng) * 78;
        const orbX = cx + oxLocal * Math.cos(tilt) - oyLocal * Math.sin(tilt);
        const orbY = cy + oxLocal * Math.sin(tilt) + oyLocal * Math.cos(tilt);

        const ex = plumX * (1 - morph) + orbX * morph;
        const ey = plumY * (1 - morph) + orbY * morph;

        ctx.fillStyle = "#38BDF8";
        ctx.strokeStyle = "#E0F2FE";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = "#FEF3C7";
      ctx.font = `700 24px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText(
        morph < 0.45
          ? "Mô hình Thomson (1904)"
          : "Mô hình hành tinh nguyên tử Rutherford (1911 — Mô hình lịch sử, Hình 21.5a)",
        cx,
        805
      );
      ctx.restore();
    } else {
      // Scene 18: 4-Stage Evolution: Thomson -> Rutherford -> Bohr -> Modern Electron Cloud (Hình 21.5b)
      const stages = [
        {title: "Thomson (1904)", sub: "Bánh ngọt mận khô", x: 265, rev: 6},
        {title: "Rutherford (1911)", sub: "Hành tinh nguyên tử", x: 695, rev: 42},
        {title: "Bohr (1913)", sub: "Tiên đề quỹ đạo lượng tử", x: 1155, rev: 96},
        {title: "Hiện đại (Schrödinger)", sub: "Đám mây xác suất electron", x: 1635, rev: 165},
      ];
      const cy = 465;

      ctx.save();
      stages.forEach((st, idx) => {
        const a = interpolate(f, [st.rev, st.rev + 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;

        // Card backdrop
        ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
        ctx.strokeStyle = idx === 3 ? "#38BDF8" : "rgba(203, 213, 225, 0.45)";
        ctx.lineWidth = idx === 3 ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(st.x - 185, cy - 235, 370, 465, 18);
        ctx.fill();
        ctx.stroke();

        if (idx === 0) {
          // Thomson
          ctx.fillStyle = "rgba(251, 146, 60, 0.52)";
          ctx.beginPath();
          ctx.arc(st.x, cy - 25, 108, 0, Math.PI * 2);
          ctx.fill();
          for (let k = 0; k < 6; k++) {
            const px = st.x + Math.cos(k * 1.05) * 62;
            const py = cy - 25 + Math.sin(k * 1.05) * 62;
            ctx.fillStyle = "#38BDF8";
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (idx === 1) {
          // Rutherford tilted classical ellipses
          for (let k = 0; k < 3; k++) {
            ctx.save();
            ctx.translate(st.x, cy - 25);
            ctx.rotate((k * Math.PI) / 3);
            ctx.strokeStyle = "rgba(226, 232, 240, 0.65)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 115, 42, 0, 0, Math.PI * 2);
            ctx.stroke();
            const ea = f * 0.09 + k * 2;
            ctx.fillStyle = "#38BDF8";
            ctx.beginPath();
            ctx.arc(Math.cos(ea) * 115, Math.sin(ea) * 42, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.arc(st.x, cy - 25, 10, 0, Math.PI * 2);
          ctx.fill();
        } else if (idx === 2) {
          // Bohr quantized concentric shells (n=1, 2, 3) + photon jump
          [42, 78, 114].forEach((rShell, sIdx) => {
            ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(st.x, cy - 25, rShell, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            const ea = f * (0.08 - sIdx * 0.018) + sIdx;
            ctx.fillStyle = "#38BDF8";
            ctx.beginPath();
            ctx.arc(st.x + Math.cos(ea) * rShell, cy - 25 + Math.sin(ea) * rShell, 7, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.arc(st.x, cy - 25, 10, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Modern Quantum Probability Cloud (SGK Hình 21.5b — ZERO fixed circular orbit!)
          const cloudGlow = ctx.createRadialGradient(st.x, cy - 25, 4, st.x, cy - 25, 132);
          cloudGlow.addColorStop(0, "rgba(56, 189, 248, 0.62)");
          cloudGlow.addColorStop(0.42, "rgba(56, 189, 248, 0.24)");
          cloudGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = cloudGlow;
          ctx.beginPath();
          ctx.arc(st.x, cy - 25, 132, 0, Math.PI * 2);
          ctx.fill();

          // Seeded quantum probability density stipples (denser near r_Bohr, fading outward)
          const rng = mulberry32(2118 + Math.floor(f / 3));
          ctx.fillStyle = "rgba(224, 242, 254, 0.78)";
          for (let p = 0; p < 210; p++) {
            const ang = rng() * Math.PI * 2;
            const rad = (-Math.log(Math.max(0.02, rng())) * 34) % 124;
            ctx.fillRect(st.x + Math.cos(ang) * rad, cy - 25 + Math.sin(ang) * rad, 2.2, 2.2);
          }
          ctx.fillStyle = "#FBBF24";
          ctx.beginPath();
          ctx.arc(st.x, cy - 25, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#F8FAFC";
        ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "center";
        ctx.fillText(st.title, st.x, cy + 162);
        ctx.fillStyle = "#93C5FD";
        ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
        ctx.fillText(st.sub, st.x, cy + 196);
        ctx.restore();
      });
      ctx.restore();
    }
  }, [mode, f, dur]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    />
  );
};
