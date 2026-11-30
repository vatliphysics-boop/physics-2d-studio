import React, { useEffect, useRef } from "react";
import {
  AbsoluteFill,
  Img,
   staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ParallaxPlane, STUDIO_FONTS } from "../../studio";

// ============================================================================
// DETERMINISTIC SEEDED PRNG (ZERO Math.random())
// ============================================================================

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

// ============================================================================
// SHARED CAMERA & OPTICAL PAPER GRAIN PRIMITIVES
// ============================================================================

export type StageCameraManualProps = {
  /** Dịch máy quay ngang thủ công (px) nếu không bọc ngoài bởi CameraRig2D */
  readonly panX?: number;
  /** Dịch máy quay dọc thủ công (px) nếu không bọc ngoài bởi CameraRig2D */
  readonly panY?: number;
  /** Độ phóng đại ống kính thủ công (1 = mặc định) nếu không bọc ngoài bởi CameraRig2D */
  readonly zoom?: number;
  /** Góc nghiêng máy nhẹ thủ công (độ) */
  readonly rollDeg?: number;
};

const StageParallaxLayer: React.FC<{
  readonly depth: number;
  readonly blurPx?: number;
  readonly panX?: number;
  readonly panY?: number;
  readonly zoom?: number;
  readonly rollDeg?: number;
  readonly children: React.ReactNode;
}> = ({
  depth,
  blurPx = 0,
  panX = 0,
  panY = 0,
  zoom = 1,
  rollDeg = 0,
  children,
}) => {
  const hasManualTransform =
    panX !== 0 || panY !== 0 || zoom !== 1 || rollDeg !== 0;

  if (!hasManualTransform) {
    return (
      <ParallaxPlane depth={depth} blurPx={blurPx}>
        {children}
      </ParallaxPlane>
    );
  }

  const tx = -panX * depth;
  const ty = -panY * depth;
  const layerScale = 1 + (zoom - 1) * (0.35 + 0.65 * depth);
  const rot = rollDeg * depth;

  return (
    <ParallaxPlane depth={depth} blurPx={blurPx}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 54%",
          translate: `${tx.toFixed(2)}px ${ty.toFixed(2)}px`,
          scale: `${layerScale.toFixed(4)}`,
          rotate: `${rot.toFixed(3)}deg`,
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </ParallaxPlane>
  );
};

