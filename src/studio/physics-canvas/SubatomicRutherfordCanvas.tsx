import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type SubatomicRutherfordCanvasProps = {
  /** Vị trí hiện tại của nhân vật hạt Alpha trên sân khấu 1920x1080 */
  readonly alphaX: number;
  readonly alphaY: number;
  /** Vị trí tâm hạt nhân Vàng (+79e) */
  readonly nucleusX: number;
  readonly nucleusY: number;
  /** Tiến trình lao vào vùng trường điện (0..1) */
  readonly approachTension: number;
  /** Cường độ xung kích phản xạ tĩnh điện Coulomb sau cú bật ngược (0..1) */
  readonly shockBlast: number;
  /** Đang ở trạng thái bừng sáng khám phá cấu trúc rỗng & hạt nhân (0..1) */
  readonly discoveryReveal: number;
  /** Hiển thị vệt đuôi năng lượng của hạt Alpha */
  readonly trailPoints: readonly { readonly x: number; readonly y: number }[];
};

function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SubatomicRutherfordCanvas: React.FC<SubatomicRutherfordCanvasProps> = ({
  alphaX,
  alphaY,
  nucleusX,
  nucleusY,
  approachTension,
  shockBlast,
  discoveryReveal,
  trailPoints,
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
    ctx.clearRect(0, 0, width, height);

    // 1. Bụi lượng tử & không gian bên trong lá vàng (Au)
    const rng = mulberry32(21079);
    for (let i = 0; i < 48; i++) {
      const bx = rng() * width;
      const by = rng() * height;
      const r = 1.0 + rng() * 2.2;
      const ph = rng() * Math.PI * 2;
      const px = (bx + Math.sin(t * 0.5 + ph) * 16 + width) % width;
      const py = (by + Math.cos(t * 0.4 + ph) * 12 + height) % height;
      const al = 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph));
      ctx.fillStyle = `rgba(186, 230, 253, ${al.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Vỏ mây electron khổng lồ (~10^-10 m) chứng minh 99.99% nguyên tử là khoảng không rỗng!
    const atomRadii = [430, 315];
    for (let idx = 0; idx < atomRadii.length; idx++) {
      const rad = atomRadii[idx];
      ctx.save();
      ctx.beginPath();
      ctx.arc(nucleusX, nucleusY, rad, 0, Math.PI * 2);
      ctx.strokeStyle =
        discoveryReveal > 0.05
          ? `rgba(56, 248, 198, ${(0.18 + 0.32 * discoveryReveal).toFixed(3)})`
          : "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = idx === 0 ? 2.2 : 1.4;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = frame * (idx === 0 ? -0.8 : 0.6);
      ctx.stroke();

      // Các hạt electron bé xíu chuyển động trên quỹ đạo xa tít ngoài rìa
      for (let e = 0; e < 3; e++) {
        const ang = t * (0.9 + idx * 0.4) + (e * Math.PI * 2) / 3 + idx;
        const ex = nucleusX + Math.cos(ang) * rad;
        const ey = nucleusY + Math.sin(ang) * rad;
        ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Các tia hạt Alpha phụ ở xa tâm đi XUYÊN THẲNG QUA khoảng không rỗng của nguyên tử!
    const passBeamsY = [nucleusY - 250, nucleusY + 245, nucleusY - 165];
    passBeamsY.forEach((by, bIdx) => {
      const speed = 640 + bIdx * 90;
      const headX = ((t * speed + bIdx * 520) % (width + 360)) - 180;
      const grad = ctx.createLinearGradient(headX - 170, by, headX, by);
      grad.addColorStop(0, "rgba(251, 191, 36, 0)");
      grad.addColorStop(1, "rgba(251, 191, 36, 0.42)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(headX - 170, by);
      ctx.lineTo(headX, by);
      ctx.stroke();

      ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
      ctx.beginPath();
      ctx.arc(headX, by, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Vệt quỹ đạo Hyperbol rực sáng của nhân vật Alpha chính
    if (trailPoints.length > 1) {
      ctx.save();
      for (let i = 1; i < trailPoints.length; i++) {
        const p0 = trailPoints[i - 1];
        const p1 = trailPoints[i];
        const u = i / trailPoints.length;
        ctx.strokeStyle = `rgba(251, 191, 36, ${(u * 0.78).toFixed(3)})`;
        ctx.lineWidth = 3 + u * 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Trường điện xuyên tâm Coulomb E & Sóng xung kích bật ngược!
    const fieldStrength = Math.max(0.18, approachTension * 0.85, shockBlast, discoveryReveal * 0.9);
    const glowRadius = 55 + shockBlast * 150 + discoveryReveal * 45;
    const coreGrad = ctx.createRadialGradient(
      nucleusX,
      nucleusY,
      4,
      nucleusX,
      nucleusY,
      glowRadius,
    );
    coreGrad.addColorStop(0, "#FFFBEB");
    coreGrad.addColorStop(0.25, `rgba(251, 191, 36, ${(0.85 * fieldStrength).toFixed(3)})`);
    coreGrad.addColorStop(0.6, `rgba(244, 63, 94, ${(0.45 * fieldStrength).toFixed(3)})`);
    coreGrad.addColorStop(1, "rgba(244, 63, 94, 0)");

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(nucleusX, nucleusY, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Vòng sóng xung kích lực đẩy tĩnh điện khi Alpha tiến sát hạt nhân dương +79e
    if (shockBlast > 0.02) {
      const ringR = 28 + (1 - shockBlast) * 230;
      ctx.strokeStyle = `rgba(253, 224, 71, ${(shockBlast * 0.95).toFixed(3)})`;
      ctx.lineWidth = 4.5 * shockBlast + 1.5;
      ctx.beginPath();
      ctx.arc(nucleusX, nucleusY, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Tia hồ quang lực đẩy giữa Hạt nhân (+Ze) và Hạt Alpha (+2e)
      ctx.strokeStyle = `rgba(251, 113, 133, ${(shockBlast * 0.9).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(nucleusX, nucleusY);
      const midX = (nucleusX + alphaX) * 0.5 + Math.sin(frame * 1.7) * 18;
      const midY = (nucleusY + alphaY) * 0.5 - Math.cos(frame * 1.9) * 18;
      ctx.quadraticCurveTo(midX, midY, alphaX, alphaY);
      ctx.stroke();
    }

    // Hạt nhân Vàng (+Ze) siêu nhỏ, siêu đặc ở chính tâm nguyên tử!
    const nucCoreR = 14 + discoveryReveal * 8;
    ctx.fillStyle = "#F59E0B";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(nucleusX, nucleusY, nucCoreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, [
    frame,
    fps,
    width,
    height,
    alphaX,
    alphaY,
    nucleusX,
    nucleusY,
    approachTension,
    shockBlast,
    discoveryReveal,
    trailPoints,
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
