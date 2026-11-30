import React, {useEffect, useRef} from "react";
import {Easing, Img, interpolate, staticFile} from "remotion";
import {STUDIO_FONTS} from "../../studio";

// ============================================================================
// MATHEMATICAL NUCLEAR NOTATION COMPONENT: ^{A}_{Z}X
// ============================================================================
export const NuclearSymbol: React.FC<{
  readonly A: number | string;
  readonly Z?: number | string;
  readonly el: string;
  readonly size?: number;
  readonly color?: string;
  readonly subColor?: string;
}> = ({A, Z, el, size = 54, color = "#FFFBEB", subColor = "#FDE68A"}) => {
  const numSize = Math.round(size * 0.54);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "Georgia, 'Noto Serif', serif",
        lineHeight: 1,
        verticalAlign: "middle",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginRight: Math.max(3, Math.round(size * 0.08)),
          fontSize: numSize,
          fontWeight: 700,
          color: subColor,
          lineHeight: 1.06,
        }}
      >
        <span>{A}</span>
        <span>{Z !== undefined ? Z : "\u00A0"}</span>
      </span>
      <span style={{fontSize: size, fontWeight: 700, color, letterSpacing: "0.01em"}}>{el}</span>
    </span>
  );
};

// Exact 8-row dataset from SGK Vật lí 12 KNTT, Bảng 21.1, page 94:
export const SGK_TABLE_21_1 = [
  {name: "Hydrogen", sym: "H", Z: 1, A: 1, rAtom: "1,2", rNuc: "0,9", rVal: 0.9},
  {name: "Helium", sym: "He", Z: 2, A: 4, rAtom: "1,4", rNuc: "1,7", rVal: 1.7},
  {name: "Oxigen", sym: "O", Z: 8, A: 16, rAtom: "1,5", rNuc: "2,7", rVal: 2.7},
  {name: "Silicon", sym: "Si", Z: 14, A: 28, rAtom: "2,1", rNuc: "3,1", rVal: 3.1},
  {name: "Sắt", sym: "Fe", Z: 26, A: 56, rAtom: "1,9", rNuc: "3,7", rVal: 3.7},
  {name: "Cadimium", sym: "Cd", Z: 48, A: 114, rAtom: "1,6", rNuc: "4,6", rVal: 4.6},
  {name: "Vàng", sym: "Au", Z: 79, A: 197, rAtom: "1,7", rNuc: "5,4", rVal: 5.4},
  {name: "Uranium", sym: "U", Z: 92, A: 238, rAtom: "1,9", rNuc: "5,9", rVal: 5.9},
] as const;

