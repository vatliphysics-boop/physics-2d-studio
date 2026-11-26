import React, {useEffect, useRef} from "react";
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from "remotion";

export type VisemeCode = "rest" | "m" | "e" | "a" | "o";

export type LinhPoseId =
  | "ots-ponder"
  | "ots-marble"
  | "ots-question"
  | "ecu-focus"
  | "ecu-startle"
  | "ecu-eureka"
  | "microscope"
  | "notebook"
  | "explain"
  | "viewer";

export type AlphaPoseId =
  | "wave"
  | "coil"
  | "launch"
  | "shock"
  | "timetravel"
  | "count22"
  | "ponder"
  | "invite";

interface MouthAnchorSpec {
  readonly canvasW: number;
  readonly canvasH: number;
  readonly sprite: string;
  readonly mouthX?: number;
  readonly mouthY?: number;
  readonly mouthW?: number;
  readonly mouthH?: number;
  readonly mouthDeg?: number;
  readonly palette?: "sunlit" | "darkroom" | "solar";
  readonly eyeLeft?: readonly [number, number];
  readonly eyeRight?: readonly [number, number];
  readonly defaultSmileWhenSilent?: boolean;
}

const CHAR_BASE = "art/bai22/character-sprites";

/**
 * ALL 10 Linh speaking poses use verified `*-mouthless.png` bases inside `public/art/bai22/character-sprites/`
 * with `visibleLipTopY - noseInkBottomY >= +7.44..+15.24 px` and upper-lip-locked jaw pivot (`50% 18%`).
 */
export const LINH_POSE_REGISTRY: Record<LinhPoseId, MouthAnchorSpec> = {
  "ots-ponder": {
    canvasW: 480,
    canvasH: 660,
    sprite: `${CHAR_BASE}/linh-ots-pose-a-ponder-mouthless.png`,
    mouthX: 228,
    mouthY: 186,
    mouthW: 43,
    mouthH: 27,
    mouthDeg: -2.5,
    palette: "sunlit",
    eyeLeft: [196, 131],
    eyeRight: [252, 130],
  },
  "ots-marble": {
    canvasW: 480,
    canvasH: 660,
    sprite: `${CHAR_BASE}/linh-ots-pose-b-lift-marble-mouthless.png`,
    mouthX: 232,
    mouthY: 187,
    mouthW: 44,
    mouthH: 29,
    mouthDeg: -5.0,
    palette: "sunlit",
    eyeLeft: [196, 131],
    eyeRight: [252, 129],
  },
  "ots-question": {
    canvasW: 480,
    canvasH: 660,
    sprite: `${CHAR_BASE}/linh-ots-pose-c-question-mouthless.png`,
    mouthX: 225,
    mouthY: 190,
    mouthW: 44,
    mouthH: 29,
    mouthDeg: -1.5,
    palette: "sunlit",
    eyeLeft: [196, 131],
    eyeRight: [252, 130],
  },
  "ecu-focus": {
    canvasW: 440,
    canvasH: 560,
    sprite: `${CHAR_BASE}/linh-ecu-1-focus-mouthless.png`,
    mouthX: 252,
    mouthY: 282,
    mouthW: 68,
    mouthH: 44,
    mouthDeg: 2.0,
    palette: "darkroom",
    eyeLeft: [222, 206],
    eyeRight: [296, 212],
  },
  "ecu-startle": {
    canvasW: 440,
    canvasH: 560,
    sprite: `${CHAR_BASE}/linh-ecu-2-startle-mouthless.png`,
    mouthX: 256,
    mouthY: 256,
    mouthW: 62,
    mouthH: 42,
    mouthDeg: -1.5,
    palette: "darkroom",
    eyeLeft: [216, 174],
    eyeRight: [290, 176],
  },
  "ecu-eureka": {
    canvasW: 440,
    canvasH: 560,
    sprite: `${CHAR_BASE}/linh-ecu-3-eureka-mouthless.png`,
    mouthX: 249,
    mouthY: 257,
    mouthW: 72,
    mouthH: 46,
    mouthDeg: 3.5,
    palette: "darkroom",
    eyeLeft: [220, 174],
    eyeRight: [294, 176],
    defaultSmileWhenSilent: true,
  },
  microscope: {
    canvasW: 480,
    canvasH: 680,
    sprite: `${CHAR_BASE}/linh-master-1-microscope-mouthless.png`,
    mouthX: 249,
    mouthY: 169,
    mouthW: 36,
    mouthH: 24,
    mouthDeg: 4.0,
    palette: "sunlit",
    eyeLeft: [240, 128],
  },
  notebook: {
    canvasW: 480,
    canvasH: 680,
    sprite: `${CHAR_BASE}/linh-master-2-notebook-mouthless.png`,
    mouthX: 235,
    mouthY: 173,
    mouthW: 42,
    mouthH: 27,
    mouthDeg: 2.0,
    palette: "sunlit",
    eyeLeft: [216, 131],
    eyeRight: [262, 134],
  },
  explain: {
    canvasW: 480,
    canvasH: 680,
    sprite: `${CHAR_BASE}/linh-master-3-explain-mouthless.png`,
    mouthX: 245,
    mouthY: 166,
    mouthW: 48,
    mouthH: 30,
    mouthDeg: 0.0,
    palette: "sunlit",
    eyeLeft: [218, 121],
    eyeRight: [268, 122],
    defaultSmileWhenSilent: true,
  },
  viewer: {
    canvasW: 480,
    canvasH: 680,
    sprite: `${CHAR_BASE}/linh-master-4-viewer-mouthless.png`,
    mouthX: 224,
    mouthY: 168,
    mouthW: 48,
    mouthH: 30,
    mouthDeg: 0.0,
    palette: "sunlit",
    eyeLeft: [196, 125],
    eyeRight: [250, 125],
    defaultSmileWhenSilent: true,
  },
};

