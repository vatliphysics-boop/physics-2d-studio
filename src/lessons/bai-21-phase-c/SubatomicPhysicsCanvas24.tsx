import React, {useEffect, useRef} from "react";

/**
 * Exact 4-nucleon definition for physical Alpha particle (He-4 2+ nucleus):
 * MANDATORY SCIENTIFIC INVARIANT: Always EXACTLY 2 Protons + 2 Neutrons = 4 Nucleons.
 */
interface NucleonSpec {
  readonly id: 0 | 1 | 2 | 3;
  readonly kind: "proton" | "neutron";
  readonly theta0: number;
  readonly phi0: number;
}

export const EXACT_ALPHA_4_NUCLEONS: readonly [
  NucleonSpec,
  NucleonSpec,
  NucleonSpec,
  NucleonSpec,
] = [
  {id: 0, kind: "proton", theta0: 0.0, phi0: 0.55},
  {id: 1, kind: "neutron", theta0: Math.PI * 0.5, phi0: -0.55},
  {id: 2, kind: "proton", theta0: Math.PI, phi0: 0.55},
  {id: 3, kind: "neutron", theta0: Math.PI * 1.5, phi0: -0.55},
] as const;

/**
 * Draws a painterly gouache-and-ink 4-nucleon Alpha particle (2p + 2n, ZERO 5th nucleon!).
 */