const ColdPressPaperGrainFinish: React.FC<{
  readonly filterId: string;
  readonly tone?: "warm-gouache" | "pastel-cosmos" | "cold-darkroom";
  readonly grainOpacity?: number;
  readonly vignetteOpacity?: number;
}> = ({
  tone = "warm-gouache",
  grainOpacity = 0.13,
  vignetteOpacity = 0.34,
}) => {
  const tintColor =
    tone === "warm-gouache"
      ? "rgba(246, 229, 196, 0.05)"
      : tone === "pastel-cosmos"
        ? "rgba(182, 214, 232, 0.035)"
        : "rgba(176, 194, 218, 0.045)";

  const vignetteEdge =
    tone === "warm-gouache"
      ? `rgba(24, 16, 10, ${vignetteOpacity.toFixed(3)})`
      : tone === "pastel-cosmos"
        ? `rgba(3, 7, 16, ${vignetteOpacity.toFixed(3)})`
        : `rgba(5, 8, 15, ${vignetteOpacity.toFixed(3)})`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img
        src={staticFile("art-direction/phase-c-sprites/paper-grain-1080p.jpg")}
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
          backgroundColor: tintColor,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, ${vignetteEdge} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// 1. SUNLIT LAB PARALLAX STAGE & SUNBEAM ATMOSPHERE CANVAS (SHOT 1 & SHOT 2)
// ============================================================================

export type SunbeamAtmosphereCanvasProps = {
  readonly variant?: "wide-establishing" | "ots-workbench";
  readonly intensity?: number;
  readonly dustDensity?: number;
};

export const SunbeamAtmosphereCanvas: React.FC<SunbeamAtmosphereCanvasProps> = ({
  variant = "wide-establishing",
  intensity = 1,
  dustDensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const canvasW = 2280;
  const canvasH = 1280;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    if (variant === "wide-establishing") {
      // 5 dải nắng xiên Tyndall chiếu qua cửa chớp gỗ bên trái xuống sàn & bàn thí nghiệm
      const shafts = [
        { topX: 110, topW: 105, botX: 980, botW: 265, baseAlpha: 0.14, phase: 0.2 },
        { topX: 205, topW: 138, botX: 1185, botW: 320, baseAlpha: 0.18, phase: 1.4 },
        { topX: 318, topW: 96, botX: 1355, botW: 235, baseAlpha: 0.13, phase: 2.7 },
        { topX: 392, topW: 122, botX: 1545, botW: 290, baseAlpha: 0.15, phase: 3.9 },
        { topX: 485, topW: 78, botX: 1685, botW: 195, baseAlpha: 0.09, phase: 5.1 },
      ];

      for (const s of shafts) {
        const breathe = 0.84 + 0.16 * Math.sin(t * 0.95 + s.phase);
        const swayBot = Math.sin(t * 0.42 + s.phase) * 14;
        const alpha = s.baseAlpha * breathe * intensity;

        const grad = ctx.createLinearGradient(
          s.topX + s.topW * 0.5,
          40,
          s.botX + swayBot + s.botW * 0.5,
          canvasH - 40,
        );
        grad.addColorStop(0, `rgba(255, 241, 198, ${(alpha * 1.28).toFixed(4)})`);
        grad.addColorStop(0.38, `rgba(255, 219, 142, ${(alpha * 0.95).toFixed(4)})`);
        grad.addColorStop(0.78, `rgba(244, 184, 96, ${(alpha * 0.42).toFixed(4)})`);
        grad.addColorStop(1, "rgba(244, 184, 96, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(s.topX, 20);
        ctx.lineTo(s.topX + s.topW, 20);
        ctx.lineTo(s.botX + swayBot + s.botW, canvasH);
        ctx.lineTo(s.botX + swayBot, canvasH);
        ctx.closePath();
        ctx.fill();
      }

      // Quầng nắng ấm lan nhẹ nơi khung cửa chớp gỗ
      const windowBloom = ctx.createRadialGradient(255, 290, 24, 255, 290, 560);
      const winPulse = (0.18 + 0.03 * Math.sin(t * 1.1)) * intensity;
      windowBloom.addColorStop(0, `rgba(255, 245, 214, ${winPulse.toFixed(4)})`);
      windowBloom.addColorStop(0.5, `rgba(255, 206, 122, ${(winPulse * 0.48).toFixed(4)})`);
      windowBloom.addColorStop(1, "rgba(255, 192, 102, 0)");
      ctx.fillStyle = windowBloom;
      ctx.fillRect(0, 0, 960, 920);
    } else {
      // Variant "ots-workbench": nắng chiều dịu xiên từ phải-trên qua vai Linh & mặt bàn gỗ sồi
      const otsShafts = [
        { x0: 1420, y0: -20, x1: 310, y1: 880, w0: 190, w1: 340, alpha: 0.13, phase: 0.6 },
        { x0: 1710, y0: 40, x1: 580, y1: 980, w0: 230, w1: 390, alpha: 0.16, phase: 2.1 },
        { x0: 1980, y0: 140, x1: 910, y1: 1090, w0: 170, w1: 280, alpha: 0.11, phase: 3.8 },
      ];

      for (const s of otsShafts) {
        const breathe = 0.85 + 0.15 * Math.sin(t * 0.85 + s.phase);
        const alpha = s.alpha * breathe * intensity;
        const grad = ctx.createLinearGradient(s.x0, s.y0, s.x1, s.y1);
        grad.addColorStop(0, `rgba(255, 243, 206, ${(alpha * 1.15).toFixed(4)})`);
        grad.addColorStop(0.55, `rgba(255, 216, 146, ${(alpha * 0.72).toFixed(4)})`);
        grad.addColorStop(1, "rgba(246, 189, 106, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(s.x0, s.y0);
        ctx.lineTo(s.x0 + s.w0, s.y0);
        ctx.lineTo(s.x1 + s.w1, s.y1);
        ctx.lineTo(s.x1, s.y1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Hạt bụi vàng lơ lửng (Seeded deterministic golden Tyndall dust motes)
    const rng = mulberry32(variant === "wide-establishing" ? 210101 : 210202);
    const moteCount = Math.round(56 * clamp01(dustDensity));

    for (let i = 0; i < moteCount; i++) {
      const originX = 140 + rng() * (canvasW - 340);
      const originY = 95 + rng() * (canvasH - 250);
      const isBokeh = rng() > 0.78;
      const radius = isBokeh ? 3.4 + rng() * 3.8 : 1.05 + rng() * 1.95;
      const driftVx = (rng() - 0.36) * 14;
      const driftVy = -4.5 - rng() * 8.5;
      const waveAmpX = 10 + rng() * 22;
      const waveAmpY = 7 + rng() * 16;
      const freq = 0.45 + rng() * 0.65;
      const phase = rng() * Math.PI * 2;

      const rawX =
        originX + driftVx * t + Math.sin(t * freq + phase) * waveAmpX;
      const rawY =
        originY + driftVy * t + Math.cos(t * (freq * 0.84) + phase) * waveAmpY;

      const px = ((rawX - 80) % (canvasW - 160) + (canvasW - 160)) % (canvasW - 160) + 80;
      const py = ((rawY - 60) % (canvasH - 140) + (canvasH - 140)) % (canvasH - 140) + 60;

      // Cường độ tán xạ Tyndall tăng mạnh khi hạt bụi đi qua luồng tia nắng
      let beamFactor = 0.35;
      if (variant === "wide-establishing") {
        const expectedBeamCenter = 260 + (py / canvasH) * 1160;
        const distFromBeam = Math.abs(px - expectedBeamCenter);
        beamFactor = distFromBeam < 420 ? 1 - (distFromBeam / 420) * 0.68 : 0.24;
      } else {
        const expectedOtsCenter = 1580 - (py / canvasH) * 920;
        const distFromBeam = Math.abs(px - expectedOtsCenter);
        beamFactor = distFromBeam < 480 ? 1 - (distFromBeam / 480) * 0.62 : 0.28;
      }

      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.15 + phase * 1.7));
      const baseOpacity = isBokeh ? 0.18 : 0.64;
      const alpha = clamp01(baseOpacity * beamFactor * twinkle * intensity);

      if (isBokeh) {
        const bokehGrad = ctx.createRadialGradient(px, py, 0, px, py, radius * 2.1);
        bokehGrad.addColorStop(0, `rgba(255, 245, 208, ${alpha.toFixed(4)})`);
        bokehGrad.addColorStop(0.55, `rgba(255, 214, 132, ${(alpha * 0.52).toFixed(4)})`);
        bokehGrad.addColorStop(1, "rgba(255, 204, 112, 0)");
        ctx.fillStyle = bokehGrad;
        ctx.beginPath();
        ctx.arc(px, py, radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 247, 218, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }, [frame, fps, variant, intensity, dustDensity]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasW}
      height={canvasH}
      style={{
        position: "absolute",
        left: -180,
        top: -100,
        width: canvasW,
        height: canvasH,
        pointerEvents: "none",
      }}
    />
  );
};

// Ánh kim lá vàng Au rung sáng trực tiếp bên trong buồng chân không Rutherford tiền cảnh OTS
const OtsGoldFoilGlintCanvas: React.FC<{
  readonly glintIntensity: number;
}> = ({ glintIntensity }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, 520, 520);

    // Tọa độ lá vàng bên trong canvas cục bộ 520x520 (neo tại vùng buồng chân không phải)
    const cx = 258;
    const cy = 248;
    const foilW = 114;
    const foilH = 158;

    ctx.save();

    // Hào quang phản xạ vàng ấm dịu quanh lá Au mỏng
    const shimmer = 0.78 + 0.22 * Math.sin(t * 2.6);
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 148);
    halo.addColorStop(
      0,
      `rgba(255, 236, 162, ${(0.34 * shimmer * glintIntensity).toFixed(4)})`,
    );
    halo.addColorStop(
      0.5,
      `rgba(245, 188, 66, ${(0.16 * shimmer * glintIntensity).toFixed(4)})`,
    );
    halo.addColorStop(1, "rgba(245, 188, 66, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 148, 0, Math.PI * 2);
    ctx.fill();

    // Thân lá vàng Au cực mỏng hơi gợn ánh kim khi nắng chiếu qua
    const swayBottom = Math.sin(t * 1.9) * 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - foilW * 0.5, cy - foilH * 0.5);
    ctx.lineTo(cx + foilW * 0.5, cy - foilH * 0.5 + 2);
    ctx.quadraticCurveTo(
      cx + foilW * 0.52 + swayBottom * 0.5,
      cy,
      cx + foilW * 0.48 + swayBottom,
      cy + foilH * 0.5,
    );
    ctx.lineTo(cx - foilW * 0.5 + swayBottom * 0.7, cy + foilH * 0.5 - 3);
    ctx.quadraticCurveTo(
      cx - foilW * 0.48,
      cy,
      cx - foilW * 0.5,
      cy - foilH * 0.5,
    );
    ctx.closePath();

    const sweepPos = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.75));
    const foilGrad = ctx.createLinearGradient(
      cx - foilW * 0.65,
      cy - foilH * 0.55,
      cx + foilW * 0.65,
      cy + foilH * 0.55,
    );
    foilGrad.addColorStop(0, "#B88428");
    foilGrad.addColorStop(Math.max(0.08, sweepPos - 0.18), "#E8B94F");
    foilGrad.addColorStop(sweepPos, "#FFF7CF");
    foilGrad.addColorStop(Math.min(0.92, sweepPos + 0.18), "#E2AA3B");
    foilGrad.addColorStop(1, "#9B6A1B");
    ctx.fillStyle = foilGrad;
    ctx.fill();

    ctx.strokeStyle = "rgba(92, 58, 14, 0.78)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Tia lóe specular (glint star) chạy dọc mép lá vàng
    const glintX = cx - 18 + Math.sin(t * 1.75) * 26;
    const glintY = cy - 24 + Math.cos(t * 1.35) * 32;
    const starAlpha =
      clamp01((0.52 + 0.48 * Math.sin(t * 3.4 + 0.7)) * glintIntensity);

    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = `rgba(255, 251, 228, ${starAlpha.toFixed(4)})`;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(glintX - 22, glintY);
    ctx.lineTo(glintX + 22, glintY);
    ctx.moveTo(glintX, glintY - 22);
    ctx.lineTo(glintX, glintY + 22);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 253, 240, ${starAlpha.toFixed(4)})`;
    ctx.beginPath();
    ctx.arc(glintX, glintY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, [frame, fps, glintIntensity]);

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={520}
      style={{
        position: "absolute",
        left: 1248,
        top: 256,
        width: 520,
        height: 520,
        pointerEvents: "none",
      }}
    />
  );
};

export type SunlitLabParallaxStageProps = StageCameraManualProps & {
  /** Chọn bố cục đại cảnh phòng thí nghiệm (Shot 1) hoặc cận cảnh qua vai bàn thí nghiệm (Shot 2) */
  readonly variant?: "wide-establishing" | "ots-workbench";
  /** Cường độ tia nắng Tyndall (mặc định 1.0) */
  readonly sunbeamIntensity?: number;
  /** Mật độ hạt bụi vàng lơ lửng (mặc định 1.0) */
  readonly dustDensity?: number;
  /** Cường độ ánh kim lá vàng Au trong buồng chân không tiền cảnh OTS (mặc định 1.0) */
  readonly foilGlintIntensity?: number;
  /** Khe diễn xuất nhân vật ở mặt phẳng 1.0x parallax */
  readonly children?: React.ReactNode;
};

export const SunlitLabParallaxStage: React.FC<SunlitLabParallaxStageProps> = ({
  variant = "wide-establishing",
  sunbeamIntensity = 1,
  dustDensity = 1,
  foilGlintIntensity = 1,
  panX = 0,
  panY = 0,
  zoom = 1,
  rollDeg = 0,
  children,
}) => {
  if (variant === "ots-workbench") {
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#241B13" }}>
        {/* LỚP NỀN XA (0.45x Parallax): Tủ gỗ, tường vữa ấm & dụng cụ cổ điển làm mờ chiều sâu */}
        <StageParallaxLayer
          depth={0.45}
          blurPx={2.8}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          <div
            style={{
              position: "absolute",
              left: -210,
              top: -120,
              width: 2340,
              height: 1320,
            }}
          >
            {/* Khai thác vùng tủ gỗ & tường nắng từ nền vẽ tay master, phóng lớn để tách khỏi buồng chân không */}
            <Img
              src={staticFile(
                "art-direction/phase-b-backgrounds/rutherford-lab-master-bg.jpg",
              )}
              style={{
                position: "absolute",
                left: -180,
                top: -60,
                width: 2980,
                height: 1676,
                objectFit: "cover",
                opacity: 0.42,
              }}
            />
            {/* Mảng tường vữa gouache ấm, vệt nắng xiên trên tường & kệ dụng cụ gỗ phía sau Linh */}
            <svg
              width={2340}
              height={1320}
              viewBox="0 0 2340 1320"
              style={{ position: "absolute", inset: 0 }}
            >
              <defs>
                <linearGradient id="otsPlasterWall" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9E8A6E" stopOpacity="0.88" />
                  <stop offset="48%" stopColor="#DFCFAE" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#CBB389" stopOpacity="0.94" />
                </linearGradient>
                <linearGradient id="otsWallSunPatch" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF4D2" stopOpacity="0.85" />
                  <stop offset="65%" stopColor="#F8DFA6" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#E6C68A" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="otsCabinetWood" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4A321F" />
                  <stop offset="65%" stopColor="#6A482D" />
                  <stop offset="100%" stopColor="#3B2616" />
                </linearGradient>
              </defs>

              {/* Tường vữa ấm phía sau Linh */}
              <rect x={0} y={0} width={2340} height={1320} fill="url(#otsPlasterWall)" />

              {/* Vệt nắng chiều xiên qua tường phía sau vai Linh (như SB-02) */}
              <polygon
                points="1560,0 2120,0 880,920 460,920"
                fill="url(#otsWallSunPatch)"
              />
              <polygon
                points="1960,110 2340,110 1280,980 960,980"
                fill="url(#otsWallSunPatch)"
              />

              {/* Kệ sách & tủ dụng cụ gỗ sồi bên trái hậu cảnh */}
              <rect
                x={60}
                y={40}
                width={310}
                height={720}
                fill="url(#otsCabinetWood)"
                stroke="#2C1B0E"
                strokeWidth={4}
              />
              <rect x={86} y={76} width={258} height={210} fill="#3A2718" />
              <rect x={86} y={310} width={258} height={220} fill="#352315" />
              {/* Gáy sách cổ trên kệ */}
              <rect x={102} y={108} width={34} height={176} rx={3} fill="#6E5A44" />
              <rect x={140} y={122} width={28} height={162} rx={3} fill="#7E4E38" />
              <rect x={172} y={98} width={38} height={186} rx={3} fill="#526058" />
              <rect x={216} y={118} width={32} height={166} rx={3} fill="#8B6B43" />

              {/* Bàn phụ hậu cảnh chạy ngang phía sau lưng Linh */}
              <rect
                x={40}
                y={695}
                width={1580}
                height={34}
                fill="#A97C50"
                stroke="#4A311C"
                strokeWidth={3}
              />
              <rect
                x={40}
                y={729}
                width={1580}
                height={260}
                fill="#7D5836"
                stroke="#3E2816"
                strokeWidth={3}
              />

              {/* Chai thuốc thử thủy tinh hổ phách & kính hiển vi đồng cổ trên bàn hậu cảnh trái */}
              <g transform="translate(215, 535)">
                <rect
                  x={0}
                  y={52}
                  width={54}
                  height={108}
                  rx={10}
                  fill="rgba(198, 214, 218, 0.55)"
                  stroke="#4B463D"
                  strokeWidth={2.5}
                />
                <rect x={16} y={28} width={22} height={26} rx={3} fill="#8D8577" />
              </g>
              <g transform="translate(425, 558)">
                <rect
                  x={0}
                  y={36}
                  width={56}
                  height={100}
                  rx={11}
                  fill="#8C5226"
                  stroke="#3E220E"
                  strokeWidth={2.5}
                />
                <rect x={8} y={66} width={40} height={34} fill="#E4D7BE" opacity={0.82} />
                <rect x={17} y={16} width={22} height={22} rx={3} fill="#6A3C1B" />
              </g>
              {/* Kính hiển vi đồng nhỏ trên kệ hậu cảnh */}
              <g transform="translate(310, 455)">
                <path
                  d="M20,238 L108,238 L96,222 L34,222 Z"
                  fill="#7A5D2E"
                  stroke="#382811"
                  strokeWidth={2.5}
                />
                <path
                  d="M72,222 C98,186 98,132 68,104"
                  fill="none"
                  stroke="#8C6C34"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <g transform="translate(56, 86) rotate(-24)">
                  <rect
                    x={-11}
                    y={-42}
                    width={22}
                    height={92}
                    rx={4}
                    fill="#B99246"
                    stroke="#3B2A12"
                    strokeWidth={2.5}
                  />
                </g>
              </g>
            </svg>
          </div>
        </StageParallaxLayer>

        {/* KHE DIỄN XUẤT NHÂN VẬT (1.0x Parallax): Linh nghiêng người cầm viên bi thủy tinh */}
        <StageParallaxLayer
          depth={1.0}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          {children}
        </StageParallaxLayer>

        {/* MẶT BÀN GỖ SỒI ĐẶC TRƯỚC EO LINH (1.05x Parallax) */}
        <StageParallaxLayer
          depth={1.05}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          <svg
            width={2360}
            height={420}
            viewBox="0 0 2360 420"
            style={{
              position: "absolute",
              left: -220,
              top: 788,
              pointerEvents: "none",
            }}
          >
            <defs>
              <linearGradient id="oakTableSurface" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C99660" />
                <stop offset="28%" stopColor="#B37D49" />
                <stop offset="72%" stopColor="#8F5E32" />
                <stop offset="100%" stopColor="#5D3B1D" />
              </linearGradient>
              <linearGradient id="oakTableEdge" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4F3117" />
                <stop offset="45%" stopColor="#754A25" />
                <stop offset="100%" stopColor="#3E2510" />
              </linearGradient>
            </defs>

            {/* Bóng đổ êm dưới khuỷu tay trên mặt bàn gỗ */}
            <ellipse
              cx={790}
              cy={34}
              rx={380}
              ry={26}
              fill="rgba(38, 22, 10, 0.28)"
            />

            {/* Mặt bàn gỗ sồi nguyên tấm có vân gỗ vẽ tay */}
            <polygon
              points="0,28 2360,12 2360,178 0,192"
              fill="url(#oakTableSurface)"
              stroke="#3B2310"
              strokeWidth={3.5}
            />
            {/* Chỉ sáng nắng chiều trên mép bàn */}
            <line
              x1={0}
              y1={31}
              x2={2360}
              y2={15}
              stroke="rgba(255, 235, 192, 0.52)"
              strokeWidth={3}
            />
            {/* Đường vân gỗ sồi mảnh */}
            <path
              d="M90,68 Q560,54 1120,66 T2210,56"
              fill="none"
              stroke="rgba(74, 43, 18, 0.34)"
              strokeWidth={2.2}
            />
            <path
              d="M180,108 Q740,94 1340,108 T2290,98"
              fill="none"
              stroke="rgba(68, 39, 15, 0.3)"
              strokeWidth={2}
            />
            <path
              d="M40,146 Q640,136 1240,144 T2180,136"
              fill="none"
              stroke="rgba(58, 32, 12, 0.36)"
              strokeWidth={2.4}
            />

            {/* Dầm cạnh bàn dày bên dưới */}
            <rect
              x={0}
              y={178}
              width={2360}
              height={242}
              fill="url(#oakTableEdge)"
              stroke="#2A170A"
              strokeWidth={3.5}
            />
          </svg>
        </StageParallaxLayer>

        {/* LUỒNG NẮNG KHÍ QUYỂN & HẠT BỤI VÀNG BAY QUA KHOẢNG GIỮA (1.14x Parallax) */}
        <StageParallaxLayer
          depth={1.14}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          <SunbeamAtmosphereCanvas
            variant="ots-workbench"
            intensity={sunbeamIntensity}
            dustDensity={dustDensity}
          />
        </StageParallaxLayer>

        {/* TIỀN CẢNH OTS BUỒNG CHÂN KHÔNG ĐỒNG & THỦY TINH RUTHERFORD (1.32x Parallax) */}
        <StageParallaxLayer
          depth={1.32}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          {/* Vỏ buồng chân không đồng thau & ống dẫn chân không làm mờ bokeh tiền cảnh nhẹ */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter: "blur(2.4px)",
              pointerEvents: "none",
            }}
          >
            <svg
              width={2240}
              height={1240}
              viewBox="0 0 2240 1240"
              style={{ position: "absolute", left: -120, top: -60 }}
            >
              <defs>
                <linearGradient id="otsBrassCap" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5D461D" />
                  <stop offset="22%" stopColor="#AA8539" />
                  <stop offset="48%" stopColor="#E6C675" />
                  <stop offset="76%" stopColor="#9A762F" />
                  <stop offset="100%" stopColor="#463313" />
                </linearGradient>
                <linearGradient id="otsGlassCylinder" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(218, 229, 228, 0.42)" />
                  <stop offset="16%" stopColor="rgba(255, 252, 240, 0.56)" />
                  <stop offset="48%" stopColor="rgba(182, 198, 196, 0.16)" />
                  <stop offset="84%" stopColor="rgba(244, 248, 245, 0.44)" />
                  <stop offset="100%" stopColor="rgba(130, 148, 146, 0.38)" />
                </linearGradient>
                <linearGradient id="otsConduitPipe" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8E8980" />
                  <stop offset="32%" stopColor="#CFC9BC" />
                  <stop offset="70%" stopColor="#5C5852" />
                  <stop offset="100%" stopColor="#2F2D2A" />
                </linearGradient>
              </defs>

              {/* Ống dẫn bơm chân không chạy ngang tiền cảnh dưới trái (đúng bố cục SB-02) */}
              <rect
                x={0}
                y={918}
                width={940}
                height={124}
                rx={12}
                fill="url(#otsConduitPipe)"
                stroke="#231E18"
                strokeWidth={4}
              />
              {/* Khớp nối đồng thau có gờ khía nối vào đáy buồng chân không */}
              <rect
                x={895}
                y={886}
                width={236}
                height={188}
                rx={18}
                fill="url(#otsBrassCap)"
                stroke="#2C200C"
                strokeWidth={4.5}
              />
              <rect
                x={1126}
                y={916}
                width={142}
                height={130}
                fill="url(#otsBrassCap)"
                stroke="#2C200C"
                strokeWidth={4}
              />

              {/* Trục giữ trung tâm bên dưới và trên lá vàng */}
              <rect
                x={1604}
                y={228}
                width={26}
                height={196}
                fill="url(#otsBrassCap)"
                stroke="#35260E"
                strokeWidth={3}
              />
              <rect
                x={1604}
                y={690}
                width={24}
                height={208}
                fill="url(#otsBrassCap)"
                stroke="#35260E"
                strokeWidth={3}
              />
              <ellipse
                cx={1616}
                cy={898}
                rx={52}
                ry={18}
                fill="url(#otsBrassCap)"
                stroke="#35260E"
                strokeWidth={3}
              />

              {/* Vòng màn huỳnh quang ZnS trên và dưới bên trong buồng thủy tinh */}
              <ellipse
                cx={1622}
                cy={398}
                rx={338}
                ry={24}
                fill="none"
                stroke="rgba(182, 198, 184, 0.72)"
                strokeWidth={18}
              />
              <ellipse
                cx={1622}
                cy={718}
                rx={338}
                ry={26}
                fill="none"
                stroke="rgba(176, 196, 180, 0.76)"
                strokeWidth={18}
              />

              {/* Thân trụ thủy tinh chịu chân không */}
              <rect
                x={1242}
                y={224}
                width={760}
                height={698}
                fill="url(#otsGlassCylinder)"
                stroke="rgba(96, 108, 104, 0.65)"
                strokeWidth={4}
              />
              {/* Vệt phản quang dọc mặt kính cong */}
              <rect
                x={1288}
                y={236}
                width={38}
                height={672}
                fill="rgba(255, 253, 244, 0.32)"
              />
              <rect
                x={1912}
                y={236}
                width={26}
                height={672}
                fill="rgba(255, 252, 238, 0.24)"
              />

              {/* Thanh kẹp ngang treo lá vàng Au */}
              <rect
                x={1534}
                y={416}
                width={168}
                height={16}
                rx={6}
                fill="url(#otsBrassCap)"
                stroke="#38280E"
                strokeWidth={2.5}
              />

              {/* Nắp đồng thau đúc phía trên cùng buồng chân không */}
              <rect
                x={1560}
                y={0}
                width={126}
                height={118}
                fill="url(#otsBrassCap)"
                stroke="#2C200C"
                strokeWidth={4}
              />
              <ellipse
                cx={1622}
                cy={156}
                rx={428}
                ry={56}
                fill="url(#otsBrassCap)"
                stroke="#2B1F0B"
                strokeWidth={4.5}
              />
              <rect
                x={1194}
                y={156}
                width={856}
                height={76}
                rx={18}
                fill="url(#otsBrassCap)"
                stroke="#2B1F0B"
                strokeWidth={4.5}
              />

              {/* Bệ đồng thau chia độ bên dưới buồng chân không */}
              <rect
                x={1202}
                y={906}
                width={840}
                height={210}
                rx={16}
                fill="url(#otsBrassCap)"
                stroke="#291D0A"
                strokeWidth={5}
              />

              {/* Cụm ống chuẩn trực / kính ngắm đồng thau nhô ra ở cực phải tiền cảnh */}
              <rect
                x={1780}
                y={476}
                width={155}
                height={186}
                rx={18}
                fill="#3E3C38"
                stroke="#1E1C19"
                strokeWidth={4}
              />
              <rect
                x={1892}
                y={404}
                width={340}
                height={338}
                rx={36}
                fill="url(#otsBrassCap)"
                stroke="#2A1D0A"
                strokeWidth={5}
              />
            </svg>
          </div>

          {/* Lá vàng Au lấp lánh ánh kim sống động bên trong buồng chân không */}
          <OtsGoldFoilGlintCanvas glintIntensity={foilGlintIntensity} />
        </StageParallaxLayer>

        {/* TIỀN CẢNH KHUNG VIỀN ĐỘ SÂU & VÂN GIẤY GOUACHE (1.35x Parallax + Optical Grain) */}
        <StageParallaxLayer
          depth={1.35}
          panX={panX}
          panY={panY}
          zoom={zoom}
          rollDeg={rollDeg}
        >
          <div
            style={{
              position: "absolute",
              inset: -80,
              pointerEvents: "none",
              boxShadow: "inset 0 0 150px rgba(26, 16, 8, 0.36)",
            }}
          />
        </StageParallaxLayer>

        <ColdPressPaperGrainFinish
          filterId="sunlitLabOtsPaper"
          tone="warm-gouache"
          grainOpacity={0.13}
          vignetteOpacity={0.28}
        />
      </AbsoluteFill>
    );
  }

  // ==========================================================================
  // VARIANT: "wide-establishing" (SHOT 1 — ĐẠI CẢNH PHÒNG THÍ NGHIỆM NẮNG CHIỀU)
  // ==========================================================================
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#1D1610" }}>
      {/* LỚP NỀN TƯỜNG, CỬA CHỚP GỖ, TỦ KÍNH & BÀN RUTHERFORD (0.55x Parallax) */}
      <StageParallaxLayer
        depth={0.55}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <div
          style={{
            position: "absolute",
            left: -170,
            top: -96,
            width: 2260,
            height: 1272,
          }}
        >
          {/* Tranh nền phòng thí nghiệm master vẽ tay dịch trái để buồng chân không đón tay Linh tại x≈920..1040 */}
          <Img
            src={staticFile(
              "art-direction/phase-b-backgrounds/rutherford-lab-master-bg.jpg",
            )}
            style={{
              position: "absolute",
              left: -340,
              top: -42,
              width: 2160,
              height: 1215,
              objectFit: "cover",
            }}
          />

          {/* Lối đi nắng ấm bên phải bàn thí nghiệm (x > 1135 trong hệ 2260, tức x > 965 trên màn hình 1920) để Linh bước tới tự nhiên */}
          <svg
            width={2260}
            height={1272}
            viewBox="0 0 2260 1272"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            <defs>
              <linearGradient id="wideRightWall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#585249" />
                <stop offset="56%" stopColor="#6D6457" />
                <stop offset="100%" stopColor="#5C5246" />
              </linearGradient>
              <linearGradient id="wideChalkboard" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2A3E36" />
                <stop offset="55%" stopColor="#31463D" />
                <stop offset="100%" stopColor="#23342D" />
              </linearGradient>
              <linearGradient id="wideFloorAisle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8F6740" />
                <stop offset="42%" stopColor="#AA7D4F" />
                <stop offset="100%" stopColor="#6B492A" />
              </linearGradient>
              <linearGradient id="wideFloorLeftBlend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6D4B2D" stopOpacity="0" />
                <stop offset="35%" stopColor="#89603A" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#634326" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="wideSunFloorPatch" x1="0" y1="0" x2="1" y2="0.2">
                <stop offset="0%" stopColor="#FFE6AE" stopOpacity="0.48" />
                <stop offset="60%" stopColor="#F5C97B" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#B8844A" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Mở rộng tường lớp học & bảng phấn xanh phía sau lối đi bên phải để kết thúc gọn đầu bàn Rutherford */}
            <rect x={1210} y={0} width={1050} height={855} fill="url(#wideRightWall)" />
            {/* Bảng xanh nối liền mạch với bảng trên plate gốc */}
            <rect
              x={1160}
              y={52}
              width={920}
              height={512}
              fill="url(#wideChalkboard)"
              stroke="#4B3421"
              strokeWidth={14}
            />
            {/* Khay để phấn bằng gỗ dưới bảng */}
            <rect
              x={1152}
              y={560}
              width={936}
              height={16}
              fill="#62442B"
              stroke="#2C1C10"
              strokeWidth={2.5}
            />
            <rect x={1560} y={553} width={44} height={7} rx={2} fill="#EAE3D2" />
            {/* Vệt phấn mờ trên bảng */}
            <path
              d="M1280,220 Q1480,185 1720,235 T1960,210"
              fill="none"
              stroke="rgba(236, 232, 220, 0.08)"
              strokeWidth={28}
              strokeLinecap="round"
            />

            {/* Len chân tường gỗ chạy dọc hành lang phải */}
            <rect
              x={1195}
              y={818}
              width={1065}
              height={42}
              fill="#5A3F27"
              stroke="#2F1E10"
              strokeWidth={2.5}
            />

            {/* Dải sàn gỗ sáng nắng trải rộng suốt lối đi của Linh và che chi tiết tiền cảnh tĩnh của plate gốc */}
            <rect x={1195} y={856} width={1065} height={416} fill="url(#wideFloorAisle)" />
            <rect x={0} y={872} width={1220} height={400} fill="url(#wideFloorLeftBlend)" />

            {/* Hồi phải của bàn thí nghiệm gỗ Rutherford kết thúc gọn tại x=1212 (tức x≈1042 trên khung 1920) */}
            <polygon
              points="1156,684 1234,698 1234,734 1156,722"
              fill="#8D6138"
              stroke="#2B1A0C"
              strokeWidth={3}
            />
            <polygon
              points="1156,722 1222,732 1222,786 1156,776"
              fill="#5D3D20"
              stroke="#28180B"
              strokeWidth={3}
            />
            {/* Chân phải phía trước & phía sau của bàn thí nghiệm Rutherford */}
            <rect
              x={1168}
              y={772}
              width={38}
              height={286}
              fill="#52351C"
              stroke="#26160A"
              strokeWidth={3}
            />
            <rect
              x={1204}
              y={758}
              width={26}
              height={236}
              fill="#3B2513"
              stroke="#211308"
              strokeWidth={2.5}
            />
            {/* Chân trái bàn Rutherford nối chạm sàn */}
            <rect
              x={476}
              y={866}
              width={42}
              height={224}
              fill="#4E321B"
              stroke="#28180B"
              strokeWidth={2.5}
            />
            <rect
              x={804}
              y={858}
              width={36}
              height={194}
              fill="#3F2714"
              stroke="#241509"
              strokeWidth={2.5}
            />

            {/* Vệt nắng cửa chớp chiếu xuống mặt sàn gỗ nơi Linh bước tới */}
            <polygon
              points="760,885 1820,885 2080,1272 920,1272"
              fill="url(#wideSunFloorPatch)"
            />

            {/* Các đường khe ván sàn gỗ phối cảnh hội tụ */}
            <g stroke="rgba(54, 32, 14, 0.4)" strokeWidth={2.2}>
              <line x1={180} y1={962} x2={2240} y2={946} />
              <line x1={120} y1={1028} x2={2250} y2={1014} />
              <line x1={60} y1={1102} x2={2260} y2={1090} />
              <line x1={0} y1={1184} x2={2260} y2={1176} />
              <line x1={820} y1={910} x2={640} y2={1272} />
              <line x1={1195} y1={865} x2={1135} y2={1272} />
              <line x1={1515} y1={865} x2={1615} y2={1272} />
              <line x1={1835} y1={865} x2={2065} y2={1272} />
            </g>
          </svg>
        </div>
      </StageParallaxLayer>

      {/* KHE DIỄN XUẤT NHÂN VẬT (1.0x Parallax): Linh bước đi tự nhiên qua mặt sàn tới bàn Rutherford */}
      <StageParallaxLayer
        depth={1.0}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        {children}
      </StageParallaxLayer>

      {/* LUỒNG TIA NẮNG VOLUMETRIC & HẠT BỤI VÀNG TYNDALL (1.12x Parallax) */}
      <StageParallaxLayer
        depth={1.12}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <SunbeamAtmosphereCanvas
          variant="wide-establishing"
          intensity={sunbeamIntensity}
          dustDensity={dustDensity}
        />
      </StageParallaxLayer>

      {/* TIỀN CẢNH GÓC BÀN THÍ NGHIỆM, BÌNH TAM GIÁC & GHẾ ĐẨU TRÔI QUA THÂN DƯỚI (1.38x Parallax) */}
      <StageParallaxLayer
        depth={1.38}
        blurPx={1.6}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <svg
          width={2440}
          height={1320}
          viewBox="0 0 2440 1320"
          style={{
            position: "absolute",
            left: -260,
            top: -120,
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient id="fgBenchDark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2A221B" />
              <stop offset="55%" stopColor="#1D1712" />
              <stop offset="100%" stopColor="#120E0B" />
            </linearGradient>
            <linearGradient id="fgGlassSilhouette" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(68, 60, 50, 0.84)" />
              <stop offset="22%" stopColor="rgba(248, 214, 152, 0.48)" />
              <stop offset="56%" stopColor="rgba(42, 38, 34, 0.66)" />
              <stop offset="88%" stopColor="rgba(226, 188, 124, 0.36)" />
              <stop offset="100%" stopColor="rgba(30, 25, 20, 0.88)" />
            </linearGradient>
            <linearGradient id="fgStoolWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C5634" />
              <stop offset="35%" stopColor="#563920" />
              <stop offset="100%" stopColor="#2C1C0E" />
            </linearGradient>
          </defs>

          {/* Cụm góc bàn thí nghiệm & bình thủy tinh tiền cảnh bên trái (1.38x trôi qua trước người Linh như SB-01) */}
          <g transform="translate(40, 560)">
            {/* Giá ống nghiệm gỗ & các ống thủy tinh */}
            <rect x={60} y={136} width={220} height={16} rx={4} fill="#2A1E15" />
            <rect x={76} y={152} width={16} height={175} fill="#221811" />
            <rect x={246} y={152} width={16} height={175} fill="#221811" />
            <rect
              x={104}
              y={54}
              width={32}
              height={246}
              rx={14}
              fill="url(#fgGlassSilhouette)"
              stroke="rgba(255, 220, 156, 0.35)"
              strokeWidth={2}
            />
            <rect
              x={162}
              y={88}
              width={28}
              height={212}
              rx={12}
              fill="url(#fgGlassSilhouette)"
              stroke="rgba(255, 220, 156, 0.3)"
              strokeWidth={1.8}
            />

            {/* Bình cầu đáy tròn cổ dài */}
            <path
              d="M236,78 L268,78 L268,184 C314,202 332,258 302,298 C286,320 218,320 202,298 C172,258 190,202 236,184 Z"
              fill="url(#fgGlassSilhouette)"
              stroke="#1B1510"
              strokeWidth={3}
            />
            <ellipse
              cx={252}
              cy={78}
              rx={20}
              ry={5}
              fill="#3A2F25"
              stroke="#1B1510"
              strokeWidth={2}
            />

            {/* Bình tam giác Erlenmeyer lớn bắt viền nắng vàng ấm */}
            <path
              d="M398,52 L452,52 L452,126 L534,302 C544,322 530,340 504,340 L346,340 C320,340 306,322 316,302 L398,126 Z"
              fill="url(#fgGlassSilhouette)"
              stroke="#19130E"
              strokeWidth={3.5}
            />
            {/* Viền highlight nắng cửa sổ dọc thân bình tam giác */}
            <path
              d="M444,68 L444,128 L516,296"
              fill="none"
              stroke="rgba(255, 229, 170, 0.55)"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <ellipse
              cx={425}
              cy={52}
              rx={31}
              ry={7}
              fill="#46382B"
              stroke="#19130E"
              strokeWidth={2.5}
            />

            {/* Mặt bàn đá đen nhám tiền cảnh trái */}
            <polygon
              points="0,296 635,282 840,425 0,468"
              fill="url(#fgBenchDark)"
              stroke="#0F0B08"
              strokeWidth={4}
            />
            {/* Chỉ sáng ấm hắt trên gờ bàn tiền cảnh */}
            <line
              x1={632}
              y1={284}
              x2={836}
              y2={424}
              stroke="rgba(236, 186, 112, 0.38)"
              strokeWidth={3.5}
            />
            <polygon points="0,468 840,425 840,760 0,760" fill="#120E0A" />
          </g>

          {/* Ghế đẩu gỗ & cạnh bàn phụ tiền cảnh phải-dưới tạo hành lang chiều sâu hai bên (như SB-01) */}
          <g transform="translate(1745, 920)">
            {/* Bàn gỗ cạnh phải */}
            <polygon
              points="210,-168 695,-190 695,-96 250,-56"
              fill="url(#fgStoolWood)"
              stroke="#221409"
              strokeWidth={3.5}
            />
            <polygon
              points="250,-56 695,-96 695,400 280,400"
              fill="#352111"
              stroke="#1E1208"
              strokeWidth={3.5}
            />

            {/* Ghế đẩu gỗ phòng thí nghiệm tiền cảnh phải */}
            <polygon
              points="0,48 248,18 358,72 104,112"
              fill="url(#fgStoolWood)"
              stroke="#211308"
              strokeWidth={3.5}
            />
            <line
              x1={6}
              y1={50}
              x2={246}
              y2={21}
              stroke="rgba(255, 224, 168, 0.42)"
              strokeWidth={3}
            />
            <polygon points="24,96 64,104 42,390 2,390" fill="#3B2412" />
            <polygon points="104,112 148,106 138,390 94,390" fill="#2A190C" />
            <polygon points="296,68 338,74 358,390 316,390" fill="#321E0F" />
          </g>
        </svg>
      </StageParallaxLayer>

      <ColdPressPaperGrainFinish
        filterId="sunlitLabWidePaper"
        tone="warm-gouache"
        grainOpacity={0.14}
        vignetteOpacity={0.34}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// 2. COLLIMATOR BRIDGE STAGE (SHOT 3 — MACRO-TO-MICRO PUSH-IN)
// ============================================================================

const CollimatorRayAndLatticeCanvas: React.FC<{
  readonly rayIntensity: number;
  readonly latticeShimmer: number;
}> = ({ rayIntensity, latticeShimmer }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const canvasW = 2240;
  const canvasH = 1260;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Tọa độ khe chuẩn trực bên trái -> màn tinh thể vàng bên phải (trong canvas 2240x1260, offset -160,-90)
    // Căn chỉnh chính xác với Shot3AlphaLaunchRig (Alpha nhún đà tại y≈535..685 và phóng xuyên tới màn vàng tại y≈525..660)
    const slitX = 382; // tương ứng x = 222 trên khung 1920
    const slitY = 636; // tương ứng y = 546 trên khung 1920
    const endX = 2160;
    const endY = 742; // tương ứng y = 652 trên khung 1920

    // ------------------------------------------------------------------------
    // A. HÀNH LANG TIA ALPHA VÀNG ẤM PHÁT RA TỪ KHE CHUẨN TRỰC ĐỒNG THAU
    // ------------------------------------------------------------------------
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const pulse = 0.88 + 0.12 * Math.sin(t * 3.1);
    const beamAlpha = clamp01(rayIntensity * pulse);

    // Lớp quầng hào quang rộng bao quanh hành lang chuẩn trực
    const outerGrad = ctx.createLinearGradient(slitX, slitY, endX, endY);
    outerGrad.addColorStop(0, `rgba(255, 232, 148, ${(0.52 * beamAlpha).toFixed(4)})`);
    outerGrad.addColorStop(0.45, `rgba(245, 172, 56, ${(0.34 * beamAlpha).toFixed(4)})`);
    outerGrad.addColorStop(0.85, `rgba(255, 206, 98, ${(0.42 * beamAlpha).toFixed(4)})`);
    outerGrad.addColorStop(1, `rgba(255, 190, 72, ${(0.18 * beamAlpha).toFixed(4)})`);

    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(slitX, slitY - 26);
    ctx.lineTo(endX, endY - 122);
    ctx.lineTo(endX, endY + 96);
    ctx.lineTo(slitX, slitY + 26);
    ctx.closePath();
    ctx.fill();

    // Lõi tia chuẩn trực sắc nét rực sáng để Alpha trượt/đáp lên
    const coreGrad = ctx.createLinearGradient(slitX, slitY, endX, endY);
    coreGrad.addColorStop(0, `rgba(255, 252, 232, ${(0.95 * beamAlpha).toFixed(4)})`);
    coreGrad.addColorStop(0.35, `rgba(255, 221, 118, ${(0.84 * beamAlpha).toFixed(4)})`);
    coreGrad.addColorStop(0.78, `rgba(251, 184, 62, ${(0.78 * beamAlpha).toFixed(4)})`);
    coreGrad.addColorStop(1, `rgba(255, 226, 134, ${(0.58 * beamAlpha).toFixed(4)})`);

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(slitX, slitY - 9);
    ctx.lineTo(endX, endY - 46);
    ctx.lineTo(endX, endY + 38);
    ctx.lineTo(slitX, slitY + 9);
    ctx.closePath();
    ctx.fill();

    // Các sợi tia năng lượng vẽ tay chạy dọc hành lang chuẩn trực
    const streakRng = mulberry32(210301);
    for (let i = 0; i < 16; i++) {
      const lane = (streakRng() - 0.5) * 1.85;
      const speed = 0.85 + streakRng() * 0.9;
      const segLen = 0.16 + streakRng() * 0.22;
      const phase = streakRng();
      const u0 = (t * speed + phase) % 1;
      const u1 = Math.min(1, u0 + segLen);

      const spread0 = 8 + u0 * 42;
      const spread1 = 8 + u1 * 42;

      const x0 = slitX + (endX - slitX) * u0;
      const y0 = slitY + (endY - slitY) * u0 + lane * spread0;
      const x1 = slitX + (endX - slitX) * u1;
      const y1 = slitY + (endY - slitY) * u1 + lane * spread1;

      const lineAlpha =
        Math.sin(u0 * Math.PI) * (0.35 + 0.45 * streakRng()) * beamAlpha;

      ctx.strokeStyle = `rgba(255, 246, 204, ${lineAlpha.toFixed(4)})`;
      ctx.lineWidth = 1.2 + streakRng() * 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Điểm bùng sáng ngay khe hẹp collimator
    const slitFlare = ctx.createRadialGradient(slitX + 4, slitY, 2, slitX + 4, slitY, 92);
    slitFlare.addColorStop(0, `rgba(255, 254, 240, ${(0.92 * beamAlpha).toFixed(4)})`);
    slitFlare.addColorStop(0.42, `rgba(255, 208, 92, ${(0.48 * beamAlpha).toFixed(4)})`);
    slitFlare.addColorStop(1, "rgba(255, 190, 64, 0)");
    ctx.fillStyle = slitFlare;
    ctx.beginPath();
    ctx.arc(slitX + 4, slitY, 92, 0, Math.PI * 2);
    ctx.fill();

    // ------------------------------------------------------------------------
    // B. BỨC MÀN TINH THỂ VÀNG Au KHỔNG LỒ UỐN LƯỢN CAUSTIC BÊN PHẢI (như SB-03)
    // ------------------------------------------------------------------------
    const curtainBaseX = 1715; // tương ứng x ≈ 1555 trên khung 1920
    const curtainAlpha = clamp01(latticeShimmer);

    // 4 dải lụa sóng tụ quang (golden caustic ribbons) cao vút từ đỉnh tới đáy khung
    for (let r = 0; r < 5; r++) {
      const ribbonX = curtainBaseX - 55 + r * 48;
      const ribbonW = 46 + (r % 2) * 28;
      const wavePhase = r * 1.15;

      const ribGrad = ctx.createLinearGradient(
        ribbonX - 35,
        0,
        ribbonX + ribbonW + 35,
        0,
      );
      ribGrad.addColorStop(0, "rgba(218, 168, 64, 0)");
      ribGrad.addColorStop(
        0.38,
        `rgba(244, 202, 102, ${(0.16 * curtainAlpha).toFixed(4)})`,
      );
      ribGrad.addColorStop(
        0.55,
        `rgba(255, 242, 186, ${(0.3 * curtainAlpha).toFixed(4)})`,
      );
      ribGrad.addColorStop(
        0.78,
        `rgba(226, 178, 74, ${(0.14 * curtainAlpha).toFixed(4)})`,
      );
      ribGrad.addColorStop(1, "rgba(218, 168, 64, 0)");

      ctx.fillStyle = ribGrad;
      ctx.beginPath();
      for (let py = 0; py <= canvasH; py += 24) {
        const v = py / canvasH;
        const undulate =
          Math.sin(v * Math.PI * 2.6 - t * 1.45 + wavePhase) * 22 +
          Math.cos(v * Math.PI * 5.2 + t * 0.9 + wavePhase) * 9 -
          Math.sin(v * Math.PI) * 34;
        const xLeft = ribbonX + undulate;
        if (py === 0) ctx.moveTo(xLeft, py);
        else ctx.lineTo(xLeft, py);
      }
      for (let py = canvasH; py >= 0; py -= 24) {
        const v = py / canvasH;
        const undulate =
          Math.sin(v * Math.PI * 2.6 - t * 1.45 + wavePhase + 0.35) * 22 +
          Math.cos(v * Math.PI * 5.2 + t * 0.9 + wavePhase) * 9 -
          Math.sin(v * Math.PI) * 34;
        ctx.lineTo(ribbonX + ribbonW + undulate, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Mạng sợi tinh thể lập phương tâm mặt Au (gossamer diamond-weave golden threads)
    const threadCols = 9;
    for (let c = 0; c < threadCols; c++) {
      const baseColX = curtainBaseX - 96 + c * 31;
      const isPrimary = c % 2 === 0;
      const strokeOp = (isPrimary ? 0.44 : 0.24) * curtainAlpha;

      ctx.strokeStyle = `rgba(255, 234, 162, ${strokeOp.toFixed(4)})`;
      ctx.lineWidth = isPrimary ? 1.8 : 1.1;
      ctx.beginPath();
      for (let py = 0; py <= canvasH; py += 18) {
        const v = py / canvasH;
        const curveIn = -Math.sin(v * Math.PI) * 42;
        const causticWave =
          Math.sin(v * 8.5 - t * 1.8 + c * 0.55) * 14 +
          Math.cos(v * 15 + t * 1.15 + c * 0.9) * 5;
        const px = baseColX + curveIn + causticWave;
        if (py === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Các sợi chéo đan mạng tinh thể Au mỏng nhẹ như tơ ánh sáng
    for (let diag = -4; diag < 14; diag++) {
      const startY = diag * 96;
      ctx.strokeStyle = `rgba(255, 224, 138, ${(0.22 * curtainAlpha).toFixed(4)})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      for (let step = 0; step <= 12; step++) {
        const u = step / 12;
        const py = startY + u * 310;
        const v = py / canvasH;
        const wave =
          Math.sin(v * 7.5 - t * 1.7 + diag * 0.4) * 14 -
          Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * 42;
        const px = curtainBaseX - 102 + u * 276 + wave;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Nút mạng nguyên tử Au lấp lánh dọc bức màn & điểm giao cắt nơi tia Alpha xuyên qua
    const nodeRng = mulberry32(210309);
    for (let n = 0; n < 34; n++) {
      const nv = 0.04 + nodeRng() * 0.92;
      const nu = nodeRng();
      const py = nv * canvasH;
      const wave =
        Math.sin(nv * 8.2 - t * 1.75 + nu * 4) * 15 -
        Math.sin(nv * Math.PI) * 42;
      const px = curtainBaseX - 88 + nu * 245 + wave;
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.8 + n * 1.3));
      const r = 2.0 + nodeRng() * 2.8;

      const nodeGlow = ctx.createRadialGradient(px, py, 0, px, py, r * 4.2);
      nodeGlow.addColorStop(
        0,
        `rgba(255, 250, 222, ${(0.72 * twinkle * curtainAlpha).toFixed(4)})`,
      );
      nodeGlow.addColorStop(
        0.5,
        `rgba(251, 198, 78, ${(0.3 * twinkle * curtainAlpha).toFixed(4)})`,
      );
      nodeGlow.addColorStop(1, "rgba(251, 198, 78, 0)");
      ctx.fillStyle = nodeGlow;
      ctx.beginPath();
      ctx.arc(px, py, r * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Quầng sáng giao thoa nơi hành lang tia Alpha chạm bức màn tinh thể Au
    const pierceX = 1712;
    const pierceY = 716;
    const pierceGlow = ctx.createRadialGradient(
      pierceX,
      pierceY,
      8,
      pierceX,
      pierceY,
      185,
    );
    pierceGlow.addColorStop(
      0,
      `rgba(255, 250, 220, ${(0.66 * beamAlpha * curtainAlpha).toFixed(4)})`,
    );
    pierceGlow.addColorStop(
      0.45,
      `rgba(255, 202, 86, ${(0.32 * beamAlpha * curtainAlpha).toFixed(4)})`,
    );
    pierceGlow.addColorStop(1, "rgba(255, 186, 62, 0)");
    ctx.fillStyle = pierceGlow;
    ctx.beginPath();
    ctx.arc(pierceX, pierceY, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, [frame, fps, rayIntensity, latticeShimmer]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasW}
      height={canvasH}
      style={{
        position: "absolute",
        left: -160,
        top: -90,
        width: canvasW,
        height: canvasH,
        pointerEvents: "none",
      }}
    />
  );
};

