import React, {useEffect, useRef} from "react";
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {STUDIO_FONTS} from "../../../studio";

export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

// ============================================================================
// 1. COLD-PRESS PAPER GRAIN & THEATRICAL VIGNETTE FINISH
// ============================================================================
export const PaperGrainAndVignette: React.FC<{
  readonly grainOpacity?: number;
  readonly vignetteStrength?: number;
  readonly tone?: "warm" | "darkroom" | "cosmos";
}> = ({grainOpacity = 0.12, vignetteStrength = 0.36, tone = "warm"}) => {
  const edge =
    tone === "warm"
      ? `rgba(22, 14, 8, ${vignetteStrength.toFixed(3)})`
      : tone === "darkroom"
        ? `rgba(4, 7, 14, ${vignetteStrength.toFixed(3)})`
        : `rgba(3, 8, 18, ${vignetteStrength.toFixed(3)})`;

  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      <Img
        src={staticFile("art/bai22/character-sprites/paper-grain-1080p.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: 1920,
          height: 1080,
          opacity: grainOpacity,
          mixBlendMode: "soft-light",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, ${edge} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// 2. SUNBEAM & GOLDEN TYNDALL DUST MOTES CANVAS (CONCEPT A1 LAB)
// ============================================================================
export const SunbeamDustCanvas: React.FC<{
  readonly intensity?: number;
  readonly dustCount?: number;
}> = ({intensity = 0.9, dustCount = 48}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const t = frame / fps;
    ctx.clearRect(0, 0, 1920, 1080);

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const shafts = [
      {topX: 60, topW: 110, botX: 820, botW: 250, alpha: 0.13, phase: 0.3},
      {topX: 165, topW: 135, botX: 1050, botW: 310, alpha: 0.16, phase: 1.6},
      {topX: 290, topW: 95, botX: 1260, botW: 230, alpha: 0.11, phase: 2.9},
    ];
    for (const s of shafts) {
      const a = s.alpha * (0.86 + 0.14 * Math.sin(t * 0.9 + s.phase)) * intensity;
      const sway = Math.sin(t * 0.4 + s.phase) * 12;
      const g = ctx.createLinearGradient(s.topX, 0, s.botX + sway, 1080);
      g.addColorStop(0, `rgba(255, 243, 204, ${(a * 1.25).toFixed(4)})`);
      g.addColorStop(0.5, `rgba(255, 216, 140, ${(a * 0.85).toFixed(4)})`);
      g.addColorStop(1, "rgba(244, 184, 96, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(s.topX, 0);
      ctx.lineTo(s.topX + s.topW, 0);
      ctx.lineTo(s.botX + sway + s.botW, 1080);
      ctx.lineTo(s.botX + sway, 1080);
      ctx.closePath();
      ctx.fill();
    }

    const rng = mulberry32(220101);
    for (let i = 0; i < dustCount; i++) {
      const ox = 80 + rng() * 1760;
      const oy = 60 + rng() * 940;
      const r = rng() > 0.8 ? 3.2 + rng() * 2.8 : 1.1 + rng() * 1.6;
      const vx = (rng() - 0.35) * 12;
      const vy = -4 - rng() * 7;
      const ph = rng() * Math.PI * 2;
      const px = (((ox + vx * t + Math.sin(t * 0.6 + ph) * 14) % 1840) + 1840) % 1840 + 40;
      const py = (((oy + vy * t + Math.cos(t * 0.5 + ph) * 10) % 980) + 980) % 980 + 40;
      const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.1 + ph));
      const op = clamp01(0.45 * tw * intensity);
      ctx.fillStyle = `rgba(255, 246, 214, ${op.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }, [frame, fps, intensity, dustCount]);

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
// 3. CUSTOM GOUACHE PLATE PARALLAX STAGE (SUPPORTS ALL 3 SERIES CONCEPTS)
// ============================================================================
export const Bai22GouachePlateStage: React.FC<{
  readonly plateSrc: string;
  readonly panX?: number;
  readonly panY?: number;
  readonly zoom?: number;
  readonly sunbeams?: boolean;
  readonly sunbeamIntensity?: number;
  readonly tone?: "warm" | "darkroom" | "cosmos";
  readonly dimOverlay?: number;
  readonly scaleNoteText?: string;
  readonly children?: React.ReactNode;
}> = ({
  plateSrc,
  panX = 0,
  panY = 0,
  zoom = 1.02,
  sunbeams = false,
  sunbeamIntensity = 0.9,
  tone = "warm",
  dimOverlay = 0,
  scaleNoteText,
  children,
}) => {
  return (
    <AbsoluteFill style={{overflow: "hidden", backgroundColor: "#0B101B"}}>
      {/* Background 0.62x parallax plane */}
      <div
        style={{
          position: "absolute",
          inset: -70,
          transformOrigin: "50% 52%",
          transform: `translate(${(-panX * 0.62).toFixed(2)}px, ${(-panY * 0.62).toFixed(2)}px) scale(${(zoom * 1.05).toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile(plateSrc)}
          style={{width: "100%", height: "100%", objectFit: "cover"}}
        />
      </div>

      {dimOverlay > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(6, 11, 22, ${clamp01(dimOverlay).toFixed(3)})`,
            pointerEvents: "none",
          }}
        />
      )}

      {sunbeams && <SunbeamDustCanvas intensity={sunbeamIntensity} />}

      {/* Midground 1.0x character & physics plane */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 54%",
          transform: `translate(${(-panX).toFixed(2)}px, ${(-panY).toFixed(2)}px) scale(${zoom.toFixed(4)})`,
        }}
      >
        {children}
      </div>

      <PaperGrainAndVignette tone={tone} />

      {scaleNoteText && (
        <div
          style={{
            position: "absolute",
            right: 42,
            bottom: 18,
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(226, 232, 240, 0.78)",
            textShadow: "0 1px 4px rgba(0,0,0,0.9)",
            pointerEvents: "none",
          }}
        >
          {scaleNoteText}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// 4. DARKROOM CHIAROSCURO STAGE (FOR BLACKETT CLOUD CHAMBER & Y-TRACK EUREKA)
// ============================================================================
export const Bai22DarkroomStage: React.FC<{
  readonly plateSrc?: string;
  readonly panX?: number;
  readonly panY?: number;
  readonly zoom?: number;
  readonly sideBeamIntensity?: number;
  readonly scaleNoteText?: string;
  readonly children?: React.ReactNode;
}> = ({
  plateSrc = "art/bai22/plates/bg-1925-blackett-cloud-chamber-lab.jpg",
  panX = 0,
  panY = 0,
  zoom = 1.02,
  sideBeamIntensity = 0.75,
  scaleNoteText,
  children,
}) => {
  return (
    <AbsoluteFill style={{overflow: "hidden", backgroundColor: "#060911"}}>
      <div
        style={{
          position: "absolute",
          inset: -65,
          transformOrigin: "50% 50%",
          transform: `translate(${(-panX * 0.58).toFixed(2)}px, ${(-panY * 0.58).toFixed(2)}px) scale(${(zoom * 1.05).toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile(plateSrc)}
          style={{width: "100%", height: "100%", objectFit: "cover", opacity: 0.68}}
        />
      </div>

      {/* Focused side illumination beam typical of Wilson/Blackett cloud chambers */}
      {sideBeamIntensity > 0.02 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(96deg, rgba(254, 243, 199, ${(0.14 * sideBeamIntensity).toFixed(3)}) 0%, rgba(186, 230, 253, ${(0.08 * sideBeamIntensity).toFixed(3)}) 48%, rgba(6, 9, 17, 0.55) 100%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 54%",
          transform: `translate(${(-panX).toFixed(2)}px, ${(-panY).toFixed(2)}px) scale(${zoom.toFixed(4)})`,
        }}
      >
        {children}
      </div>

      <PaperGrainAndVignette tone="darkroom" vignetteStrength={0.48} />

      {scaleNoteText && (
        <div
          style={{
            position: "absolute",
            right: 42,
            bottom: 18,
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(203, 213, 225, 0.78)",
            textShadow: "0 1px 4px rgba(0,0,0,0.92)",
            pointerEvents: "none",
          }}
        >
          {scaleNoteText}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// 5. SUBATOMIC ATMOSPHERIC PASTEL COSMOS STAGE (CONCEPT A3)
// ============================================================================
export const Bai22SubatomicStage: React.FC<{
  readonly panX?: number;
  readonly panY?: number;
  readonly zoom?: number;
  readonly veilCentralAtom?: boolean;
  readonly scaleNoteText?: string;
  readonly children?: React.ReactNode;
}> = ({
  panX = 0,
  panY = 0,
  zoom = 1.02,
  veilCentralAtom = true,
  scaleNoteText,
  children,
}) => {
  return (
    <AbsoluteFill style={{overflow: "hidden", backgroundColor: "#050C1A"}}>
      <div
        style={{
          position: "absolute",
          inset: -80,
          transformOrigin: "50% 50%",
          transform: `translate(${(-panX * 0.55).toFixed(2)}px, ${(-panY * 0.55).toFixed(2)}px) scale(${(zoom * 1.06).toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile("art/bai22/master-backgrounds/gold-foil-subatomic-master-bg.jpg")}
          style={{width: "100%", height: "100%", objectFit: "cover"}}
        />
      </div>

      {veilCentralAtom && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 63% 50%, rgba(7, 17, 34, 0.88) 0%, rgba(7, 17, 34, 0.62) 34%, rgba(5, 12, 26, 0.42) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 52%",
          transform: `translate(${(-panX).toFixed(2)}px, ${(-panY).toFixed(2)}px) scale(${zoom.toFixed(4)})`,
        }}
      >
        {children}
      </div>

      <PaperGrainAndVignette tone="cosmos" vignetteStrength={0.42} />

      {scaleNoteText && (
        <div
          style={{
            position: "absolute",
            right: 42,
            bottom: 18,
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 15,
            fontStyle: "italic",
            color: "rgba(203, 213, 225, 0.82)",
            textShadow: "0 1px 4px rgba(0,0,0,0.92)",
            pointerEvents: "none",
          }}
        >
          {scaleNoteText}
        </div>
      )}
    </AbsoluteFill>
  );
};
