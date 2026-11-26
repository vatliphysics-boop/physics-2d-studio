import React from "react";
import {STUDIO_FONTS} from "../../../studio";

// ============================================================================
// 1. MATHEMATICAL NUCLEAR NOTATION COMPONENT: ^{A}_{Z}X (WITH EXCITED '*')
// ============================================================================
export const NuclearSymbol: React.FC<{
  readonly A: number | string;
  readonly Z?: number | string;
  readonly el: string;
  readonly excited?: boolean;
  readonly size?: number;
  readonly color?: string;
  readonly subColor?: string;
}> = ({A, Z, el, excited = false, size = 50, color = "#FFFBEB", subColor = "#FDE68A"}) => {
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
      <span style={{fontSize: size, fontWeight: 700, color, letterSpacing: "0.01em"}}>
        {el}
        {excited ? <sup style={{fontSize: Math.round(size * 0.58), color: "#FDBA74"}}>*</sup> : null}
      </span>
    </span>
  );
};

// ============================================================================
// 2. DETERMINISTIC CANVAS 2D NUCLEON CLUSTER & ALPHA PARTICLE PAINTERS
// ============================================================================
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
    drawSingleNucleon(ctx, p.x, p.y, rNuc, p.kind === "p", false);
  }
}

export function drawSingleNucleon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rNuc: number,
  isProton: boolean,
  highlightProtonCharge = false
): void {
  if (isProton && highlightProtonCharge) {
    const hg = ctx.createRadialGradient(x, y, rNuc * 0.3, x, y, rNuc * 2.1);
    hg.addColorStop(0, "rgba(253, 224, 71, 0.75)");
    hg.addColorStop(0.6, "rgba(251, 146, 60, 0.32)");
    hg.addColorStop(1, "rgba(251, 146, 60, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(x, y, rNuc * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const g = ctx.createRadialGradient(x - rNuc * 0.3, y - rNuc * 0.3, 1, x, y, rNuc);
  if (isProton) {
    g.addColorStop(0, highlightProtonCharge ? "#FEF08A" : "#FECACA");
    g.addColorStop(0.52, highlightProtonCharge ? "#EA580C" : "#DC2626");
    g.addColorStop(1, "#7F1D1D");
  } else {
    g.addColorStop(0, "#E2E8F0");
    g.addColorStop(0.55, "#3B82F6");
    g.addColorStop(1, "#1E3A8A");
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rNuc, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.84)";
  ctx.lineWidth = Math.max(1.2, rNuc * 0.13);
  ctx.stroke();

  if (isProton && rNuc >= 8.5) {
    ctx.fillStyle = "#FFFBEB";
    ctx.font = `700 ${Math.round(rNuc * 0.86)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+", x, y + 0.5);
  }
}

export function drawNucleonClusterCounted(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  protons: number,
  neutrons: number,
  rNuc: number,
  spin: number,
  highlightProtons = false
): void {
  const total = protons + neutrons;
  if (total <= 0) return;

  const items: Array<{isP: boolean; x: number; y: number; z: number}> = [];
  if (total === 1) {
    items.push({isP: protons >= 1, x: cx, y: cy, z: 0});
  } else if (total === 2) {
    const wob = Math.sin(spin * 1.4) * 0.14;
    const dx = Math.cos(wob) * rNuc * 0.86;
    const dy = Math.sin(wob) * rNuc * 0.86;
    items.push({isP: protons >= 2, x: cx + dx, y: cy + dy, z: -0.2});
    items.push({isP: protons >= 1, x: cx - dx, y: cy - dy, z: 0.2});
  } else if (total === 3) {
    const wob = Math.sin(spin * 1.2) * 0.1;
    const rad = rNuc * 0.94;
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
    // Cap visual sphere count at 64 for ultra-heavy nuclei like U-235/U-238 while keeping exact p/n ratio
    const visTotal = Math.min(total, 64);
    const visP = Math.round((protons / total) * visTotal);
    for (let i = 0; i < visTotal; i++) {
      const isP =
        visP === visTotal
          ? true
          : visP === 0
            ? false
            : Math.floor(((i + 1) * visP) / visTotal) > Math.floor((i * visP) / visTotal);
      const yNorm = 1 - (i / (visTotal - 1)) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * 2.3999632 + spin;
      const shellScale = visTotal <= 4 ? rNuc * 0.86 : Math.pow(visTotal, 1 / 3) * rNuc * 0.72;
      const x = cx + Math.cos(theta) * radAtY * shellScale;
      const y = cy + yNorm * shellScale;
      const z = Math.sin(theta) * radAtY;
      items.push({isP, x, y, z});
    }
  }
  items.sort((a, b) => a.z - b.z);

  for (const it of items) {
    drawSingleNucleon(ctx, it.x, it.y, rNuc, it.isP, highlightProtons);
  }
}

export function drawScientificCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: {
    borderColor?: string;
    bgColor?: string;
    radius?: number;
    title?: string;
    titleColor?: string;
  }
): void {
  const r = opts?.radius ?? 16;
  ctx.save();
  ctx.fillStyle = opts?.bgColor ?? "rgba(12, 20, 34, 0.86)";
  ctx.strokeStyle = opts?.borderColor ?? "rgba(251, 191, 36, 0.72)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();

  if (opts?.title) {
    ctx.fillStyle = opts.titleColor ?? "#FDE68A";
    ctx.font = `700 22px ${STUDIO_FONTS.sans}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(opts.title, x + 24, y + 38);
  }
  ctx.restore();
}

// ============================================================================
// 3. EXACT 22 LABELLED RED NUCLIDE POINTS FROM SGK HÌNH 22.3 (PAGE 98)
//    Values verified against AME2020 nuclear binding energy per nucleon (MeV/nucleon)
// ============================================================================
export interface Hinh22_3Point {
  readonly A: number;
  readonly Z: number;
  readonly sym: string;
  readonly elkr: number; // MeV/nucleon (AME2020)
  readonly labelOffset: readonly [number, number];
}

export const SGK_HINH_22_3_NUCLIDES: readonly Hinh22_3Point[] = [
  {A: 2, Z: 1, sym: "H", elkr: 1.11, labelOffset: [14, -10]},
  {A: 4, Z: 2, sym: "He", elkr: 7.07, labelOffset: [16, 16]},
  {A: 6, Z: 3, sym: "Li", elkr: 5.33, labelOffset: [20, 6]},
  {A: 9, Z: 4, sym: "Be", elkr: 6.46, labelOffset: [22, 14]},
  {A: 11, Z: 5, sym: "B", elkr: 6.93, labelOffset: [24, 18]},
  {A: 12, Z: 6, sym: "C", elkr: 7.68, labelOffset: [-24, -18]},
  {A: 14, Z: 7, sym: "N", elkr: 7.48, labelOffset: [34, 18]},
  {A: 19, Z: 9, sym: "F", elkr: 7.78, labelOffset: [28, 12]},
  {A: 20, Z: 10, sym: "Ne", elkr: 8.03, labelOffset: [-6, -24]},
  {A: 35, Z: 17, sym: "Cl", elkr: 8.52, labelOffset: [-8, -22]},
  {A: 56, Z: 26, sym: "Fe", elkr: 8.79, labelOffset: [0, -24]},
  {A: 75, Z: 33, sym: "As", elkr: 8.70, labelOffset: [-6, 28]},
  {A: 89, Z: 39, sym: "Y", elkr: 8.71, labelOffset: [0, -22]},
  {A: 100, Z: 42, sym: "Mo", elkr: 8.60, labelOffset: [0, 28]},
  {A: 110, Z: 48, sym: "Cd", elkr: 8.55, labelOffset: [4, -22]},
  {A: 126, Z: 52, sym: "Te", elkr: 8.46, labelOffset: [-4, 28]},
  {A: 141, Z: 59, sym: "Pr", elkr: 8.35, labelOffset: [2, -22]},
  {A: 160, Z: 66, sym: "Dy", elkr: 8.18, labelOffset: [-4, 28]},
  {A: 180, Z: 72, sym: "Hf", elkr: 8.03, labelOffset: [4, -22]},
  {A: 197, Z: 79, sym: "Au", elkr: 7.92, labelOffset: [-4, 28]},
  {A: 209, Z: 83, sym: "Bi", elkr: 7.85, labelOffset: [4, -22]},
  {A: 238, Z: 92, sym: "U", elkr: 7.57, labelOffset: [0, -22]},
] as const;

// Smooth empirical backbone points (including ¹⁶O = 7.98 MeV/nucleon & ⁵⁸Ni / ⁶²Ni = 8.795 MeV/nucleon)
export const HINH_22_3_BACKBONE: ReadonlyArray<readonly [number, number]> = [
  [2, 1.11],
  [3, 2.83],
  [4, 7.07],
  [6, 5.33],
  [7, 5.61],
  [9, 6.46],
  [11, 6.93],
  [12, 7.68],
  [14, 7.48],
  [16, 7.98],
  [19, 7.78],
  [20, 8.03],
  [24, 8.26],
  [28, 8.45],
  [35, 8.52],
  [40, 8.55],
  [56, 8.79],
  [62, 8.795],
  [75, 8.70],
  [89, 8.71],
  [100, 8.60],
  [110, 8.55],
  [126, 8.46],
  [141, 8.35],
  [160, 8.18],
  [180, 8.03],
  [197, 7.92],
  [209, 7.85],
  [226, 7.66],
  [235, 7.59],
  [238, 7.57],
];
