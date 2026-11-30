import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type LabCanvas2DFxProps = {
  /** Vị trí X tâm thanh nam châm (px trong không gian 1920x1080) */
  readonly magnetCenterX: number;
  /** Vị trí Y tâm thanh nam châm & cuộn dây */
  readonly coilCenterY: number;
  /** Tâm X của cuộn dây đồng */
  readonly coilCenterX: number;
  /** Cường độ cảm ứng điện từ (0..1) biến thiên theo vận tốc nam châm */
  readonly inductionIntensity: number;
  /** Đã kích hoạt dao động ký chưa (0..1) */
  readonly scopeActive: number;
  /** Tọa độ màn hình dao động ký trên bàn thí nghiệm */
  readonly scopeScreenRect: {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
  };
};

// Seeded PRNG (Mulberry32) đảm bảo 100% deterministic khi render đa luồng trong Remotion
function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LabCanvas2DFx: React.FC<LabCanvas2DFxProps> = ({
  magnetCenterX,
  coilCenterY,
  coilCenterX,
  inductionIntensity,
  scopeActive,
  scopeScreenRect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const t = frame / fps;
    // Boil index 12Hz theo nguyên lý hand-drawn-canvas-animation (giữ nét vẽ ổn định 2 frame)
    const boilStep = Math.floor(frame / 2);

    ctx.clearRect(0, 0, width, height);

    // 1. Hạt bụi nắng lơ lửng trong tia sáng cửa sổ phòng thí nghiệm (Tyndall effect)
    const dustRng = mulberry32(202612);
    for (let i = 0; i < 34; i++) {
      const baseX = 110 + dustRng() * 680;
      const baseY = 80 + dustRng() * 620;
      const radius = 1.4 + dustRng() * 2.6;
      const speedX = 6 + dustRng() * 10;
      const speedY = -4 + dustRng() * 8;
      const phase = dustRng() * Math.PI * 2;

      const px = baseX + Math.sin(t * 0.7 + phase) * 18 + ((t * speedX) % 90);
      const py = baseY + Math.cos(t * 0.55 + phase) * 14 + ((t * speedY) % 60);
      const twinkle = 0.22 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.1 + phase));

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 244, 206, ${twinkle.toFixed(3)})`;
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Đường sức từ cảm ứng (Magnetic Flux Lines B) vẽ tay biểu diễn vật lí quanh nam châm & cuộn dây
    const fieldAlpha = 0.22 + 0.68 * inductionIntensity;
    const boilRng = mulberry32(9001 + boilStep * 37);

    ctx.save();
    const loops = [-1, 1];
    for (const dir of loops) {
      for (let ring = 0; ring < 3; ring++) {
        const rx = 95 + ring * 44 + inductionIntensity * 18;
        const ry = 42 + ring * 28 + inductionIntensity * 12;
        const jitterX = (boilRng() - 0.5) * 2.2;
        const jitterY = (boilRng() - 0.5) * 2.2;
        const cy = coilCenterY + dir * (28 + ring * 18) + jitterY;

        ctx.beginPath();
        ctx.ellipse(
          magnetCenterX + jitterX,
          cy,
          rx,
          ry,
          0,
          0,
          Math.PI * 2,
        );
        ctx.strokeStyle =
          ring === 0
            ? `rgba(56, 239, 195, ${(fieldAlpha * 0.9).toFixed(3)})`
            : `rgba(125, 211, 252, ${(fieldAlpha * (0.62 - ring * 0.14)).toFixed(3)})`;
        ctx.lineWidth = ring === 0 ? 2.6 : 1.7;
        ctx.setLineDash([10, 7]);
        ctx.lineDashOffset = -frame * 2.4 * dir;
        ctx.stroke();

        // Mũi tên hướng đường sức từ N -> S
        const arrowAngle = dir > 0 ? Math.PI * 0.15 : -Math.PI * 0.15;
        const ax = magnetCenterX + Math.cos(arrowAngle) * rx;
        const ay = cy + Math.sin(arrowAngle) * ry;
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(56, 239, 195, ${(fieldAlpha * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ax, ay, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hào quang cảm ứng điện từ trên cuộn dây đồng khi từ thông biến thiên mạnh
    if (inductionIntensity > 0.05) {
      const glowGrad = ctx.createRadialGradient(
        coilCenterX,
        coilCenterY,
        12,
        coilCenterX,
        coilCenterY,
        125,
      );
      glowGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.46 * inductionIntensity).toFixed(3)})`);
      glowGrad.addColorStop(0.55, `rgba(52, 245, 197, ${(0.28 * inductionIntensity).toFixed(3)})`);
      glowGrad.addColorStop(1, "rgba(52, 245, 197, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(coilCenterX, coilCenterY, 125, 0, Math.PI * 2);
      ctx.fill();

      // Hạt xung điện chạy từ cuộn dây sang dao động ký
      for (let p = 0; p < 5; p++) {
        const prog = ((t * 1.9 + p * 0.2) % 1);
        const startX = coilCenterX + 68;
        const startY = coilCenterY + 34;
        const endX = scopeScreenRect.x - 18;
        const endY = scopeScreenRect.y + scopeScreenRect.h * 0.78;
        const midX = (startX + endX) * 0.5;
        const midY = Math.max(startY, endY) + 46;

        const omt = 1 - prog;
        const qx = omt * omt * startX + 2 * omt * prog * midX + prog * prog * endX;
        const qy = omt * omt * startY + 2 * omt * prog * midY + prog * prog * endY;

        ctx.beginPath();
        ctx.fillStyle = `rgba(253, 224, 71, ${(0.88 * inductionIntensity).toFixed(3)})`;
        ctx.arc(qx, qy, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 3. Màn hình Dao động ký (Cathode-Ray Oscilloscope Canvas 2D)
    const { x: sx, y: sy, w: sw, h: sh } = scopeScreenRect;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 12);
    ctx.clip();

    // Nền phosphor tối sâu
    const bgGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    bgGrad.addColorStop(0, "#071917");
    bgGrad.addColorStop(1, "#04110F");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(sx, sy, sw, sh);

    // Lưới chia độ kỹ thuật
    ctx.strokeStyle = "rgba(52, 245, 197, 0.14)";
    ctx.lineWidth = 1;
    const cols = 8;
    const rows = 4;
    for (let c = 1; c < cols; c++) {
      const gx = sx + (sw / cols) * c;
      ctx.beginPath();
      ctx.moveTo(gx, sy);
      ctx.lineTo(gx, sy + sh);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const gy = sy + (sh / rows) * r;
      ctx.beginPath();
      ctx.moveTo(sx, gy);
      ctx.lineTo(sx + sw, gy);
      ctx.stroke();
    }

    // Trục 0V chính giữa
    const midY = sy + sh / 2;
    ctx.strokeStyle = "rgba(52, 245, 197, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, midY);
    ctx.lineTo(sx + sw, midY);
    ctx.stroke();

    // Sóng suất điện động cảm ứng e(t) = E0 * sin(wt - kx)
    const waveAmp = (sh * 0.34) * (0.04 + 0.96 * scopeActive * (0.55 + 0.45 * inductionIntensity));
    const phaseShift = t * 9.5;

    // Lớp bloom phát sáng ngoài
    ctx.strokeStyle = `rgba(16, 185, 129, ${(0.35 + 0.45 * scopeActive).toFixed(3)})`;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let px = 0; px <= sw; px += 3) {
      const u = px / sw;
      const envelope = Math.sin(u * Math.PI);
      const yVal =
        midY -
        waveAmp *
          envelope *
          Math.sin(u * Math.PI * 4.5 - phaseShift) *
          (0.85 + 0.15 * Math.cos(u * 11 + t * 4));
      if (px === 0) ctx.moveTo(sx + px, yVal);
      else ctx.lineTo(sx + px, yVal);
    }
    ctx.stroke();

    // Lớp tia điện tử lõi sắc nét
    ctx.strokeStyle = "#5FFFD7";
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Đầu chấm quét tia phosphor
    const dotU = 0.86;
    const dotY =
      midY -
      waveAmp *
        Math.sin(dotU * Math.PI) *
        Math.sin(dotU * Math.PI * 4.5 - phaseShift);
    ctx.fillStyle = "#ECFEF9";
    ctx.beginPath();
    ctx.arc(sx + sw * dotU, dotY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, [
    frame,
    fps,
    width,
    height,
    magnetCenterX,
    coilCenterX,
    coilCenterY,
    inductionIntensity,
    scopeActive,
    scopeScreenRect,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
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