function drawAlpha4NucleonCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  nucleonRadius: number,
  spinAngle: number,
  glowAlpha = 0.45
): void {
  // Warm +2e ionization aura
  if (glowAlpha > 0.01) {
    const aura = ctx.createRadialGradient(cx, cy, nucleonRadius * 0.3, cx, cy, nucleonRadius * 3.1);
    aura.addColorStop(0, `rgba(253, 224, 71, ${(glowAlpha * 0.75).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(245, 158, 11, ${(glowAlpha * 0.32).toFixed(3)})`);
    aura.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, nucleonRadius * 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const spread = nucleonRadius * 0.76;
  const projected = EXACT_ALPHA_4_NUCLEONS.map((n) => {
    const ang = n.theta0 + spinAngle;
    const x = cx + Math.cos(ang) * spread;
    const y = cy + Math.sin(ang) * spread * 0.68 + Math.sin(n.phi0 + spinAngle * 0.7) * (spread * 0.28);
    const z = Math.sin(ang) * Math.cos(n.phi0);
    return {...n, x, y, z};
  });

  // Painter's algorithm depth sort (strictly 4 nucleons)
  projected.sort((a, b) => a.z - b.z);

  for (const n of projected) {
    const g = ctx.createRadialGradient(
      n.x - nucleonRadius * 0.32,
      n.y - nucleonRadius * 0.32,
      nucleonRadius * 0.12,
      n.x,
      n.y,
      nucleonRadius
    );
    if (n.kind === "proton") {
      g.addColorStop(0, "#FECACA");
      g.addColorStop(0.48, "#DC2626");
      g.addColorStop(1, "#7F1D1D");
    } else {
      g.addColorStop(0, "#E2E8F0");
      g.addColorStop(0.52, "#475569");
      g.addColorStop(1, "#0F172A");
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, nucleonRadius, 0, Math.PI * 2);
    ctx.fill();

    // Hand-inked gouache contour
    ctx.strokeStyle = "rgba(15, 23, 42, 0.82)";
    ctx.lineWidth = Math.max(1.4, nucleonRadius * 0.13);
    ctx.stroke();

    if (n.kind === "proton" && nucleonRadius >= 9) {
      ctx.fillStyle = "#FFFBEB";
      ctx.font = `700 ${Math.round(nucleonRadius * 0.92)}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", n.x, n.y + 0.5);
    }
  }
}

/**
 * Draws the dense +79e Gold Nucleus (Au-197) with radial electrostatic Coulomb field lines.
 */
function drawGoldNucleus79e(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  coreRadius: number,
  frame: number,
  fieldStress = 0
): void {
  // Long-range electrostatic potential rings
  const ringCount = 4;
  for (let r = 1; r <= ringCount; r++) {
    const rad = coreRadius * (1.55 + r * 0.85) + Math.sin(frame * 0.12 + r) * 3;
    const alpha = (0.24 - r * 0.045) * (1 + fieldStress * 0.65);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${Math.max(0.03, alpha).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.arc(gx, gy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Intense golden-amber nuclear aura
  const halo = ctx.createRadialGradient(gx, gy, coreRadius * 0.4, gx, gy, coreRadius * 3.4);
  halo.addColorStop(0, `rgba(254, 243, 199, ${(0.85 + fieldStress * 0.12).toFixed(3)})`);
  halo.addColorStop(0.38, "rgba(245, 158, 11, 0.52)");
  halo.addColorStop(0.72, "rgba(180, 83, 9, 0.18)");
  halo.addColorStop(1, "rgba(180, 83, 9, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(gx, gy, coreRadius * 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Tightly bound multi-nucleon Gold core silhouette (79p + 118n visual representation)
  const subDrops = 19;
  for (let i = 0; i < subDrops; i++) {
    const goldenAngle = i * 2.399963 + frame * 0.015;
    const dist = Math.sqrt(i / subDrops) * coreRadius * 0.74;
    const sx = gx + Math.cos(goldenAngle) * dist;
    const sy = gy + Math.sin(goldenAngle) * dist;
    const sr = coreRadius * 0.31;
    const isProton = i % 2 === 0;
    const sg = ctx.createRadialGradient(sx - sr * 0.25, sy - sr * 0.25, 1, sx, sy, sr);
    if (isProton) {
      sg.addColorStop(0, "#FDE68A");
      sg.addColorStop(0.55, "#D97706");
      sg.addColorStop(1, "#78350F");
    } else {
      sg.addColorStop(0, "#FCD34D");
      sg.addColorStop(0.6, "#B45309");
      sg.addColorStop(1, "#451A03");
    }
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(69, 26, 3, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Subtle scientific charge callout
  ctx.save();
  ctx.fillStyle = "rgba(255, 251, 235, 0.92)";
  ctx.font = "600 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Au (+79e)", gx, gy + coreRadius + 30);
  ctx.restore();
}

/**
 * Computes exact hyperbolic Coulomb trajectory screen coordinates for Shot 5 (localFrame 0..62 @ 24fps).
 * Gold nucleus sits at (1270, 540). Periapsis (closest approach, ZERO contact!) occurs around localFrame = 4
 * at (1095, 512) -> distance r_min = 177 px >> R_Au (56px) + R_alpha (34px), deflecting backward at ~148 deg!
 */
export function getHeroAlphaScreenPosShot5(localFrame: number): {
  x: number;
  y: number;
  rDist: number;
  goldX: number;
  goldY: number;
} {
  const goldX = 1270;
  const goldY = 540;

  // Parametric repulsive Coulomb hyperbola:
  // Deflection angle Theta = 180 deg - 2 * psiMaxBack = 148 deg (> 135 deg!)
  // Closest approach at uTime = 0 (localFrame = 5): rMin = 176 px >> R_Au (56px) + R_alpha (24px) -> ZERO mechanical contact!
  const rMin = 176;
  const psiMaxBack = (16 * Math.PI) / 180; // 16 deg => 148 deg back-scattering!
  const eccBack = 1 / Math.cos(psiMaxBack); // 1.0403
  const uTime = localFrame < 5 ? (localFrame - 5) / 8.5 : (localFrame - 5) / 16.5;
  const psiBack = (Math.atan(uTime * 1.35) / (Math.PI / 2)) * (psiMaxBack * 0.965);
  const pBack = rMin * (eccBack - 1);
  const rBack = Math.min(1250, pBack / Math.max(0.0015, eccBack * Math.cos(psiBack) - 1));
  const rayAngle = (196 * Math.PI) / 180 + psiBack;

  return {
    x: goldX + Math.cos(rayAngle) * rBack,
    y: goldY + Math.sin(rayAngle) * rBack,
    rDist: rBack,
    goldX,
    goldY,
  };
}

// ============================================================================
// COMPONENT 1: SUBATOMIC PHYSICS CANVAS FOR SHOT 4 (TRACKING) & SHOT 5 (DEFLECTION)
// ============================================================================
export interface SubatomicPhysicsCanvas24Props {
  readonly mode: "shot4-tracking" | "shot5-deflection";
  /** Local frame inside Shot 4 (0..54) or Shot 5 (0..62) */
  readonly localFrame: number;
  /** Show internal scale disclaimer (set false when parent SubatomicCosmosParallaxStage already renders it) */
  readonly showScaleDisclaimer?: boolean;
}

const BG_STRAIGHT_RAYS = [
  {y: 128, speed: 29, phase: 120, scale: 0.42, deflect: 0.0},
  {y: 196, speed: 34, phase: 680, scale: 0.48, deflect: 0.0},
  {y: 268, speed: 27, phase: 1310, scale: 0.38, deflect: -0.02},
  {y: 342, speed: 36, phase: 410, scale: 0.52, deflect: -0.08}, // slight upward deflection!
  {y: 734, speed: 35, phase: 890, scale: 0.5, deflect: 0.09},   // slight downward deflection!
  {y: 816, speed: 31, phase: 250, scale: 0.44, deflect: 0.01},
  {y: 892, speed: 28, phase: 1540, scale: 0.4, deflect: 0.0},
  {y: 958, speed: 33, phase: 1050, scale: 0.46, deflect: 0.0},
] as const;

export const SubatomicPhysicsCanvas24: React.FC<SubatomicPhysicsCanvas24Props> = ({
  mode,
  localFrame: f,
  showScaleDisclaimer = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    // 1. Background Alpha Beam Distribution:
    // Vast majority (~90%) pass straight through empty atomic space; 2 rays bend slightly!
    for (const ray of BG_STRAIGHT_RAYS) {
      const xRaw = ((f * ray.speed + ray.phase) % 2300) - 190;
      const nearGold = Math.max(0, (xRaw - 950) / 850);
      const yCurved = ray.y + ray.deflect * nearGold * nearGold * 190;

      // Subtle golden comet wake
      const wakeGrad = ctx.createLinearGradient(xRaw - 135, yCurved, xRaw, yCurved);
      wakeGrad.addColorStop(0, "rgba(253, 224, 71, 0)");
      wakeGrad.addColorStop(1, "rgba(253, 224, 71, 0.34)");
      ctx.strokeStyle = wakeGrad;
      ctx.lineWidth = 5 * ray.scale;
      ctx.beginPath();
      ctx.moveTo(xRaw - 135, ray.y);
      ctx.lineTo(xRaw, yCurved);
      ctx.stroke();

      // Every single background alpha particle ALSO strictly has 4 nucleons!
      drawAlpha4NucleonCluster(ctx, xRaw, yCurved, 16 * ray.scale, f * 0.11 + ray.phase, 0.25);
    }

    if (mode === "shot4-tracking") {
      // SHOT 4 (Frames 288..342, local 0..54):
      // Lateral tracking camera follows the Hero 4-nucleon Alpha particle racing across the subatomic void.
      // During the 0.46s dramatic silence (local 43..54 = Frames 331..342), the +79e Gold nucleus
      // enters from the right and electrostatic repulsion begins slowing the Hero Alpha down!
      const silenceProgress = Math.max(0, Math.min(1, (f - 41) / 13));
      const heroX = 560 + f * 7.2 - silenceProgress * silenceProgress * 58;
      const heroY = 548 - silenceProgress * silenceProgress * 16 + Math.sin(f * 0.22) * 3;

      // Gold nucleus enters from far right (x=2180 -> x=1420 by end of Shot 4)
      const goldX = 2160 - f * 13.8;
      const goldY = 545;
      if (goldX < 2120) {
        drawGoldNucleus79e(ctx, goldX, goldY, 52, f, silenceProgress * 0.85);
      }

      // Luminous trajectory trail behind Hero 4-nucleon Alpha
      const trailGrad = ctx.createLinearGradient(heroX - 380, heroY, heroX, heroY);
      trailGrad.addColorStop(0, "rgba(251, 191, 36, 0)");
      trailGrad.addColorStop(0.65, "rgba(251, 191, 36, 0.36)");
      trailGrad.addColorStop(1, "rgba(254, 240, 138, 0.85)");
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(heroX - 380, heroY + 4);
      ctx.lineTo(heroX, heroY);
      ctx.stroke();

      // Bow-shock electrostatic field compression during pre-deflection silence (f >= 41)
      if (silenceProgress > 0.04) {
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${(silenceProgress * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        for (let arc = 0; arc < 3; arc++) {
          const arcR = 48 + arc * 22;
          ctx.beginPath();
          ctx.arc(heroX + 12, heroY, arcR, -0.75, 0.75);
          ctx.stroke();
        }
        ctx.restore();
      }

      // HERO ALPHA PARTICLE: STRICTLY 4 NUCLEONS (2p + 2n) — fixes SB-04 5th-nucleon edge!
      drawAlpha4NucleonCluster(ctx, heroX, heroY, 22, f * 0.16, 0.65);
    } else {
      // SHOT 5 (Frames 342..404, local 0..62):
      // Close-up Coulomb hyperbolic back-scattering (> 135 deg, specifically ~148 deg) WITHOUT mechanical contact!
      const pos = getHeroAlphaScreenPosShot5(f);
      const stress = Math.max(0, Math.min(1, (340 - pos.rDist) / 170));

      // Draw full dotted theoretical hyperbolic path trace up to current frame
      ctx.save();
      ctx.beginPath();
      for (let tf = 0; tf <= f; tf += 0.5) {
        const tp = getHeroAlphaScreenPosShot5(tf);
        if (tf === 0) ctx.moveTo(tp.x, tp.y);
        else ctx.lineTo(tp.x, tp.y);
      }
      ctx.strokeStyle = "rgba(254, 240, 138, 0.78)";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();

      // Non-contact Electrostatic Coulomb Repulsion Field Lines between +2e and +79e
      if (stress > 0.05) {
        ctx.save();
        const midX = (pos.x + pos.goldX) * 0.5;
        const midY = (pos.y + pos.goldY) * 0.5;
        for (let k = -3; k <= 3; k++) {
          const spread = k * 24;
          ctx.beginPath();
          ctx.moveTo(pos.goldX - 42, pos.goldY + k * 9);
          ctx.quadraticCurveTo(midX + 18, midY + spread * 1.45, pos.x + 32, pos.y + spread * 0.75);
          ctx.strokeStyle = `rgba(253, 224, 71, ${(stress * (0.68 - Math.abs(k) * 0.12)).toFixed(3)})`;
          ctx.lineWidth = k === 0 ? 3.2 : 1.8;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Gold Nucleus (+79e)
      drawGoldNucleus79e(ctx, pos.goldX, pos.goldY, 56, f + 54, stress);

      // Draw Scattering Angle Indicator (> 135 deg) near hyperbolic vertex (clear of bottom subtitle!)
      if (f >= 14) {
        const calloutAlpha = Math.min(0.88, (f - 14) / 12);
        ctx.save();
        ctx.strokeStyle = `rgba(254, 243, 199, ${(calloutAlpha * 0.52).toFixed(3)})`;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(780, pos.goldY - 22);
        ctx.lineTo(1145, pos.goldY - 22);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(254, 243, 199, ${calloutAlpha.toFixed(3)})`;
        ctx.font = "italic 20px Georgia, serif";
        ctx.fillText("θ ≈ 148° (> 135°)", 965, 438);
        ctx.restore();
      }

      // HERO ALPHA PARTICLE: STRICTLY 4 NUCLEONS (2p + 2n)
      drawAlpha4NucleonCluster(ctx, pos.x, pos.y, 24, (f + 54) * 0.18, 0.75 + stress * 0.25);
    }
  }, [mode, f]);

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={canvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />
      {showScaleDisclaimer ? (
        <div
          style={{
            position: "absolute",
            right: 42,
            bottom: 26,
            color: "rgba(241, 234, 218, 0.68)",
            fontFamily: "Georgia, 'Noto Serif', serif",
            fontSize: 16,
            fontStyle: "italic",
            letterSpacing: 0.2,
            textShadow: "0 1px 6px rgba(0, 0, 0, 0.85)",
          }}
        >
          *Mô hình minh họa khái niệm, không theo tỉ lệ kích thước thực
        </div>
      ) : null}
    </div>
  );
};