// Phản xạ vách kính cong của buồng chân không khẽ "thở" ở hậu cảnh 0.4x
const BreathingChamberGlassReflection: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breathe = 0.78 + 0.22 * Math.sin((frame / fps) * 1.15);

  return (
    <svg
      width={2240}
      height={1260}
      viewBox="0 0 2240 1260"
      style={{
        position: "absolute",
        left: -160,
        top: -90,
        opacity: breathe,
        pointerEvents: "none",
      }}
    >
      <defs>
        <radialGradient id="chamberDeepVoid" cx="52%" cy="48%" r="64%">
          <stop offset="0%" stopColor="#1B283C" />
          <stop offset="56%" stopColor="#101826" />
          <stop offset="100%" stopColor="#070B13" />
        </radialGradient>
        <linearGradient id="curvedGlassArc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(162, 186, 212, 0.04)" />
          <stop offset="35%" stopColor="rgba(224, 214, 192, 0.16)" />
          <stop offset="68%" stopColor="rgba(148, 174, 202, 0.08)" />
          <stop offset="100%" stopColor="rgba(96, 118, 146, 0)" />
        </linearGradient>
        <radialGradient id="ghostWarmReflection" cx="42%" cy="42%" r="36%">
          <stop offset="0%" stopColor="rgba(228, 192, 146, 0.11)" />
          <stop offset="55%" stopColor="rgba(164, 142, 122, 0.05)" />
          <stop offset="100%" stopColor="rgba(24, 34, 52, 0)" />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={2240} height={1260} fill="url(#chamberDeepVoid)" />

      {/* Bóng phản chiếu ấm rất mờ trên mặt kính cong của buồng chân không */}
      <ellipse cx={910} cy={530} rx={420} ry={520} fill="url(#ghostWarmReflection)" />

      {/* Các cung phản quang mặt kính trụ cong bên trong buồng chân không */}
      <path
        d="M740,-60 C490,320 490,940 740,1320"
        fill="none"
        stroke="url(#curvedGlassArc)"
        strokeWidth={46}
      />
      <path
        d="M708,-60 C458,320 458,940 708,1320"
        fill="none"
        stroke="rgba(196, 214, 232, 0.12)"
        strokeWidth={5}
      />
      <path
        d="M1480,-40 C1660,340 1660,920 1480,1300"
        fill="none"
        stroke="rgba(255, 224, 158, 0.06)"
        strokeWidth={28}
      />
    </svg>
  );
};