export const ALPHA_POSE_REGISTRY: Record<AlphaPoseId, MouthAnchorSpec> = {
  wave: {
    canvasW: 480,
    canvasH: 520,
    sprite: `${CHAR_BASE}/alpha-pose-1-wave-mouthless.png`,
    mouthX: 291,
    mouthY: 167,
    mouthW: 31,
    mouthH: 20,
    mouthDeg: -8.0,
    palette: "solar",
    defaultSmileWhenSilent: true,
  },
  coil: {
    canvasW: 480,
    canvasH: 520,
    sprite: `${CHAR_BASE}/alpha-pose-2-coil.png`,
  },
  launch: {
    canvasW: 480,
    canvasH: 520,
    sprite: `${CHAR_BASE}/alpha-pose-3-launch.png`,
  },
  shock: {
    canvasW: 480,
    canvasH: 520,
    sprite: `${CHAR_BASE}/alpha-pose-4-shock-mouthless.png`,
    mouthX: 321,
    mouthY: 141,
    mouthW: 34,
    mouthH: 24,
    mouthDeg: 0.0,
    palette: "solar",
  },
  timetravel: {
    canvasW: 480,
    canvasH: 560,
    sprite: `${CHAR_BASE}/alpha-master-1-timetravel-mouthless.png`,
    mouthX: 295,
    mouthY: 81,
    mouthW: 30,
    mouthH: 19,
    mouthDeg: -3.0,
    palette: "solar",
    defaultSmileWhenSilent: true,
  },
  count22: {
    canvasW: 480,
    canvasH: 560,
    sprite: `${CHAR_BASE}/alpha-master-2-count22-mouthless.png`,
    mouthX: 261,
    mouthY: 65,
    mouthW: 29,
    mouthH: 19,
    mouthDeg: -2.0,
    palette: "solar",
    defaultSmileWhenSilent: true,
  },
  ponder: {
    canvasW: 480,
    canvasH: 560,
    sprite: `${CHAR_BASE}/alpha-master-3-ponder-mouthless.png`,
    mouthX: 215,
    mouthY: 182,
    mouthW: 25,
    mouthH: 16,
    mouthDeg: 4.0,
    palette: "solar",
  },
  invite: {
    canvasW: 480,
    canvasH: 560,
    sprite: `${CHAR_BASE}/alpha-master-4-invite-mouthless.png`,
    mouthX: 272,
    mouthY: 69,
    mouthW: 30,
    mouthH: 19,
    mouthDeg: 0.0,
    palette: "solar",
    defaultSmileWhenSilent: true,
  },
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

function computePeriodicBlink(localFrame: number, seedOffset = 18): number {
  const cycle = (localFrame + seedOffset) % 88;
  if (cycle === 0) return 0.52;
  if (cycle === 1 || cycle === 2) return 1.0;
  if (cycle === 3) return 0.44;
  return 0;
}

function resolveVisemeSprite(
  palette: "sunlit" | "darkroom" | "solar",
  viseme: VisemeCode,
  smileOnRest: boolean,
  shockOnRest = false
): string {
  const prefix = palette === "solar" ? "alpha-solar" : `linh-${palette}`;
  if (viseme === "rest") {
    if (shockOnRest) return `${CHAR_BASE}/${prefix}-mouth-o.png`;
    if (smileOnRest) return `${CHAR_BASE}/${prefix}-mouth-smile.png`;
    return `${CHAR_BASE}/${prefix}-mouth-rest.png`;
  }
  return `${CHAR_BASE}/${prefix}-mouth-${viseme}.png`;
}

// ============================================================================
// 1. LINH FULL-BODY WALK ARRIVAL RIG (SCENE 01 LAB ENTRY)
// ============================================================================
export const LinhWalkArrivalRig: React.FC<{readonly localFrame?: number}> = ({localFrame}) => {
  const rawFrame = useCurrentFrame();
  const f = localFrame ?? rawFrame;

  let celFile = `${CHAR_BASE}/linh-walk-cel-1-contact.png`;
  if (f < 6) celFile = `${CHAR_BASE}/linh-walk-cel-1-contact.png`;
  else if (f < 12) celFile = `${CHAR_BASE}/linh-walk-cel-2-down.png`;
  else if (f < 18) celFile = `${CHAR_BASE}/linh-walk-cel-3-passing.png`;
  else if (f < 24) celFile = `${CHAR_BASE}/linh-walk-cel-2-down.png`;
  else if (f < 29) celFile = `${CHAR_BASE}/linh-walk-cel-1-contact.png`;
  else if (f < 35) celFile = `${CHAR_BASE}/linh-walk-cel-3-passing.png`;
  else if (f < 40) celFile = `${CHAR_BASE}/linh-walk-cel-2-down.png`;
  else celFile = `${CHAR_BASE}/linh-walk-cel-4-arrive.png`;

  const walkProgress = interpolate(f, [0, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const worldX = interpolate(walkProgress, [0, 1], [620, 165]);
  const hipBobY =
    f < 38
      ? Math.cos(((f - 2) / 10.5) * Math.PI * 2) * 7.0
      : Math.sin(clamp01((f - 38) / 14) * Math.PI * 1.5) * (1 - clamp01((f - 38) / 14)) * 5.5;
  const tilt = f < 38 ? -1.4 + Math.sin(f * 0.35) * 0.6 : -1.2;

  return (
    <div
      style={{
        position: "absolute",
        left: worldX,
        top: 178 + hipBobY,
        width: 480 * 1.16,
        height: 680 * 1.16,
        transformOrigin: "50% 85%",
        transform: `rotate(${tilt.toFixed(2)}deg)`,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(celFile)}
        style={{width: "100%", height: "100%", objectFit: "contain"}}
      />
    </div>
  );
};

// ============================================================================
// 2. BÀI 22 MASTER LINH RIG (SINGLE MOUTH + MAXILLA-LOCKED JAW + HAIR + BLINK)
// ============================================================================
export interface Bai22LinhRigProps {
  readonly pose: LinhPoseId;
  readonly localFrame: number;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly viseme?: VisemeCode;
  readonly energy?: number;
  readonly lightSpillColor?: "none" | "emerald" | "mist-blue" | "solar-gold";
  readonly lightSpillIntensity?: number;
  readonly extraTiltDeg?: number;
  readonly opacity?: number;
}

export const Bai22LinhRig: React.FC<Bai22LinhRigProps> = ({
  pose,
  localFrame: f,
  x,
  y,
  scale = 1.24,
  flipX = false,
  viseme = "rest",
  energy = 0,
  lightSpillColor = "none",
  lightSpillIntensity = 0,
  extraTiltDeg = 0,
  opacity = 1,
}) => {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = LINH_POSE_REGISTRY[pose];
  const blink = computePeriodicBlink(f, pose.length * 7);

  const breathY = Math.sin(f * 0.14) * 2.6;
  const speakNod = viseme !== "rest" ? Math.sin(f * 0.44) * 0.6 * clamp01(energy) : 0;
  const tiltDeg = extraTiltDeg + Math.sin(f * 0.09) * 0.65 + speakNod;

  // Anatomical upper-lip-locked jaw opening (`transformOrigin: "50% 18%"`):
  // Opening (`scaleY > 1`) drops ONLY the mandible downward, keeping upper lip strictly fixed below the nose!
  const mouthScaleY =
    viseme === "a" || viseme === "o" || viseme === "e"
      ? 0.92 + clamp01(energy) * 0.16
      : 1.0;

  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, spec.canvasW, spec.canvasH);

    ctx.save();
    // 1. Secondary hair strand motion
    ctx.lineCap = "round";
    const sway = Math.sin(f * 0.13) * 2.5;
    const isDark = spec.palette === "darkroom";
    ctx.strokeStyle = isDark ? "rgba(26, 20, 18, 0.82)" : "rgba(68, 44, 32, 0.68)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(126, 108);
    ctx.quadraticCurveTo(114 + sway * 0.6, 146, 118 + sway, 184);
    ctx.stroke();

    // 2. Environmental rim/cheek light spill (ZnS emerald, cloud-chamber mist blue, or solar gold)
    if (lightSpillColor !== "none" && lightSpillIntensity > 0.03) {
      const gx = spec.eyeLeft ? spec.eyeLeft[0] + 34 : 250;
      const gy = spec.eyeLeft ? spec.eyeLeft[1] + 28 : 205;
      const grad = ctx.createRadialGradient(gx, gy, 8, gx, gy, 130);
      if (lightSpillColor === "emerald") {
        grad.addColorStop(0, `rgba(110, 231, 183, ${(lightSpillIntensity * 0.4).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(52, 211, 153, ${(lightSpillIntensity * 0.15).toFixed(3)})`);
        grad.addColorStop(1, "rgba(16, 185, 129, 0)");
      } else if (lightSpillColor === "mist-blue") {
        grad.addColorStop(0, `rgba(224, 242, 254, ${(lightSpillIntensity * 0.38).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(125, 211, 252, ${(lightSpillIntensity * 0.15).toFixed(3)})`);
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      } else {
        grad.addColorStop(0, `rgba(254, 240, 138, ${(lightSpillIntensity * 0.42).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(251, 191, 36, ${(lightSpillIntensity * 0.16).toFixed(3)})`);
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, 130, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Calibrated eyelid blink
    if (blink > 0.02 && spec.eyeLeft) {
      const skinColor = isDark ? "#C38355" : "#DDA176";
      const lashColor = "#1F1511";
      const eyes: Array<{cx: number; cy: number; rx: number; ry: number}> = [
        {cx: spec.eyeLeft[0], cy: spec.eyeLeft[1], rx: isDark ? 22 : 16, ry: isDark ? 14 : 10},
      ];
      if (spec.eyeRight) {
        eyes.push({
          cx: spec.eyeRight[0],
          cy: spec.eyeRight[1],
          rx: isDark ? 17 : 13,
          ry: isDark ? 13 : 9,
        });
      }
      for (const e of eyes) {
        const lidH = e.ry * blink;
        const lidCy = e.cy - e.ry * (1 - blink) * 0.42;
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.ellipse(e.cx, lidCy, e.rx, Math.max(2.5, lidH), 0.03, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = lashColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(e.cx - e.rx, lidCy + lidH * 0.52);
        ctx.quadraticCurveTo(e.cx, lidCy + lidH * 0.92, e.cx + e.rx, lidCy + lidH * 0.45);
        ctx.stroke();
      }
    }
    ctx.restore();
  }, [f, spec, blink, lightSpillColor, lightSpillIntensity]);

  const flipScale = flipX ? -1 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + breathY,
        width: spec.canvasW * scale,
        height: spec.canvasH * scale,
        opacity,
        transformOrigin: "50% 72%",
        transform: `scaleX(${flipScale}) rotate(${tiltDeg.toFixed(2)}deg)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          width: spec.canvasW,
          height: spec.canvasH,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <Img
          src={staticFile(spec.sprite)}
          style={{position: "absolute", inset: 0, width: spec.canvasW, height: spec.canvasH}}
        />

        {spec.mouthX !== undefined &&
          spec.mouthY !== undefined &&
          spec.mouthW !== undefined &&
          spec.mouthH !== undefined &&
          spec.palette !== undefined && (
            <Img
              src={staticFile(
                resolveVisemeSprite(
                  spec.palette,
                  viseme,
                  Boolean(spec.defaultSmileWhenSilent),
                  pose === "ecu-startle" && f < 16
                )
              )}
              style={{
                position: "absolute",
                left: spec.mouthX - spec.mouthW / 2,
                top: spec.mouthY - spec.mouthH / 2,
                width: spec.mouthW,
                height: spec.mouthH,
                transformOrigin: "50% 18%",
                transform: `rotate(${spec.mouthDeg ?? 0}deg) scaleY(${mouthScaleY.toFixed(3)})`,
              }}
            />
          )}

        {blink < 0.55 && spec.eyeLeft && (
          <div
            style={{
              position: "absolute",
              left: spec.eyeLeft[0] - 2,
              top: spec.eyeLeft[1] - 4,
              width: 4.5,
              height: 4.5,
              borderRadius: "50%",
              backgroundColor: "rgba(255, 250, 238, 0.92)",
            }}
          />
        )}
        {blink < 0.55 && spec.eyeRight && (
          <div
            style={{
              position: "absolute",
              left: spec.eyeRight[0] - 2,
              top: spec.eyeRight[1] - 4,
              width: 4.2,
              height: 4.2,
              borderRadius: "50%",
              backgroundColor: "rgba(255, 250, 238, 0.9)",
            }}
          />
        )}

        <canvas
          ref={fxCanvasRef}
          width={spec.canvasW}
          height={spec.canvasH}
          style={{position: "absolute", inset: 0, width: spec.canvasW, height: spec.canvasH}}
        />
      </div>
    </div>
  );
};

// ============================================================================
// 3. BÀI 22 MASTER ALPHA RIG (DUAL-MODE YOUTH <-> 2p+2n NUCLEON CLUSTER)
// ============================================================================
export interface Bai22AlphaRigProps {
  readonly pose: AlphaPoseId;
  readonly localFrame: number;
  readonly centerX: number;
  readonly centerY: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly viseme?: VisemeCode;
  readonly energy?: number;
  readonly morphToNucleons?: number;
  readonly opacity?: number;
}

export const Bai22AlphaRig: React.FC<Bai22AlphaRigProps> = ({
  pose,
  localFrame: f,
  centerX,
  centerY,
  scale = 0.82,
  flipX = false,
  viseme = "rest",
  energy = 0,
  morphToNucleons = 0,
  opacity = 1,
}) => {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = ALPHA_POSE_REGISTRY[pose];
  const morph = clamp01(morphToNucleons);

  const hoverY = Math.sin(f * 0.22) * (1 - morph * 0.6) * 7.0;
  const cy = centerY + hoverY;
  const speechPulse = viseme !== "rest" ? 1 + clamp01(energy) * 0.032 : 1;
  const mouthScaleY =
    viseme === "a" || viseme === "o" || viseme === "e"
      ? 0.92 + clamp01(energy) * 0.16
      : pose === "shock" && viseme === "rest"
        ? 0.72
        : 1.0;

  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);

    const auraR = 108 * scale + clamp01(energy) * 20;
    const aura = ctx.createRadialGradient(centerX, cy, 8, centerX, cy, auraR);
    aura.addColorStop(0, `rgba(255, 236, 158, ${(0.48 * opacity).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(245, 158, 11, ${(0.18 * opacity).toFixed(3)})`);
    aura.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(centerX, cy, auraR, 0, Math.PI * 2);
    ctx.fill();

    if (morph < 0.9) {
      const dir = flipX ? 1 : -1;
      const ribAlpha = (1 - morph) * 0.62 * opacity;
      ctx.save();
      ctx.lineCap = "round";
      for (let r = 0; r < 2; r++) {
        const sx = centerX + dir * 42 * scale;
        const sy = cy - 52 * scale + r * 14;
        const len = 95 * scale;
        const w1 = Math.sin(f * 0.36 + r * 1.3) * 14;
        const w2 = Math.cos(f * 0.3 + r) * 18;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(
          sx + dir * len * 0.4,
          sy + w1,
          sx + dir * len * 0.75,
          sy + w2,
          sx + dir * len,
          sy + w1 * 0.7
        );
        ctx.strokeStyle =
          r === 0 ? `rgba(251, 191, 36, ${ribAlpha})` : `rgba(254, 240, 138, ${ribAlpha * 0.8})`;
        ctx.lineWidth = 6 - r * 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (morph > 0.02) {
      ctx.save();
      ctx.translate(centerX, cy);
      ctx.globalAlpha = morph * opacity;
      const rot = f * 0.12;
      const rNuc = 22 * (0.75 + 0.25 * morph);
      const spread = rNuc * 0.76;
      const nucleons: Array<{kind: "p" | "n"; a: number; z: number}> = [
        {kind: "p", a: rot + 0, z: Math.sin(rot)},
        {kind: "n", a: rot + Math.PI * 0.5, z: Math.cos(rot)},
        {kind: "p", a: rot + Math.PI, z: -Math.sin(rot)},
        {kind: "n", a: rot + Math.PI * 1.5, z: -Math.cos(rot)},
      ];
      nucleons.sort((u, v) => u.z - v.z);
      for (const n of nucleons) {
        const nx = Math.cos(n.a) * spread;
        const ny = Math.sin(n.a) * spread * 0.72;
        const g = ctx.createRadialGradient(nx - 5, ny - 5, 2, nx, ny, rNuc);
        if (n.kind === "p") {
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
        ctx.arc(nx, ny, rNuc, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.82)";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        if (n.kind === "p") {
          ctx.fillStyle = "#FFFBEB";
          ctx.font = `700 ${Math.round(rNuc * 0.88)}px Georgia, serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+", nx, ny + 0.5);
        }
      }
      ctx.restore();
    }
  }, [f, centerX, cy, scale, flipX, energy, morph, opacity]);

  const charOpacity = (1 - morph) * opacity;
  const flipScale = flipX ? -1 : 1;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={fxCanvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />

      {charOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: centerX - (spec.canvasW * scale) / 2,
            top: cy - (spec.canvasH * scale) / 2,
            width: spec.canvasW * scale,
            height: spec.canvasH * scale,
            opacity: charOpacity,
            transformOrigin: "center center",
            transform: `scale(${(flipScale * speechPulse).toFixed(3)}, ${speechPulse.toFixed(3)})`,
          }}
        >
          <div
            style={{
              position: "relative",
              width: spec.canvasW,
              height: spec.canvasH,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <Img
              src={staticFile(spec.sprite)}
              style={{position: "absolute", inset: 0, width: spec.canvasW, height: spec.canvasH}}
            />
            {spec.mouthX !== undefined &&
              spec.mouthY !== undefined &&
              spec.mouthW !== undefined &&
              spec.mouthH !== undefined &&
              spec.palette !== undefined && (
                <Img
                  src={staticFile(
                    resolveVisemeSprite(
                      spec.palette,
                      viseme,
                      Boolean(spec.defaultSmileWhenSilent),
                      pose === "shock"
                    )
                  )}
                  style={{
                    position: "absolute",
                    left: spec.mouthX - spec.mouthW / 2,
                    top: spec.mouthY - spec.mouthH / 2,
                    width: spec.mouthW,
                    height: spec.mouthH,
                    transformOrigin: "50% 18%",
                    transform: `rotate(${spec.mouthDeg ?? 0}deg) scaleY(${mouthScaleY.toFixed(3)})`,
                  }}
                />
              )}
          </div>
        </div>
      )}
    </div>
  );
};