// ============================================================================
// COMPONENT 2: SHOT 6 DARKROOM ZnS SCINTILLATION FLASH CANVAS
// ============================================================================
export interface ZnSScintillationCanvasProps {
  /** Local frame inside Shot 6 (0..100); primary back-scattered flash triggers at localFrame = 4 (Frame 408) */
  readonly localFrame: number;
}

export const ZnSScintillationCanvas: React.FC<ZnSScintillationCanvasProps> = ({
  localFrame: f,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    if (f < 4) return;

    // Primary ZnS emerald scintillation point inside eyepiece lens (center ~ 1395, 575)
    const dt = f - 4;
    const flashDecay = Math.exp(-dt * 0.14);
    const afterglow = Math.max(0.08, Math.exp(-dt * 0.035) * 0.42);
    const totalGlow = Math.min(1, flashDecay + afterglow);

    const sx = 1392;
    const sy = 572;

    // Wide emerald darkroom bloom
    const bloom = ctx.createRadialGradient(sx, sy, 4, sx, sy, 360);
    bloom.addColorStop(0, `rgba(209, 250, 229, ${(totalGlow * 0.96).toFixed(3)})`);
    bloom.addColorStop(0.22, `rgba(52, 211, 153, ${(totalGlow * 0.65).toFixed(3)})`);
    bloom.addColorStop(0.58, `rgba(16, 185, 129, ${(totalGlow * 0.22).toFixed(3)})`);
    bloom.addColorStop(1, "rgba(6, 78, 59, 0)");
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(sx, sy, 360, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 4-point optical diffraction star inside eyepiece glass during peak flash (dt 0..14)
    if (dt < 16) {
      const starAlpha = (1 - dt / 16) * 0.92;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = `rgba(236, 253, 245, ${starAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.6;
      for (let a = 0; a < 2; a++) {
        const ang = a * (Math.PI / 2) + 0.22;
        const len = 76 * (1 - dt / 22);
        ctx.beginPath();
        ctx.moveTo(-Math.cos(ang) * len, -Math.sin(ang) * len);
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  }, [f]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{position: "absolute", inset: 0, pointerEvents: "none"}}
    />
  );
};