export type CollimatorBridgeStageProps = StageCameraManualProps & {
  /** Cường độ chùm tia chuẩn trực vàng ấm phát ra từ khe hẹp (mặc định 1.0) */
  readonly rayIntensity?: number;
  /** Cường độ sóng tụ quang trên bức màn tinh thể vàng Au bên phải (mặc định 1.0) */
  readonly latticeShimmer?: number;
  /** Khe diễn xuất nhân vật Alpha nhân cách hóa ở 1.0x parallax */
  readonly children?: React.ReactNode;
};

export const CollimatorBridgeStage: React.FC<CollimatorBridgeStageProps> = ({
  rayIntensity = 1,
  latticeShimmer = 1,
  panX = 0,
  panY = 0,
  zoom = 1,
  rollDeg = 0,
  children,
}) => {
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#080C15" }}>
      {/* LỚP XA (0.4x Parallax): Vách kính cong buồng chân không khẽ thở phản quang */}
      <StageParallaxLayer
        depth={0.4}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <BreathingChamberGlassReflection />
      </StageParallaxLayer>

      {/* LỚP TRUNG CẢNH (0.85x Parallax): Khe chuẩn trực đồng thau bên trái + Hành lang tia Alpha + Màn tinh thể Au */}
      <StageParallaxLayer
        depth={0.85}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        {/* Thân trụ đồng thau của bộ chuẩn trực (vẽ tay crosshatch phía sau khe phát tia) */}
        <svg
          width={2240}
          height={1260}
          viewBox="0 0 2240 1260"
          style={{
            position: "absolute",
            left: -160,
            top: -90,
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient id="collimatorBarrel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#262C38" />
              <stop offset="28%" stopColor="#464E5C" />
              <stop offset="68%" stopColor="#1D222C" />
              <stop offset="100%" stopColor="#0E1118" />
            </linearGradient>
            <linearGradient id="collimatorBrassFace" x1="0.15" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor="#6E5222" />
              <stop offset="24%" stopColor="#C89F49" />
              <stop offset="48%" stopColor="#ECD084" />
              <stop offset="74%" stopColor="#9A732C" />
              <stop offset="100%" stopColor="#4B3512" />
            </linearGradient>
            <linearGradient id="collimatorInnerBevel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B290E" />
              <stop offset="55%" stopColor="#8E6827" />
              <stop offset="100%" stopColor="#CFA44E" />
            </linearGradient>
          </defs>

          {/* Ống trụ chì-đồng dẫn nguồn hạt Alpha bên trái (đúng bố cục SB-03) */}
          <path
            d="M0,366 L368,382 L368,874 L0,896 Z"
            fill="url(#collimatorBarrel)"
            stroke="#0B0E14"
            strokeWidth={4}
          />
          {/* Nét gạch chéo crosshatch mực nho trên vỏ ống trụ */}
          <g stroke="rgba(10, 13, 20, 0.55)" strokeWidth={2}>
            <line x1={42} y1={374} x2={24} y2={890} />
            <line x1={88} y1={375} x2={70} y2={888} />
            <line x1={134} y1={377} x2={116} y2={886} />
            <line x1={180} y1={378} x2={162} y2={884} />
            <line x1={226} y1={380} x2={208} y2={882} />
            <line x1={272} y1={381} x2={254} y2={880} />
          </g>

          {/* Mặt bích đồng thau vát cạnh của khe chuẩn trực */}
          <ellipse
            cx={368}
            cy={628}
            rx={136}
            ry={248}
            fill="url(#collimatorBrassFace)"
            stroke="#221708"
            strokeWidth={4.5}
          />
          <ellipse
            cx={374}
            cy={628}
            rx={106}
            ry={208}
            fill="url(#collimatorInnerBevel)"
            stroke="#34230B"
            strokeWidth={3}
          />

          {/* 4 đinh vít đồng xẻ rãnh trên vành chuẩn trực */}
          {[
            { x: 372, y: 404 },
            { x: 372, y: 852 },
            { x: 258, y: 626 },
            { x: 484, y: 626 },
          ].map((screw, idx) => (
            <g key={idx} transform={`translate(${screw.x}, ${screw.y})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={11}
                ry={15}
                fill="#8C6726"
                stroke="#2A1B07"
                strokeWidth={2.2}
              />
              <line
                x1={-2}
                y1={-10}
                x2={2}
                y2={10}
                stroke="#2A1B07"
                strokeWidth={2.2}
              />
            </g>
          ))}

          {/* Khe hẹp chuẩn trực phát sáng vàng rực ở chính tâm mặt đồng */}
          <rect
            x={366}
            y={502}
            width={24}
            height={252}
            rx={4}
            fill="#1C1206"
            stroke="#2D1D08"
            strokeWidth={3}
          />
          <rect
            x={373}
            y={512}
            width={14}
            height={232}
            rx={3}
            fill="#FFF7D4"
          />
        </svg>

        {/* Canvas 2D: Hành lang tia Alpha volumetric + Màn tinh thể vàng Au sóng tụ quang */}
        <CollimatorRayAndLatticeCanvas
          rayIntensity={rayIntensity}
          latticeShimmer={latticeShimmer}
        />
      </StageParallaxLayer>

      {/* KHE CHÍNH (1.0x Parallax): Rig đa tư thế của Alpha nhân cách hóa */}
      <StageParallaxLayer
        depth={1.0}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        {children}
      </StageParallaxLayer>

      <ColdPressPaperGrainFinish
        filterId="collimatorBridgePaper"
        tone="cold-darkroom"
        grainOpacity={0.13}
        vignetteOpacity={0.42}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// 3. SUBATOMIC COSMOS PARALLAX STAGE (SHOT 4 TRACKING & SHOT 5 DEFLECTION)
// ============================================================================

const GossamerElectronVeilCanvas: React.FC<{
  readonly driftSpeed: number;
  readonly coulombTension: number;
  readonly showDistantAlphaStreaks: boolean;
}> = ({ driftSpeed, coulombTension, showDistantAlphaStreaks }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const canvasW = 2480;
  const canvasH = 1360;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Các dải mây electron mỏng tang như phấn tiên / voan khí quyển ở chiều sâu 0.75x
    const veils = [
      { cx: 340, cy: 680, rx: 520, ry: 780, startA: -0.68, endA: 0.72, warm: false },
      { cx: 460, cy: 650, rx: 640, ry: 860, startA: -0.58, endA: 0.62, warm: true },
      { cx: 2140, cy: 690, rx: 540, ry: 810, startA: Math.PI - 0.7, endA: Math.PI + 0.72, warm: false },
      { cx: 2020, cy: 660, rx: 660, ry: 890, startA: Math.PI - 0.56, endA: Math.PI + 0.58, warm: true },
    ];

    const veilFade = 1 - clamp01(coulombTension) * 0.55;

    for (let vIdx = 0; vIdx < veils.length; vIdx++) {
      const v = veils[vIdx];
      const breathe = Math.sin(t * 0.65 * driftSpeed + vIdx * 1.3) * 16;

      for (let stroke = 0; stroke < 4; stroke++) {
        const radiusOffset = (stroke - 1.5) * 22 + breathe;
        const alpha = (0.085 - stroke * 0.014) * veilFade;
        ctx.strokeStyle = v.warm
          ? `rgba(228, 198, 134, ${Math.max(0.01, alpha).toFixed(4)})`
          : `rgba(116, 178, 196, ${Math.max(0.01, alpha).toFixed(4)})`;
        ctx.lineWidth = 28 - stroke * 4;
        ctx.lineCap = "round";

        ctx.beginPath();
        for (let step = 0; step <= 32; step++) {
          const u = step / 32;
          const ang = v.startA + (v.endA - v.startA) * u;
          const wobble = Math.sin(u * 9 + t * 0.85 + stroke) * 9;
          const px = v.cx + Math.cos(ang) * (v.rx + radiusOffset + wobble);
          const py = v.cy + Math.sin(ang) * (v.ry + radiusOffset * 0.6);
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // Các hạt alpha ở rất xa phía hậu cảnh bay thẳng qua khoảng rỗng nguyên tử (như SB-04)
    if (showDistantAlphaStreaks && veilFade > 0.35) {
      const distantTracks = [
        { y0: 275, y1: 312, speed: 290, offset: 180, scale: 1 },
        { y0: 1085, y1: 1038, speed: 255, offset: 1120, scale: 0.9 },
      ];

      for (const tr of distantTracks) {
        const span = canvasW - 520;
        const headX = 260 + ((t * tr.speed * driftSpeed + tr.offset) % span);
        const prog = (headX - 260) / span;
        const headY = tr.y0 + (tr.y1 - tr.y0) * prog;
        const tailLen = 360 * tr.scale;
        const tailX = headX - tailLen;
        const tailY = headY - ((tr.y1 - tr.y0) / span) * tailLen;
        const edgeFade = Math.sin(prog * Math.PI) * veilFade;

        const streakGrad = ctx.createLinearGradient(tailX, tailY, headX, headY);
        streakGrad.addColorStop(0, "rgba(232, 196, 128, 0)");
        streakGrad.addColorStop(
          0.75,
          `rgba(232, 196, 128, ${(0.18 * edgeFade).toFixed(4)})`,
        );
        streakGrad.addColorStop(
          1,
          `rgba(255, 236, 184, ${(0.46 * edgeFade).toFixed(4)})`,
        );

        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = 5.5 * tr.scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 240, 198, ${(0.55 * edgeFade).toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(headX, headY, 4.2 * tr.scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bụi phấn lượng tử li ti ở trung cảnh 0.75x
    const stippleRng = mulberry32(210401);
    for (let i = 0; i < 68; i++) {
      const bx = 120 + stippleRng() * (canvasW - 240);
      const by = 90 + stippleRng() * (canvasH - 180);
      const r = 0.9 + stippleRng() * 1.8;
      const ph = stippleRng() * Math.PI * 2;
      const isGold = stippleRng() > 0.55;

      const px =
        ((bx - t * (16 + stippleRng() * 18) * driftSpeed) % canvasW + canvasW) %
        canvasW;
      const py = by + Math.sin(t * 0.7 + ph) * 8;
      const alpha = (0.14 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.9 + ph))) * veilFade;

      ctx.fillStyle = isGold
        ? `rgba(244, 214, 146, ${alpha.toFixed(4)})`
        : `rgba(148, 206, 224, ${alpha.toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nếu đang ở khoảnh khắc lực đẩy tĩnh điện Coulomb căng thẳng (Shot 5), dâng sóng đỏ-hổ phách hậu cảnh
    if (coulombTension > 0.02) {
      const ct = clamp01(coulombTension);
      const cx = 1580;
      const cy = 680;
      for (let ring = 0; ring < 4; ring++) {
        const rad = 140 + ring * 92 + Math.sin(t * 2.4 - ring * 0.7) * 10;
        ctx.strokeStyle =
          ring % 2 === 0
            ? `rgba(218, 72, 38, ${(0.22 * ct).toFixed(4)})`
            : `rgba(248, 168, 54, ${(0.18 * ct).toFixed(4)})`;
        ctx.lineWidth = 22 - ring * 3;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [frame, fps, driftSpeed, coulombTension, showDistantAlphaStreaks]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasW}
      height={canvasH}
      style={{
        position: "absolute",
        left: -280,
        top: -140,
        width: canvasW,
        height: canvasH,
        pointerEvents: "none",
      }}
    />
  );
};

// Sương mù lượng tử bán trong suốt lướt nhanh ở tiền cảnh 1.45x tạo cảm giác mênh mông 3D
const QuantumForegroundMistCanvas: React.FC<{
  readonly driftSpeed: number;
  readonly coulombTension: number;
}> = ({ driftSpeed, coulombTension }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const canvasW = 2680;
  const canvasH = 1420;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const mistRng = mulberry32(210409);
    const coolWeight = 1 - clamp01(coulombTension) * 0.65;

    // 14 dải sương lượng tử mỏng lướt nhanh qua tiền cảnh
    for (let i = 0; i < 14; i++) {
      const baseX = mistRng() * canvasW;
      const baseY = 80 + mistRng() * (canvasH - 160);
      const wispLen = 280 + mistRng() * 420;
      const wispH = 44 + mistRng() * 88;
      const speed = (68 + mistRng() * 92) * driftSpeed;
      const phase = mistRng() * Math.PI * 2;

      const xCenter =
        (((baseX - t * speed) % (canvasW + 520)) + (canvasW + 520)) %
          (canvasW + 520) -
        260;
      const yCenter = baseY + Math.sin(t * 0.6 + phase) * 18;

      const grad = ctx.createRadialGradient(
        xCenter,
        yCenter,
        8,
        xCenter,
        yCenter,
        wispLen * 0.55,
      );
      const peakAlpha = (0.055 + mistRng() * 0.045) * (0.65 + 0.35 * coolWeight);
      if (coulombTension > 0.45 && i % 2 === 0) {
        grad.addColorStop(0, `rgba(246, 184, 96, ${peakAlpha.toFixed(4)})`);
        grad.addColorStop(0.55, `rgba(214, 128, 58, ${(peakAlpha * 0.38).toFixed(4)})`);
        grad.addColorStop(1, "rgba(214, 128, 58, 0)");
      } else {
        grad.addColorStop(0, `rgba(148, 206, 222, ${peakAlpha.toFixed(4)})`);
        grad.addColorStop(0.55, `rgba(92, 152, 174, ${(peakAlpha * 0.42).toFixed(4)})`);
        grad.addColorStop(1, "rgba(92, 152, 174, 0)");
      }

      ctx.save();
      ctx.translate(xCenter, yCenter);
      ctx.rotate((mistRng() - 0.5) * 0.24);
      ctx.scale(1, wispH / Math.max(1, wispLen * 0.55));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, wispLen * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rèm voan mây electron tiền cảnh hai mép trái-phải (khung chiều sâu đặc trưng của SB-04)
    if (coolWeight > 0.35) {
      const leftCurtain = ctx.createLinearGradient(0, 0, 560, 0);
      leftCurtain.addColorStop(
        0,
        `rgba(126, 178, 194, ${(0.22 * coolWeight).toFixed(4)})`,
      );
      leftCurtain.addColorStop(
        0.55,
        `rgba(96, 148, 166, ${(0.08 * coolWeight).toFixed(4)})`,
      );
      leftCurtain.addColorStop(1, "rgba(96, 148, 166, 0)");
      ctx.fillStyle = leftCurtain;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(540 + Math.sin(t * 0.7) * 22, 0);
      ctx.quadraticCurveTo(280, canvasH * 0.5, 520 + Math.cos(t * 0.65) * 22, canvasH);
      ctx.lineTo(0, canvasH);
      ctx.closePath();
      ctx.fill();

      const rightCurtain = ctx.createLinearGradient(canvasW, 0, canvasW - 560, 0);
      rightCurtain.addColorStop(
        0,
        `rgba(126, 178, 194, ${(0.22 * coolWeight).toFixed(4)})`,
      );
      rightCurtain.addColorStop(
        0.55,
        `rgba(96, 148, 166, ${(0.08 * coolWeight).toFixed(4)})`,
      );
      rightCurtain.addColorStop(1, "rgba(96, 148, 166, 0)");
      ctx.fillStyle = rightCurtain;
      ctx.beginPath();
      ctx.moveTo(canvasW, 0);
      ctx.lineTo(canvasW - 540 + Math.cos(t * 0.7) * 22, 0);
      ctx.quadraticCurveTo(
        canvasW - 280,
        canvasH * 0.5,
        canvasW - 520 + Math.sin(t * 0.65) * 22,
        canvasH,
      );
      ctx.lineTo(canvasW, canvasH);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }, [frame, fps, driftSpeed, coulombTension]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasW}
      height={canvasH}
      style={{
        position: "absolute",
        left: -380,
        top: -170,
        width: canvasW,
        height: canvasH,
        pointerEvents: "none",
      }}
    />
  );
};

export type SubatomicCosmosParallaxStageProps = StageCameraManualProps & {
  /** Hiển thị ghi chú khoa học tinh tế góc dưới-phải (không dùng pill/dashboard) */
  readonly showScaleNote?: boolean;
  /** Nội dung ghi chú tỉ lệ tùy chỉnh nếu cần ghi đè mặc định */
  readonly scaleNoteText?: string;
  /** Tốc độ trôi sương lượng tử & mây electron (mặc định 1.0) */
  readonly driftSpeed?: number;
  /** Cường độ căng thẳng trường tĩnh điện Coulomb 0..1 cho Shot 5 (mặc định 0) */
  readonly coulombTension?: number;
  /** Ẩn hạt nhân vẽ sẵn trên nền xa nếu lớp vật lí 1.0x tự dựng hạt nhân riêng ở vị trí khác */
  readonly veilBackgroundNucleus?: boolean;
  /** Hiển thị các vệt hạt alpha xa tít ngoài hậu cảnh (mặc định true) */
  readonly showDistantAlphaStreaks?: boolean;
  /** Khe vật lí & nhân vật chính ở 1.0x parallax */
  readonly children?: React.ReactNode;
};

export const SubatomicCosmosParallaxStage: React.FC<
  SubatomicCosmosParallaxStageProps
> = ({
  showScaleNote = true,
  scaleNoteText = "*Mô hình minh họa khái niệm, không theo tỉ lệ thực",
  driftSpeed = 1,
  coulombTension = 0,
  veilBackgroundNucleus = false,
  showDistantAlphaStreaks = true,
  panX = 0,
  panY = 0,
  zoom = 1,
  rollDeg = 0,
  children,
}) => {
  const clampedTension = clamp01(coulombTension);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#040A12" }}>
      {/* LỚP VŨ TRỤ HẠ NGUYÊN TỬ XA (0.35x Parallax Pan): gold-foil-subatomic-master-bg.jpg */}
      <StageParallaxLayer
        depth={0.35}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <div
          style={{
            position: "absolute",
            left: -320,
            top: -180,
            width: 2560,
            height: 1440,
          }}
        >
          <Img
            src={staticFile(
              "art-direction/phase-b-backgrounds/gold-foil-subatomic-master-bg.jpg",
            )}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 1 - clampedTension * 0.32,
            }}
          />

          {/* Lớp phủ mờ hạt nhân nền xa nếu lớp 1.0x tự vẽ hạt nhân tương tác riêng */}
          {veilBackgroundNucleus ? (
            <div
              style={{
                position: "absolute",
                left: 1180,
                top: 310,
                width: 900,
                height: 820,
                background:
                  "radial-gradient(circle at 50% 50%, #071923 0%, #071923 36%, rgba(7, 25, 35, 0) 76%)",
              }}
            />
          ) : null}

          {/* Chuyển sắc sâu thẳm khi áp sát vùng lực đẩy Coulomb ở Shot 5 */}
          {clampedTension > 0.01 ? (
            <AbsoluteFill
              style={{
                background: `radial-gradient(circle at 64% 50%, rgba(190, 56, 20, ${(0.26 * clampedTension).toFixed(3)}) 0%, rgba(8, 6, 18, ${(0.72 * clampedTension).toFixed(3)}) 68%)`,
              }}
            />
          ) : null}
        </div>
      </StageParallaxLayer>

      {/* LỚP MÂY ELECTRON PHẤN MÀU TRUNG CẢNH (0.75x Parallax) */}
      <StageParallaxLayer
        depth={0.75}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <GossamerElectronVeilCanvas
          driftSpeed={driftSpeed}
          coulombTension={clampedTension}
          showDistantAlphaStreaks={showDistantAlphaStreaks}
        />
      </StageParallaxLayer>

      {/* KHE VẬT LÍ & NHÂN VẬT CHÍNH (1.0x Parallax) */}
      <StageParallaxLayer
        depth={1.0}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        {children}
      </StageParallaxLayer>

      {/* LỚP SƯƠNG MÙ LƯỢNG TỬ TIỀN CẢNH LƯỚT NHANH (1.45x Parallax) */}
      <StageParallaxLayer
        depth={1.45}
        blurPx={1.5}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <QuantumForegroundMistCanvas
          driftSpeed={driftSpeed}
          coulombTension={clampedTension}
        />
      </StageParallaxLayer>

      <ColdPressPaperGrainFinish
        filterId="subatomicCosmosPaper"
        tone="pastel-cosmos"
        grainOpacity={0.12}
        vignetteOpacity={0.38}
      />

      {/* CHÚ THÍCH KHOA HỌC ĐIỆN ẢNH TINH TẾ (KHÔNG DÙNG DASHBOARD PILL) */}
      {showScaleNote ? (
        <div
          style={{
            position: "absolute",
            right: 40,
            bottom: 26,
            fontFamily: STUDIO_FONTS.sans,
            fontSize: 18,
            fontStyle: "italic",
            fontWeight: 400,
            letterSpacing: "0.01em",
            color: "rgba(244, 238, 225, 0.74)",
            textShadow: "0 2px 10px rgba(3, 7, 16, 0.92)",
            pointerEvents: "none",
          }}
        >
          {scaleNoteText}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ============================================================================
// 4. DARKROOM CHIAROSCURO STAGE (SHOT 6 — EXTREME CLOSE-UP REACTION)
// ============================================================================

const EmeraldScintillationSpillCanvas: React.FC<{
  readonly flashIntensity: number;
  readonly sparkX: number;
  readonly sparkY: number;
  readonly layerRole: "back-atmosphere" | "front-optical-veil";
}> = ({ flashIntensity, sparkX, sparkY, layerRole }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    ctx.clearRect(0, 0, 1920, 1080);

    const flash = clamp01(flashIntensity);
    if (flash <= 0.002 && layerRole === "front-optical-veil") {
      return;
    }

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    if (layerRole === "back-atmosphere") {
      // Quầng sáng lục bảo ấm lan nhẹ vào không gian phòng tối phía sau Linh & thị kính
      const ambientEmerald = 0.04 + 0.34 * flash;
      const backGlow = ctx.createRadialGradient(
        sparkX,
        sparkY,
        18,
        sparkX - 140,
        sparkY - 80,
        780,
      );
      backGlow.addColorStop(
        0,
        `rgba(138, 255, 182, ${(ambientEmerald * 0.95).toFixed(4)})`,
      );
      backGlow.addColorStop(
        0.32,
        `rgba(62, 224, 138, ${(ambientEmerald * 0.56).toFixed(4)})`,
      );
      backGlow.addColorStop(
        0.68,
        `rgba(214, 232, 168, ${(ambientEmerald * 0.22).toFixed(4)})`,
      );
      backGlow.addColorStop(1, "rgba(28, 92, 68, 0)");

      ctx.fillStyle = backGlow;
      ctx.fillRect(0, 0, 1920, 1080);

      // Các hạt bụi phòng tối bừng sáng xanh lục bảo trong tích tắc chớp huỳnh quang ZnS
      if (flash > 0.02) {
        const dustRng = mulberry32(210601);
        for (let i = 0; i < 32; i++) {
          const ang = dustRng() * Math.PI * 2;
          const dist = 45 + dustRng() * 460;
          const px = sparkX - 60 + Math.cos(ang) * dist + Math.sin(t * 0.8 + i) * 8;
          const py = sparkY - 40 + Math.sin(ang) * dist * 0.78 + Math.cos(t * 0.7 + i) * 7;
          const r = 1.1 + dustRng() * 2.4;
          const falloff = Math.max(0, 1 - dist / 500);
          const alpha = flash * falloff * (0.28 + 0.42 * dustRng());

          ctx.fillStyle = `rgba(196, 255, 212, ${alpha.toFixed(4)})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Màng quang học tiền cảnh hắt ánh chớp huỳnh quang ZnS ấm-lục lên gò má, mắt & cổ áo Linh
      const spillGrad = ctx.createRadialGradient(
        sparkX,
        sparkY,
        6,
        sparkX - 180,
        sparkY - 110,
        640,
      );
      spillGrad.addColorStop(0, `rgba(218, 255, 214, ${(0.36 * flash).toFixed(4)})`);
      spillGrad.addColorStop(0.24, `rgba(98, 246, 158, ${(0.24 * flash).toFixed(4)})`);
      spillGrad.addColorStop(0.58, `rgba(232, 244, 182, ${(0.11 * flash).toFixed(4)})`);
      spillGrad.addColorStop(1, "rgba(62, 218, 134, 0)");

      ctx.fillStyle = spillGrad;
      ctx.fillRect(0, 0, 1920, 1080);
    }

    ctx.restore();
  }, [frame, fps, flashIntensity, sparkX, sparkY, layerRole]);

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
};

export type DarkroomChiaroscuroStageProps = StageCameraManualProps & {
  /** Cường độ chớp sáng huỳnh quang ZnS (0..1) hắt sáng ấm-lục lên môi trường quanh Linh */
  readonly flashIntensity?: number;
  /** Tọa độ X tâm thị kính phát chớp ZnS (mặc định 1394 khớp tâm thấu kính ECU Shot 6) */
  readonly sparkOriginX?: number;
  /** Tọa độ Y tâm thị kính phát chớp ZnS (mặc định 568 khớp tâm thấu kính ECU Shot 6) */
  readonly sparkOriginY?: number;
  /** Khe nhân vật chính ở 1.0x parallax */
  readonly children?: React.ReactNode;
};

export const DarkroomChiaroscuroStage: React.FC<DarkroomChiaroscuroStageProps> = ({
  flashIntensity = 0,
  sparkOriginX = 1394,
  sparkOriginY = 568,
  panX = 0,
  panY = 0,
  zoom = 1,
  rollDeg = 0,
  children,
}) => {
  const flash = clamp01(flashIntensity);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0B0E17" }}>
      {/* LỚP NỀN PHÒNG TỐI CHIAROSCURO CONCEPT A2 (0.45x Parallax) */}
      <StageParallaxLayer
        depth={0.45}
        blurPx={1.5}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <div
          style={{
            position: "absolute",
            left: -180,
            top: -100,
            width: 2280,
            height: 1280,
          }}
        >
          {/* Hòa trộn chất liệu mực nho & vữa tối từ Concept A2 (chỉ lấy vùng kệ góc trái, không dính nhân vật tĩnh) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              opacity: 0.2,
              filter: "blur(8px) saturate(0.55) brightness(0.45)",
            }}
          >
            <Img
              src={staticFile(
                "art-direction/phase-a-concepts/concept-02-ink-crosshatch-chiaroscuro.jpg",
              )}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 7800,
                height: 4380,
                objectFit: "cover",
                objectPosition: "left top",
              }}
            />
          </div>

          {/* Tường phòng tối mực nho đan nét crosshatch & bóng thiết bị chân không cổ điển (khớp SB-06 & Concept A2) */}
          <svg
            width={2280}
            height={1280}
            viewBox="0 0 2280 1280"
            style={{ position: "absolute", inset: 0 }}
          >
            <defs>
              <linearGradient id="darkroomSlateWall" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#121622" />
                <stop offset="52%" stopColor="#1B2131" />
                <stop offset="100%" stopColor="#111520" />
              </linearGradient>
              <pattern
                id="conceptA2Crosshatch"
                width={18}
                height={18}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(28)"
              >
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={18}
                  stroke="rgba(8, 10, 16, 0.44)"
                  strokeWidth={1.35}
                />
                <line
                  x1={0}
                  y1={9}
                  x2={18}
                  y2={9}
                  stroke="rgba(8, 10, 16, 0.24)"
                  strokeWidth={1.05}
                />
              </pattern>
              <linearGradient id="darkWoodCabinet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B2B1F" />
                <stop offset="42%" stopColor="#2A1E15" />
                <stop offset="100%" stopColor="#17110C" />
              </linearGradient>
              <linearGradient id="darkIronPump" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B4250" />
                <stop offset="48%" stopColor="#232833" />
                <stop offset="100%" stopColor="#12151C" />
              </linearGradient>
              <linearGradient id="vacuumBulbGlass" x1="0" y1="0" x2="1" y2="0">
                <stop
                  offset="0%"
                  stopColor={`rgba(116, 152, 168, ${(0.28 + flash * 0.22).toFixed(3)})`}
                />
                <stop
                  offset="35%"
                  stopColor={`rgba(164, 242, 198, ${(0.22 + flash * 0.44).toFixed(3)})`}
                />
                <stop offset="78%" stopColor="rgba(54, 68, 84, 0.22)" />
                <stop
                  offset="100%"
                  stopColor={`rgba(132, 188, 174, ${(0.26 + flash * 0.24).toFixed(3)})`}
                />
              </linearGradient>
            </defs>

            {/* Tường phòng tối chiaroscuro phủ nét gạch mực nho */}
            <rect
              x={0}
              y={0}
              width={2280}
              height={1280}
              fill="url(#darkroomSlateWall)"
            />
            <rect
              x={0}
              y={0}
              width={2280}
              height={1280}
              fill="url(#conceptA2Crosshatch)"
            />

            {/* Cột gỗ đứng hậu cảnh bên phải */}
            <rect
              x={1915}
              y={0}
              width={92}
              height={720}
              fill="#221912"
              stroke="#0D0A08"
              strokeWidth={3.5}
            />

            {/* Giá đỡ sắt & hộp gỗ bên trái hậu cảnh (đúng bố cục SB-06) */}
            <g transform="translate(86, 318)">
              <rect x={0} y={400} width={220} height={26} fill="#251B14" />
              <rect x={16} y={32} width={16} height={372} fill="#1E222C" />
              <rect x={156} y={32} width={14} height={372} fill="#1E222C" />
              <rect x={12} y={28} width={162} height={14} fill="#2A303D" />
              <rect
                x={208}
                y={222}
                width={158}
                height={196}
                fill="#2A1F17"
                stroke="#110D0A"
                strokeWidth={3}
              />
              <rect x={200} y={210} width={174} height={18} fill="#38291E" />
            </g>

            {/* Cụm máy bơm chân không gang, bầu thủy tinh & giá khe gỗ bên phải hậu cảnh (khớp SB-06) */}
            <g transform="translate(1265, 168)">
              {/* Máy bơm chân không thân trụ có lá tản nhiệt */}
              <ellipse
                cx={236}
                cy={332}
                rx={88}
                ry={118}
                fill="url(#darkIronPump)"
                stroke="#0D1017"
                strokeWidth={3.5}
              />
              <rect
                x={236}
                y={224}
                width={250}
                height={216}
                rx={24}
                fill="url(#darkIronPump)"
                stroke="#0D1017"
                strokeWidth={3.5}
              />
              {/* Rãnh lá tản nhiệt ngang trên thân máy bơm */}
              {[256, 282, 308, 334, 360, 386].map((ry) => (
                <line
                  key={ry}
                  x1={356}
                  y1={ry}
                  x2={468}
                  y2={ry}
                  stroke="#0F1219"
                  strokeWidth={5}
                />
              ))}

              {/* Ống trụ van đồng & tay vặn phía trên máy bơm */}
              <rect
                x={202}
                y={96}
                width={44}
                height={96}
                rx={6}
                fill="#2E3442"
                stroke="#0E1118"
                strokeWidth={3}
              />
              <rect x={194} y={88} width={60} height={14} rx={4} fill="#464E60" />
              <rect x={324} y={178} width={58} height={14} rx={4} fill="#464E60" />
              <rect x={344} y={192} width={18} height={34} fill="#2B303D" />

              {/* Bầu thủy tinh đo áp suất chân không đứng (bắt viền sáng xanh lục bảo khi chớp ZnS nổ) */}
              <path
                d="M446,24 C446,6 472,6 472,24 L476,48 C496,64 502,96 502,140 L502,212 C502,232 486,246 460,246 C434,246 418,232 418,212 L418,140 C418,96 424,64 442,48 Z"
                fill="url(#vacuumBulbGlass)"
                stroke="#161C26"
                strokeWidth={3}
              />
              <path
                d="M434,76 L434,202"
                fill="none"
                stroke={`rgba(184, 255, 214, ${(0.24 + flash * 0.52).toFixed(3)})`}
                strokeWidth={3.5}
                strokeLinecap="round"
              />

              {/* Khối giá đỡ khe chuẩn trực bằng gỗ sồi sẫm bên phải */}
              <rect
                x={548}
                y={66}
                width={264}
                height={396}
                fill="#3A2A1D"
                stroke="#140E09"
                strokeWidth={3.5}
              />
              <rect
                x={582}
                y={66}
                width={230}
                height={396}
                fill="#4B3625"
                stroke="#140E09"
                strokeWidth={3}
              />
              <rect
                x={664}
                y={132}
                width={46}
                height={318}
                fill="#6C5328"
                stroke="#1C140A"
                strokeWidth={2.5}
              />
              <rect
                x={530}
                y={458}
                width={308}
                height={24}
                fill="#2E2015"
                stroke="#120C08"
                strokeWidth={3}
              />
            </g>

            {/* Bàn thí nghiệm gỗ sẫm màu có ngăn kéo chạy ngang hậu cảnh */}
            <rect
              x={0}
              y={648}
              width={2280}
              height={36}
              fill="#463324"
              stroke="#140E09"
              strokeWidth={3.5}
            />
            {/* Viền sáng lục bảo phản chiếu lướt nhẹ trên gờ mặt bàn khi chớp ZnS phát sáng */}
            <line
              x1={1080}
              y1={651}
              x2={2120}
              y2={651}
              stroke={`rgba(134, 248, 178, ${(0.06 + flash * 0.38).toFixed(3)})`}
              strokeWidth={3}
            />
            <rect
              x={0}
              y={684}
              width={2280}
              height={596}
              fill="url(#darkWoodCabinet)"
            />
            {/* Ô ngăn kéo bàn gỗ & núm đồng */}
            <rect
              x={1360}
              y={728}
              width={480}
              height={138}
              fill="#241911"
              stroke="#120C08"
              strokeWidth={3}
            />
            <circle
              cx={1600}
              cy={796}
              r={14}
              fill="#4E3B22"
              stroke="#140E08"
              strokeWidth={2.5}
            />
            <rect
              x={1868}
              y={728}
              width={360}
              height={138}
              fill="#221710"
              stroke="#120C08"
              strokeWidth={3}
            />
            <circle
              cx={2048}
              cy={796}
              r={14}
              fill="#4E3B22"
              stroke="#140E08"
              strokeWidth={2.5}
            />
          </svg>
        </div>
      </StageParallaxLayer>

      {/* LỚP ÁNH SÁNG ẤM-LỤC BẢO LAN PHÍA SAU LINH KHI CHỚP ZnS NỔ (0.92x Parallax) */}
      <StageParallaxLayer
        depth={0.92}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <EmeraldScintillationSpillCanvas
          flashIntensity={flash}
          sparkX={sparkOriginX}
          sparkY={sparkOriginY}
          layerRole="back-atmosphere"
        />
      </StageParallaxLayer>

      {/* KHE NHÂN VẬT CHÍNH (1.0x Parallax): Cận cảnh gương mặt Linh & thị kính đồng */}
      <StageParallaxLayer
        depth={1.0}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        {children}
      </StageParallaxLayer>

      {/* LỚP QUANG HỌC HẮT SÁNG ẤM-LỤC BẢO LÊN KHUÔN MẶT & VIỀN CHIAROSCURO (1.12x Parallax) */}
      <StageParallaxLayer
        depth={1.12}
        panX={panX}
        panY={panY}
        zoom={zoom}
        rollDeg={rollDeg}
      >
        <EmeraldScintillationSpillCanvas
          flashIntensity={flash}
          sparkX={sparkOriginX}
          sparkY={sparkOriginY}
          layerRole="front-optical-veil"
        />
      </StageParallaxLayer>

      <ColdPressPaperGrainFinish
        filterId="darkroomChiaroscuroPaper"
        tone="cold-darkroom"
        grainOpacity={0.15}
        vignetteOpacity={0.46}
      />
    </AbsoluteFill>
  );
};