function drawNucleonClusterCounted(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  protons: number,
  neutrons: number,
  rNuc: number,
  spin: number
): void {
  const total = protons + neutrons;
  const items: Array<{isP: boolean; x: number; y: number; z: number}> = [];

  if (total === 1) {
    items.push({isP: protons >= 1, x: cx, y: cy, z: 0});
  } else if (total === 2) {
    // Side-by-side Deuteron pair so both nucleons are 100% distinct & countable
    const wob = Math.sin(spin * 1.4) * 0.14;
    const dx = Math.cos(wob) * rNuc * 0.88;
    const dy = Math.sin(wob) * rNuc * 0.88;
    items.push({isP: protons >= 2, x: cx + dx, y: cy + dy, z: -0.2});
    items.push({isP: protons >= 1, x: cx - dx, y: cy - dy, z: 0.2});
  } else if (total === 3) {
    // Equilateral 3-body triangle (e.g., Tritium 1p + 2n) so all 3 nucleons are crystal-clear
    const wob = Math.sin(spin * 1.2) * 0.1;
    const rad = rNuc * 0.96;
    const angles = [-Math.PI / 2 + wob, Math.PI / 6 + wob, (5 * Math.PI) / 6 + wob];
    for (let i = 0; i < 3; i++) {
      items.push({
        isP: i < protons,
        x: cx + Math.cos(angles[i]) * rad,
        y: cy + Math.sin(angles[i]) * rad,
        z: i === 0 ? 0.3 : -0.1,
      });
    }
  } else {
    for (let i = 0; i < total; i++) {
      // Interleave protons & neutrons evenly on Fibonacci sphere projection
      const isP =
        protons === total
          ? true
          : neutrons === 0
            ? true
            : Math.floor(((i + 1) * protons) / total) > Math.floor((i * protons) / total);
      const yNorm = 1 - (i / (total - 1)) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * 2.3999632 + spin;
      const shellScale = total <= 4 ? rNuc * 0.88 : Math.pow(total, 1 / 3) * rNuc * 0.68;
      const x = cx + Math.cos(theta) * radAtY * shellScale;
      const y = cy + yNorm * shellScale;
      const z = Math.sin(theta) * radAtY;
      items.push({isP, x, y, z});
    }
  }
  items.sort((a, b) => a.z - b.z);

  for (const it of items) {
    const g = ctx.createRadialGradient(it.x - rNuc * 0.3, it.y - rNuc * 0.3, 1, it.x, it.y, rNuc);
    if (it.isP) {
      g.addColorStop(0, "#FECACA");
      g.addColorStop(0.52, "#DC2626");
      g.addColorStop(1, "#7F1D1D");
    } else {
      g.addColorStop(0, "#E2E8F0");
      g.addColorStop(0.55, "#3B82F6");
      g.addColorStop(1, "#1E3A8A");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(it.x, it.y, rNuc, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.8)";
    ctx.lineWidth = Math.max(1.2, rNuc * 0.12);
    ctx.stroke();
    if (it.isP && rNuc >= 11) {
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `700 ${Math.round(rNuc * 0.85)}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", it.x, it.y + 0.5);
    }
  }
}

// ============================================================================
// 1. SCENES 01, 02, 03: MACRO-TO-ATOM ZOOM, PAGE TURN, & THOMSON PLUM PUDDING
// ============================================================================
export const Chapter1And2Visuals: React.FC<{
  readonly mode: "c01-macro-zoom" | "c02-history-pages" | "c03-thomson-cake";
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

    if (mode === "c01-macro-zoom") {
      // Smooth optical zoom portal from the gleaming gold ring into shimmering atomic lattice
      const zoomT = interpolate(f, [dur * 0.45, dur * 0.88], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      if (zoomT <= 0.01) return;

      const rx = 685;
      const ry = 815;
      const portalR = interpolate(zoomT, [0, 1], [24, 620]);

      ctx.save();
      ctx.beginPath();
      ctx.arc(rx + zoomT * 275, ry - zoomT * 275, portalR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(9, 18, 34, ${(0.92 * Math.min(1, zoomT * 1.6)).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.clip();

      const cx = rx + zoomT * 275;
      const cy = ry - zoomT * 275;
      for (let gx = -4; gx <= 4; gx++) {
        for (let gy = -3; gy <= 3; gy++) {
          const ax = cx + gx * 115 + (gy % 2) * 56;
          const ay = cy + gy * 98;
          ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(ax, ay, 42, 0, Math.PI * 2);
          ctx.stroke();

          const g = ctx.createRadialGradient(ax, ay, 2, ax, ay, 16);
          g.addColorStop(0, "#FEF9C3");
          g.addColorStop(0.5, "#F59E0B");
          g.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ax, ay, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (zoomT > 0.55) {
        ctx.fillStyle = "#FEF3C7";
        ctx.font = `700 32px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText("Cấu trúc nguyên tử bên trong vật chất (?)", cx, cy + 255);
      }
      ctx.restore();
    } else if (mode === "c02-history-pages") {
      // Fluttering historical research notebook pages wipe at the end of Scene 02
      const wipeT = interpolate(f, [dur - 36, dur], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      if (wipeT <= 0.01) return;

      ctx.save();
      for (let p = 0; p < 4; p++) {
        const pt = Math.max(0, Math.min(1, (wipeT - p * 0.12) / 0.64));
        if (pt <= 0) continue;
        const pageX = 1920 * (1 - pt) - p * 45;
        ctx.fillStyle = p % 2 === 0 ? "#F5E9D0" : "#EAD8B6";
        ctx.strokeStyle = "#8C6D46";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pageX, 0);
        ctx.quadraticCurveTo(pageX - 95 * Math.sin(pt * Math.PI), 540, pageX, 1080);
        ctx.lineTo(1920, 1080);
        ctx.lineTo(1920, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Scene 03: SGK Hình 21.1 Plum-Pudding Cake morphing into Thomson Atomic Model!
      const morph = interpolate(f, [58, 138], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      const cx = 965;
      const cy = 475;
      const R = 215;

      ctx.save();
      // Warm parchment circle plate
      ctx.fillStyle = "rgba(251, 245, 232, 0.12)";
      ctx.beginPath();
      ctx.arc(cx, cy, R + 48, 0, Math.PI * 2);
      ctx.fill();

      // 1. Gouache Baked Plum Cake (1 - morph) -> Positive Charge Sphere (morph)
      const cakeGrad = ctx.createRadialGradient(cx - 45, cy - 45, 18, cx, cy, R);
      if (morph < 0.5) {
        cakeGrad.addColorStop(0, "#FDE68A");
        cakeGrad.addColorStop(0.65, "#D97706");
        cakeGrad.addColorStop(1, "#92400E");
      } else {
        cakeGrad.addColorStop(0, "rgba(253, 186, 116, 0.82)");
        cakeGrad.addColorStop(0.7, "rgba(234, 88, 12, 0.58)");
        cakeGrad.addColorStop(1, "rgba(154, 52, 18, 0.72)");
      }
      ctx.fillStyle = cakeGrad;
      ctx.strokeStyle = morph < 0.5 ? "#78350F" : "#FDBA74";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Distributed '+' background positive charge signs appearing during morph
      if (morph > 0.2) {
        ctx.fillStyle = `rgba(255, 247, 237, ${(morph * 0.65).toFixed(3)})`;
        ctx.font = "700 28px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const plusPts = [
          [0, -135], [-125, -45], [125, -45], [-95, 115], [95, 115], [0, 35],
        ];
        for (const [dx, dy] of plusPts) {
          ctx.fillText("+", cx + dx, cy + dy);
        }
      }

      // 8 Plums morphing into glowing blue negative electrons (e⁻)
      const plums = [
        [-85, -95], [75, -90], [-135, 20], [-15, -25],
        [115, 25], [-65, 105], [45, 110], [15, -145],
      ];
      plums.forEach(([dx, dy], idx) => {
        const px = cx + dx + Math.sin(f * 0.1 + idx) * 3 * morph;
        const py = cy + dy + Math.cos(f * 0.12 + idx) * 3 * morph;

        if (morph < 0.55) {
          ctx.fillStyle = "#451A03";
          ctx.beginPath();
          ctx.ellipse(px, py, 19, 15, idx * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        if (morph > 0.25) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (morph - 0.25) / 0.55);
          ctx.fillStyle = "#0284C7";
          ctx.strokeStyle = "#E0F2FE";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(px, py, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "800 22px Georgia, serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("−", px, py + 1);
          ctx.restore();
        }
      });

      // Clean minimalist label (as requested: "Hiển thị tên mô hình Thomson, không lạm dụng chữ")
      ctx.fillStyle = "#FEF3C7";
      ctx.font = `700 28px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText(
        morph < 0.45 ? "Hình 21.1 • Bánh ngọt có mận khô" : "Mô hình nguyên tử Thomson",
        cx,
        cy + R + 58
      );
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
// 2. CHAPTER 6 (SCENES 19, 20, 21, 22): SILICON-28 + QUARK, MASS SCALE, AMU,
//    FORMULA (21.1) & FULL 8-ROW BẢNG 21.1
// ============================================================================
export const Chapter6NucleonVisuals: React.FC<{
  readonly mode: "c19-nucleon-quark" | "c20-charge-mass" | "c21-amu-carbon12" | "c22-size-table21";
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

    if (mode === "c19-nucleon-quark") {
      // Left-center: Exact Silicon-28 (14 protons + 14 neutrons, Hình 21.6) + H-1 exception
      // Bottom/Right: Animated Hình 21.7 Micro-Scale Zoom Ribbon revealing 3 Quarks inside a Nucleon!
      ctx.save();
      drawNucleonClusterCounted(ctx, 885, 360, 14, 14, 24, f * 0.035);

      ctx.fillStyle = "#FEF3C7";
      ctx.font = `700 24px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Hình 21.6 • Hạt nhân ²⁸₁₄Si (14 proton + 14 neutron = 28 nucleon)", 885, 528);

      // Hydrogen-1 exception badge
      const hAlpha = interpolate(f, [95, 118], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (hAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = hAlpha;
        ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
        ctx.strokeStyle = "#F87171";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(1215, 215, 335, 130, 14);
        ctx.fill();
        ctx.stroke();
        drawNucleonClusterCounted(ctx, 1272, 280, 1, 0, 22, 0);
        ctx.fillStyle = "#FECACA";
        ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText("Ngoại lệ: ¹₁H", 1312, 268);
        ctx.fillStyle = "#E2E8F0";
        ctx.font = `500 18px ${STUDIO_FONTS.sans}`;
        ctx.fillText("Chỉ có 1 proton (0 neutron)", 1312, 300);
        ctx.restore();
      }

      // Extension #8: Hình 21.7 Micro-Scale Chain -> Quark inside Proton!
      const qAlpha = interpolate(f, [165, 195], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      if (qAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = qAlpha;
        const barY = 675;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(545, barY - 82, 1295, 225, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#7DD3FC";
        ctx.font = `700 20px ${STUDIO_FONTS.sans}`;
        ctx.textAlign = "left";
        ctx.fillText("EM CÓ BIẾT (Hình 21.7 SGK) — Thang kích thước hạt vi mô & Hạt Quark:", 575, barY - 44);

        const scales = [
          {lbl: "Tinh thể", sz: "10⁻² m", col: "#94A3B8"},
          {lbl: "Phân tử", sz: "10⁻⁹ m", col: "#FBBF24"},
          {lbl: "Nguyên tử", sz: "10⁻¹⁰ m", col: "#60A5FA"},
          {lbl: "Hạt nhân", sz: "10⁻¹⁴ m", col: "#F87171"},
          {lbl: "Proton", sz: "10⁻¹⁵ m", col: "#EF4444"},
          {lbl: "Quark / e⁻", sz: "≲ 10⁻¹⁸ m", col: "#A78BFA"},
        ];
        scales.forEach((sc, idx) => {
          const sx = 640 + idx * 206;
          ctx.fillStyle = sc.col;
          ctx.beginPath();
          ctx.arc(sx, barY + 28, idx === 5 ? 28 : 22, 0, Math.PI * 2);
          ctx.fill();

          if (idx === 5) {
            // 3 orbiting Quarks connected by gluon springs inside nucleon!
            for (let q = 0; q < 3; q++) {
              const qa = f * 0.14 + (q * Math.PI * 2) / 3;
              ctx.fillStyle = "#FEF08A";
              ctx.beginPath();
              ctx.arc(sx + Math.cos(qa) * 13, barY + 28 + Math.sin(qa) * 13, 5.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (idx < 5) {
            ctx.strokeStyle = "#7DD3FC";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(sx + 34, barY + 28);
            ctx.lineTo(sx + 168, barY + 28);
            ctx.stroke();
          }

          ctx.fillStyle = "#F8FAFC";
          ctx.font = `700 18px ${STUDIO_FONTS.sans}`;
          ctx.textAlign = "center";
          ctx.fillText(sc.lbl, sx, barY + 82);
          ctx.fillStyle = "#CBD5E1";
          ctx.font = `600 16px Georgia, serif`;
          ctx.fillText(sc.sz, sx, barY + 108);
        });
        ctx.restore();
      }
      ctx.restore();
    } else if (mode === "c20-charge-mass") {
      // Precision Balance Scale comparing Proton & Neutron vs Electron + exact SGK constants
      const bx = 1240;
      const by = 520;
      const tilt = interpolate(f, [28, 78], [0, -0.22], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.back(1.2)),
      });

      ctx.save();
      // Fulcrum pillar
      ctx.fillStyle = "#B99246";
      ctx.fillRect(bx - 12, by, 24, 210);
      ctx.fillRect(bx - 95, by + 205, 190, 22);

      // Tilting beam: Left pan holds Nucleon (p / n), Right pan holds tiny Electron (1/1836 mass!)
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.fillStyle = "#E2C178";
      ctx.fillRect(-255, -8, 510, 16);

      // Left heavy pan (p & n)
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(-245, 8, 130, 10);
      drawNucleonClusterCounted(ctx, -205, -22, 1, 0, 22, 0);
      drawNucleonClusterCounted(ctx, -155, -22, 0, 1, 22, 0);

      // Right featherlight pan (e-)
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(115, 8, 130, 10);
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(180, -8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    } else if (mode === "c21-amu-carbon12") {
      // Animated Carbon-12 sliced into 12 equal wedges; 1/12 wedge lifts out as 1 amu!
      const cx = 925;
      const cy = 415;
      const R = 168;
      const lift = interpolate(f, [48, 96], [0, 44], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });

      ctx.save();
      for (let s = 0; s < 12; s++) {
        const a0 = (s * Math.PI * 2) / 12 - Math.PI / 2;
        const a1 = ((s + 1) * Math.PI * 2) / 12 - Math.PI / 2;
        const aMid = (a0 + a1) * 0.5;
        const isOneTwelfth = s === 1;
        const ox = isOneTwelfth ? Math.cos(aMid) * lift : 0;
        const oy = isOneTwelfth ? Math.sin(aMid) * lift : 0;

        ctx.beginPath();
        ctx.moveTo(cx + ox, cy + oy);
        ctx.arc(cx + ox, cy + oy, R, a0, a1);
        ctx.closePath();
        ctx.fillStyle = isOneTwelfth ? "#F59E0B" : "rgba(30, 58, 138, 0.72)";
        ctx.strokeStyle = "#FDE68A";
        ctx.lineWidth = isOneTwelfth ? 3.5 : 1.8;
        ctx.fill();
        ctx.stroke();
      }

      drawNucleonClusterCounted(ctx, cx, cy, 6, 6, 11, f * 0.03);
      ctx.fillStyle = "#FEF3C7";
      ctx.font = `700 23px ${STUDIO_FONTS.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Nguyên tử đồng vị ¹²₆C (chia 12 phần bằng nhau)", cx, cy + R + 48);
      ctx.restore();
    }
  }, [mode, f, dur]);

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {/* Crisp SGK Formula Cards for Scenes 20, 21, 22 */}
      {mode === "c20-charge-mass" && (
        <div
          style={{
            position: "absolute",
            left: 690,
            top: 118,
            display: "flex",
            gap: 24,
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.9)",
              border: "2px solid #F87171",
              borderRadius: 16,
              padding: "20px 28px",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
              width: 470,
            }}
          >
            <div style={{fontSize: 24, fontWeight: 700, color: "#FCA5A5", marginBottom: 8}}>
              Proton (p)
            </div>
            <div style={{fontSize: 22, fontFamily: "Georgia, serif", lineHeight: 1.55}}>
              <div>q = +e ≈ 1,6 × 10⁻¹⁹ C</div>
              <div>mₚ ≈ 1,67262 × 10⁻²⁷ kg</div>
            </div>
          </div>
          <div
            style={{
              background: "rgba(15, 23, 42, 0.9)",
              border: "2px solid #60A5FA",
              borderRadius: 16,
              padding: "20px 28px",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
              width: 470,
            }}
          >
            <div style={{fontSize: 24, fontWeight: 700, color: "#93C5FD", marginBottom: 8}}>
              Neutron (n)
            </div>
            <div style={{fontSize: 22, fontFamily: "Georgia, serif", lineHeight: 1.55}}>
              <div>q = 0 (trung hòa về điện)</div>
              <div>mₙ ≈ 1,67493 × 10⁻²⁷ kg</div>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 250,
              top: 665,
              background: "rgba(120, 53, 15, 0.92)",
              border: "2px solid #FBBF24",
              borderRadius: 999,
              padding: "12px 38px",
              color: "#FEF3C7",
              fontSize: 27,
              fontWeight: 700,
              fontFamily: "Georgia, serif",
            }}
          >
            Điện tích hạt nhân: q = +Ze
          </div>
        </div>
      )}

      {mode === "c21-amu-carbon12" && (
        <div
          style={{
            position: "absolute",
            left: 1185,
            top: 175,
            width: 645,
            background: "rgba(15, 23, 42, 0.92)",
            border: "2.5px solid #FBBF24",
            borderRadius: 18,
            padding: "28px 34px",
            color: "#F8FAFC",
            fontFamily: STUDIO_FONTS.sans,
          }}
        >
          <div style={{fontSize: 25, fontWeight: 700, color: "#FDE68A", marginBottom: 14}}>
            ĐƠN VỊ KHỐI LƯỢNG NGUYÊN TỬ (amu)
          </div>
          <div style={{fontSize: 23, fontFamily: "Georgia, serif", lineHeight: 1.65}}>
            <div>
              1 amu = <sup>1</sup>⁄<sub>12</sub> khối lượng nguyên tử{" "}
              <NuclearSymbol A={12} Z={6} el="C" size={26} />
            </div>
            <div style={{color: "#7DD3FC", fontWeight: 700}}>1 amu ≈ 1,66054 × 10⁻²⁷ kg</div>
          </div>
          {f >= 145 && (
            <div
              style={{
                marginTop: 22,
                paddingTop: 18,
                borderTop: "1px solid rgba(251, 191, 36, 0.35)",
                fontSize: 22,
                fontFamily: "Georgia, serif",
                lineHeight: 1.65,
                opacity: interpolate(f, [145, 170], [0, 1], {extrapolateRight: "clamp"}),
              }}
            >
              <div style={{fontFamily: STUDIO_FONTS.sans, fontSize: 19, color: "#FCA5A5", fontWeight: 700}}>
                Đổi khối lượng nucleon sang amu (Câu hỏi tr. 93 SGK):
              </div>
              <div>mₚ ≈ 1,00728 amu ≈ 1 amu</div>
              <div>mₙ ≈ 1,00867 amu ≈ 1 amu</div>
            </div>
          )}
        </div>
      )}

      {mode === "c22-size-table21" && (
        <div style={{position: "absolute", inset: 0}}>
          {/* Left column: Stadium 100m vs cm scale + Formula (21.1) & calculated examples */}
          <div
            style={{
              position: "absolute",
              left: 520,
              top: 96,
              width: 560,
              background: "rgba(15, 23, 42, 0.9)",
              border: "2px solid #FBBF24",
              borderRadius: 16,
              padding: "22px 28px",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
            }}
          >
            <div style={{fontSize: 20, color: "#93C5FD", fontWeight: 700}}>
              TỈ LỆ KÍCH THƯỚC ≈ 10⁴ LẦN
            </div>
            <div style={{fontSize: 20, marginTop: 6, lineHeight: 1.45}}>
              Nguyên tử phóng đại <b>100 m</b> (sân vận động) ⇒ Hạt nhân chỉ cỡ <b>vài cm</b>!
            </div>
            <div
              style={{
                marginTop: 16,
                padding: "14px 18px",
                background: "rgba(120, 53, 15, 0.45)",
                borderRadius: 12,
                fontFamily: "Georgia, serif",
                fontSize: 26,
                fontWeight: 700,
                color: "#FEF3C7",
                textAlign: "center",
              }}
            >
              R ≈ 1,2 × 10⁻¹⁵ × A<sup>1/3</sup> (m) &nbsp; (21.1)
            </div>
            <div style={{fontSize: 17.5, color: "#CBD5E1", marginTop: 10, lineHeight: 1.5}}>
              • Công thức gần đúng cho kết quả tốt hơn với <b>A &gt; 12</b>.<br />
              • Tính theo (21.1): <NuclearSymbol A={28} Z={14} el="Si" size={20} /> ⇒ R ≈ 3,6 × 10⁻¹⁵ m;{" "}
              <NuclearSymbol A={197} Z={79} el="Au" size={20} /> ⇒ R ≈ 7,0 × 10⁻¹⁵ m.
            </div>
          </div>

          {/* Right column: FULL 8-ROW BẢNG 21.1 SGK (Pause-Ready High-Clarity Table!) */}
          <div
            style={{
              position: "absolute",
              left: 1110,
              top: 96,
              width: 755,
              background: "rgba(15, 23, 42, 0.93)",
              border: "2px solid rgba(148, 163, 184, 0.65)",
              borderRadius: 16,
              padding: "18px 24px",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 10,
              }}
            >
              <span style={{fontSize: 21, fontWeight: 700, color: "#FDE68A"}}>
                Bảng 21.1 SGK (tr. 94) — Kích thước của một số hạt nhân
              </span>
              <span style={{fontSize: 14, color: "#93C5FD", fontStyle: "italic"}}>
                (Có thể tạm dừng để đối chiếu)
              </span>
            </div>
            <table style={{width: "100%", borderCollapse: "collapse", fontSize: 18.5}}>
              <thead>
                <tr style={{borderBottom: "2px solid #475569", color: "#BAE6FD", textAlign: "left"}}>
                  <th style={{padding: "7px 8px"}}>Nguyên tố</th>
                  <th style={{padding: "7px 8px", textAlign: "center"}}>Số khối A</th>
                  <th style={{padding: "7px 8px", textAlign: "center"}}>R nguyên tử (10⁻¹⁰ m)</th>
                  <th style={{padding: "7px 8px", textAlign: "left"}}>R hạt nhân (10⁻¹⁵ m)</th>
                </tr>
              </thead>
              <tbody>
                {SGK_TABLE_21_1.map((row, idx) => {
                  const rowAlpha = interpolate(f, [40 + idx * 10, 56 + idx * 10], [0.15, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const isHighlight = row.A === 28 || row.A === 197;
                  return (
                    <tr
                      key={row.sym}
                      style={{
                        opacity: rowAlpha,
                        background: isHighlight ? "rgba(245, 158, 11, 0.18)" : "transparent",
                        borderBottom: "1px solid rgba(71, 85, 105, 0.5)",
                      }}
                    >
                      <td style={{padding: "7px 8px", fontWeight: isHighlight ? 700 : 500}}>
                        {row.name} ({row.sym})
                      </td>
                      <td style={{padding: "7px 8px", textAlign: "center", fontFamily: "Georgia, serif"}}>
                        {row.A}
                      </td>
                      <td style={{padding: "7px 8px", textAlign: "center", fontFamily: "Georgia, serif"}}>
                        {row.rAtom}
                      </td>
                      <td style={{padding: "7px 8px"}}>
                        <div style={{display: "flex", alignItems: "center", gap: 10}}>
                          <span style={{fontFamily: "Georgia, serif", width: 38, fontWeight: 700}}>
                            {row.rNuc}
                          </span>
                          <div
                            style={{
                              height: 10,
                              width: Math.round((row.rVal / 6.0) * 125 * rowAlpha),
                              borderRadius: 5,
                              background: isHighlight ? "#FBBF24" : "#38BDF8",
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. CHAPTERS 7, 8, 9 (SCENES 23, 24, 25, 26): NOTATION, COUNTING, ISOTOPES,
//    CARBON & DENSITY EXTENSION, AND RUTHERFORD V3 WEBSITE FINALE
// ============================================================================
export const Chapter7To9Visuals: React.FC<{
  readonly mode: "c23-notation" | "c24-counting" | "c25-isotopes" | "c26-finale";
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

    if (mode === "c25-isotopes") {
      // Top row: 3 Brothers of Hydrogen (H-1: 1p 0n, D-2: 1p 1n, T-3: 1p 2n)
      const hPositions = [
        {x: 805, p: 1, n: 0, rev: 12},
        {x: 1185, p: 1, n: 1, rev: 36},
        {x: 1565, p: 1, n: 2, rev: 60},
      ];
      hPositions.forEach((hp) => {
        if (f < hp.rev) return;
        drawNucleonClusterCounted(ctx, hp.x, 265, hp.p, hp.n, 24, f * 0.04);
      });
    }
  }, [mode, f, dur]);

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {mode === "c23-notation" && (
        <div
          style={{
            position: "absolute",
            left: 690,
            top: 128,
            width: 1110,
            background: "rgba(251, 245, 232, 0.96)",
            border: "4px solid #8B5E34",
            borderRadius: 20,
            padding: "34px 46px",
            color: "#1E293B",
            fontFamily: STUDIO_FONTS.sans,
          }}
        >
          <div style={{fontSize: 27, fontWeight: 700, color: "#78350F", marginBottom: 18}}>
            GIẢI MÃ KÍ HIỆU HẠT NHÂN (SGK TRANG 94–95)
          </div>
          <div style={{display: "flex", alignItems: "center", gap: 58}}>
            <div
              style={{
                background: "#0F172A",
                padding: "28px 46px",
                borderRadius: 18,
                border: "3px solid #D97706",
              }}
            >
              <NuclearSymbol A="A" Z="Z" el="X" size={96} color="#FFFBEB" subColor="#FBBF24" />
            </div>
            <div style={{fontSize: 23, lineHeight: 1.72}}>
              <div>
                • <b>X</b>: Kí hiệu hóa học nguyên tố (ví dụ <NuclearSymbol A={12} Z={6} el="C" size={26} color="#0F172A" subColor="#B45309" /> hoặc viết gọn <sup>12</sup>C)
              </div>
              <div>• <b>Z</b>: Số proton (số hiệu nguyên tử trong bảng tuần hoàn)</div>
              <div>• <b>A = Z + N</b>: Số khối (tổng số nucleon) ⇒ <b>N = A − Z</b> (số neutron)</div>
              <div>• Điện tích hạt nhân: <b>+Ze</b> &nbsp;|&nbsp; Nguyên tử trung hòa: <b>số electron = Z</b></div>
            </div>
          </div>
        </div>
      )}

      {mode === "c24-counting" && (
        <div style={{position: "absolute", left: 615, top: 108, width: 1215}}>
          {/* Main Quiz Card: Silicon-28 */}
          <div
            style={{
              background: "rgba(15, 23, 42, 0.92)",
              border: "2.5px solid #FBBF24",
              borderRadius: 18,
              padding: "24px 36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
            }}
          >
            <div style={{display: "flex", alignItems: "center", gap: 28}}>
              <NuclearSymbol A={28} Z={14} el="Si" size={74} />
              <div style={{fontSize: 24, lineHeight: 1.5}}>
                <div>Tổng số nucleon: <b>A = 28</b></div>
                <div>Số proton: <b>Z = 14</b></div>
              </div>
            </div>
            <div
              style={{
                padding: "16px 32px",
                borderRadius: 14,
                background: f >= 145 ? "rgba(16, 185, 129, 0.24)" : "rgba(245, 158, 11, 0.2)",
                border: `2px solid ${f >= 145 ? "#34D399" : "#FBBF24"}`,
                fontSize: 28,
                fontWeight: 700,
                color: f >= 145 ? "#6EE7B7" : "#FDE68A",
              }}
            >
              {f >= 145 ? "N = 28 − 14 = 14 neutron!" : "Số neutron N = ?"}
            </div>
          </div>

          {/* 4 Animated Practice Cards (SGK Question 3 p. 95: C-12, He-4, N-14, Au-197) */}
          {f >= 185 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
                marginTop: 26,
              }}
            >
              {[
                {A: 12, Z: 6, el: "C", name: "Carbon-12", p: 6, n: 6, rev: 188},
                {A: 4, Z: 2, el: "He", name: "Helium-4", p: 2, n: 2, rev: 206},
                {A: 14, Z: 7, el: "N", name: "Nitrogen-14", p: 7, n: 7, rev: 224},
                {A: 197, Z: 79, el: "Au", name: "Vàng-197", p: 79, n: 118, rev: 242},
              ].map((item) => {
                const op = interpolate(f, [item.rev, item.rev + 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={item.el}
                    style={{
                      opacity: op,
                      background: "rgba(15, 23, 42, 0.88)",
                      border: "1.8px solid rgba(125, 211, 252, 0.55)",
                      borderRadius: 15,
                      padding: "18px 26px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      color: "#F8FAFC",
                      fontFamily: STUDIO_FONTS.sans,
                    }}
                  >
                    <div style={{display: "flex", alignItems: "center", gap: 20}}>
                      <NuclearSymbol A={item.A} Z={item.Z} el={item.el} size={48} />
                      <span style={{fontSize: 22, fontWeight: 700, color: "#E0F2FE"}}>{item.name}</span>
                    </div>
                    <div style={{fontSize: 21, color: "#FEF3C7", fontWeight: 600}}>
                      {item.p} proton • {item.n} neutron
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {mode === "c25-isotopes" && (
        <div style={{position: "absolute", inset: 0}}>
          {/* Labels under the 3 animated Hydrogen nuclei */}
          {[
            {x: 655, title: "Hydrogen thường", A: 1, Z: 1, el: "H", sub: "1 proton • 0 neutron"},
            {x: 1035, title: "Deuterium (²₁D)", A: 2, Z: 1, el: "H", sub: "1 proton • 1 neutron"},
            {x: 1415, title: "Tritium (³₁T)", A: 3, Z: 1, el: "H", sub: "1 proton • 2 neutron"},
          ].map((h, idx) => (
            <div
              key={h.title}
              style={{
                position: "absolute",
                left: h.x,
                top: 345,
                width: 300,
                textAlign: "center",
                background: "rgba(15, 23, 42, 0.86)",
                border: "1.8px solid rgba(251, 191, 36, 0.6)",
                borderRadius: 14,
                padding: "12px 14px",
                color: "#F8FAFC",
                fontFamily: STUDIO_FONTS.sans,
                opacity: interpolate(f, [12 + idx * 24, 30 + idx * 24], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <NuclearSymbol A={h.A} Z={h.Z} el={h.el} size={36} />
              <div style={{fontSize: 19, fontWeight: 700, color: "#FDE68A", marginTop: 4}}>{h.title}</div>
              <div style={{fontSize: 17, color: "#CBD5E1"}}>{h.sub}</div>
            </div>
          ))}

          {/* Extension #6 & #7: Carbon-12, 13, 14 (Stable vs Radioactive) + Mass Density ρ = m/V */}
          {f >= 145 && (
            <div
              style={{
                position: "absolute",
                left: 655,
                top: 535,
                width: 1065,
                background: "rgba(15, 23, 42, 0.92)",
                border: "2px solid #38BDF8",
                borderRadius: 16,
                padding: "20px 28px",
                color: "#F8FAFC",
                fontFamily: STUDIO_FONTS.sans,
                opacity: interpolate(f, [145, 170], [0, 1], {extrapolateRight: "clamp"}),
              }}
            >
              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <div>
                  <div style={{fontSize: 21, fontWeight: 700, color: "#7DD3FC", marginBottom: 8}}>
                    Đồng vị Carbon (SGK tr. 95): Đồng vị bền & Đồng vị phóng xạ
                  </div>
                  <div style={{display: "flex", gap: 26, fontSize: 20, alignItems: "center"}}>
                    <span>
                      <NuclearSymbol A={12} Z={6} el="C" size={30} /> (6p, 6n • Bền)
                    </span>
                    <span>
                      <NuclearSymbol A={13} Z={6} el="C" size={30} /> (6p, 7n • Bền)
                    </span>
                    <span style={{color: "#FCA5A5"}}>
                      <NuclearSymbol A={14} Z={6} el="C" size={30} color="#FECACA" /> (6p, 8n • Phóng xạ)
                    </span>
                  </div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid rgba(148, 163, 184, 0.35)",
                  fontSize: 18.5,
                  color: "#FEF3C7",
                  lineHeight: 1.45,
                }}
              >
                <b>Liên hệ khối lượng riêng (ρ = m/V):</b> Ở cùng điều kiện nhiệt độ, áp suất và cấu trúc liên kết, mẫu giàu đồng vị có số khối A lớn hơn sẽ có khối lượng nguyên tử trung bình lớn hơn ⇒ khối lượng riêng khác nhau!
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "c26-finale" && f >= 120 && (
        <div
          style={{
            position: "absolute",
            left: 660,
            top: 84,
            width: 1180,
            display: "flex",
            gap: 28,
            alignItems: "stretch",
            opacity: interpolate(f, [120, 148], [0, 1], {extrapolateRight: "clamp"}),
          }}
        >
          {/* Genuine Rutherford V3 Simulation Preview from Website */}
          <div
            style={{
              flex: "0 0 540px",
              borderRadius: 18,
              overflow: "hidden",
              border: "3px solid #FBBF24",
              boxShadow: "0 20px 48px rgba(0,0,0,0.65)",
              background: "#0F172A",
              height: 690,
            }}
          >
            <Img
              src={staticFile("art-direction/master-plates/rutherford-v3-web-preview.png")}
              style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center"}}
            />
          </div>

          {/* Inspiring 6-Step Physicist Inquiry Call-To-Action */}
          <div
            style={{
              flex: 1,
              background: "rgba(15, 23, 42, 0.92)",
              border: "2.5px solid #38BDF8",
              borderRadius: 18,
              padding: "28px 32px",
              color: "#F8FAFC",
              fontFamily: STUDIO_FONTS.sans,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{fontSize: 16, letterSpacing: "0.08em", color: "#7DD3FC", fontWeight: 700}}>
                HÀNH TRÌNH KHÁM PHÁ VẬT LÍ • MÔ PHỎNG RUTHERFORD V3
              </div>
              <div style={{fontSize: 28, fontWeight: 800, color: "#FEF08A", marginTop: 8, lineHeight: 1.3}}>
                BẠN ĐÃ SẴN SÀNG TRỞ THÀNH NHÀ VẬT LÍ?
              </div>
              <div style={{marginTop: 20, display: "flex", flexDirection: "column", gap: 13, fontSize: 21}}>
                {[
                  "1. Đưa ra dự đoán",
                  "2. Tìm hiểu thiết bị",
                  "3. Thực hiện thí nghiệm ảo",
                  "4. Quan sát và ghi nhận kết quả",
                  "5. Giải thích hiện tượng",
                  "6. Rút ra kết luận",
                ].map((step, sIdx) => (
                  <div
                    key={step}
                    style={{
                      padding: "9px 16px",
                      borderRadius: 10,
                      background: "rgba(30, 41, 59, 0.85)",
                      borderLeft: "4px solid #FBBF24",
                      opacity: interpolate(f, [145 + sIdx * 10, 162 + sIdx * 10], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                    }}
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
