import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  Track,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  AlphaParticleCharacter,
  CameraRig2D,
  LinhCharacterTHPT,
  ParallaxPlane,
  STUDIO_FONTS,
  SubatomicRutherfordCanvas,
  SubtitleBar,
  type AlphaMood,
  type CameraShotKeyframe,
  type LinhEmotion,
  type LinhRightGesture,
} from "../../studio";
import {
  ALPHA_LIPSYNC,
  BAI21_CAPTIONS,
  BAI21_TIMING,
  LINH_LIPSYNC,
} from "./timeline-data";

export const Bai21DemoSchema = z.object({
  lessonBadge: z.string(),
  showSubtitles: z.boolean(),
  musicGain: z.number().min(0).max(1.5),
  sfxGain: z.number().min(0).max(1.5),
});

export type Bai21DemoProps = z.infer<typeof Bai21DemoSchema>;

function computeBlink(frame: number, starts: readonly number[]): number {
  for (const st of starts) {
    const d = frame - st;
    if (d >= 0 && d <= 8) {
      if (d <= 2) return d / 2;
      if (d <= 4) return 1;
      return Math.max(0, 1 - (d - 4) / 4);
    }
  }
  return 0;
}

// Quỹ đạo vật lí thực của hạt Alpha: tiến vào gần tâm Hạt nhân Vàng (1340, 510) rồi bị lực đẩy Coulomb hất ngược góc ~135 độ!
function computeAlphaTrajectory(frame: number): {
  readonly x: number;
  readonly y: number;
  readonly rotDeg: number;
  readonly stretchX: number;
  readonly squashY: number;
  readonly mood: AlphaMood;
} {
  const fLaunch = BAI21_TIMING.frameLaunchStart;
  const fSilence = BAI21_TIMING.frameSilenceStart;
  const fImpact = BAI21_TIMING.frameImpactShock;

  if (frame < fLaunch) {
    // Đứng nhún nhảy tự tin bên trái chuẩn bị xuất phát
    const bob = Math.sin(frame * 0.22) * 8;
    return {
      x: 430,
      y: 540 + bob,
      rotDeg: Math.sin(frame * 0.14) * 3,
      stretchX: 1,
      squashY: 1,
      mood: "smug-confident",
    };
  }

  // Pha lấy đà Anticipation (7 frames đầu khi bắt đầu lao)
  if (frame < fLaunch + 7) {
    const u = (frame - fLaunch) / 7;
    return {
      x: 430 - u * 68,
      y: 540 + u * 6,
      rotDeg: -8 * u,
      stretchX: 1 - 0.14 * u,
      squashY: 1 + 0.14 * u,
      mood: "charging-sprint",
    };
  }

  // Pha lao nhanh về phía lá vàng
  if (frame < fSilence) {
    const x = interpolate(frame, [fLaunch + 7, fSilence], [362, 1065], {
      easing: Easing.bezier(0.18, 0.85, 0.32, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const y = interpolate(frame, [fLaunch + 7, fSilence], [546, 524], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      x,
      y,
      rotDeg: -2,
      stretchX: 1.26,
      squashY: 0.82,
      mood: "charging-sprint",
    };
  }

  // KHOẢNG LẶNG HỒI HỘP (Slow-in giảm tốc mạnh do lực đẩy tĩnh điện tăng vọt 1/r^2 trước hạt nhân!)
  if (frame < fImpact) {
    const x = interpolate(frame, [fSilence, fImpact], [1065, 1236], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const y = interpolate(frame, [fSilence, fImpact], [524, 496], {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const u = (frame - fSilence) / Math.max(1, fImpact - fSilence);
    return {
      x,
      y,
      rotDeg: -12 * u,
      stretchX: 1.22 - 0.34 * u,
      squashY: 0.84 + 0.32 * u,
      mood: u > 0.65 ? "impact-shock" : "charging-sprint",
    };
  }

  // KHOẢNH KHẮC BẤT NGỜ: Bị đẩy bật ngược theo nhánh Hyperbol góc tán xạ lớn (~135 độ)!
  if (frame < fImpact + 26) {
    const x = interpolate(frame, [fImpact, fImpact + 26], [1236, 650], {
      easing: Easing.bezier(0.12, 0.92, 0.24, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const y = interpolate(frame, [fImpact, fImpact + 26], [496, 308], {
      easing: Easing.bezier(0.12, 0.92, 0.24, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const hitU = (frame - fImpact) / 26;
    const squash = hitU < 0.2 ? 0.72 : 1.0 + Math.sin(hitU * Math.PI * 3) * 0.08 * (1 - hitU);
    return {
      x,
      y,
      rotDeg: -18 - Math.sin(hitU * Math.PI * 2) * 24 * (1 - hitU),
      stretchX: squash,
      squashY: 2 - squash,
      mood: "impact-shock",
    };
  }

  // Trôi lơ lửng choáng váng ngơ ngác hỏi "Ủa trời?! Cái gì vừa đẩy tui vậy?"
  const settleT = (frame - (fImpact + 26)) / 30;
  return {
    x: 650 - Math.min(28, settleT * 12),
    y: 308 + Math.sin(settleT * 3.5) * 9,
    rotDeg: Math.sin(settleT * 4.2) * 6,
    stretchX: 1,
    squashY: 1,
    mood: "dizzy-confused",
  };
}

export const Bai21CauTrucHatNhan: React.FC<Bai21DemoProps> = ({
  lessonBadge,
  showSubtitles,
  musicGain,
  sfxGain,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const fDive = BAI21_TIMING.frameDiveTransition;
  const fLaunch = BAI21_TIMING.frameLaunchStart;
  const fSilence = BAI21_TIMING.frameSilenceStart;
  const fImpact = BAI21_TIMING.frameImpactShock;
  const fReveal = BAI21_TIMING.frameDiscoveryReveal;
  const totalF = BAI21_TIMING.totalFrames;

  // Độ mờ chuyển cảnh mượt mà giữa Phòng thí nghiệm Vật lí THPT <-> Thế giới Hạ nguyên tử Lá Vàng
  const subatomicOpacity =
    frame < fReveal - 6
      ? interpolate(frame, [fDive - 6, fDive + 12], [0, 1], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [fReveal - 6, fReveal + 12], [1, 0], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const labOpacity = 1 - subatomicOpacity;
  const isFinalAct = frame >= fReveal - 6;

  // === CAMERA ĐIỆN ẢNH CHO PHÒNG THÍ NGHIỆM (CẢNH 1 & CẢNH 5) ===
  const labCameraKeys: readonly CameraShotKeyframe[] = useMemo(
    () => [
      { frame: 0, panX: -18, panY: 10, zoom: 1.02, rollDeg: 0 },
      { frame: Math.round(BAI21_TIMING.tLinh1Start * 30), panX: -55, panY: -8, zoom: 1.12, rollDeg: 0 },
      { frame: fDive - 8, panX: 35, panY: -6, zoom: 1.15, rollDeg: -0.2 },
      // Zoom xuyên qua buồng chân không lá vàng Au!
      { frame: fDive + 12, panX: 330, panY: 42, zoom: 2.35, rollDeg: 0 },
      // Pull-back mượt mà ở Cảnh 5 khi Linh phát hiện ra cấu trúc hạt nhân!
      { frame: fReveal - 6, panX: 220, panY: 20, zoom: 1.45, rollDeg: 0 },
      { frame: fReveal + 16, panX: 38, panY: -14, zoom: 1.14, rollDeg: 0 },
      { frame: totalF, panX: 52, panY: -18, zoom: 1.18, rollDeg: 0 },
    ],
    [fDive, fReveal, totalF],
  );

  // === CAMERA ĐIỆN ẢNH CHO THẾ GIỚI HẠ NGUYÊN TỬ (CẢNH 2, 3, 4) ===
  const subatomicCameraKeys: readonly CameraShotKeyframe[] = useMemo(
    () => [
      { frame: fDive - 4, panX: -180, panY: 0, zoom: 0.92, rollDeg: 0 },
      { frame: fDive + 14, panX: -135, panY: 12, zoom: 1.08, rollDeg: 0 },
      { frame: fLaunch, panX: -115, panY: 10, zoom: 1.12, rollDeg: -0.3 },
      // Bám sát hạt Alpha lao vào vùng lặng trước hạt nhân!
      { frame: fSilence, panX: 120, panY: 4, zoom: 1.22, rollDeg: 0.4 },
      { frame: fImpact - 1, panX: 215, panY: -6, zoom: 1.32, rollDeg: 0.8 },
      // Giật máy nhẹ & mở rộng khung bắt trọn đường bật ngược 135 độ của Alpha!
      { frame: fImpact + 5, panX: 165, panY: -32, zoom: 1.16, rollDeg: -1.6 },
      { frame: fImpact + 26, panX: -35, panY: -68, zoom: 1.12, rollDeg: 0 },
      { frame: fReveal + 10, panX: -20, panY: -55, zoom: 1.15, rollDeg: 0 },
    ],
    [fDive, fLaunch, fSilence, fImpact, fReveal],
  );

  // === DIỄN XUẤT CƠ THỂ & GƯƠNG MẶT CỦA LINH (THPT) ===
  const fHesitationEnd = Math.round((BAI21_TIMING.tLinh1Start + 1.35) * fps);
  const linhEmotion: LinhEmotion = isFinalAct
    ? "eureka-joy"
    : frame < Math.round(BAI21_TIMING.tLinh1Start * fps)
      ? "watching-intently"
      : frame < fHesitationEnd
        ? "pondering"
        : "curious-question";

  const linhRightGesture: LinhRightGesture = isFinalAct
    ? "eureka-point"
    : frame < fHesitationEnd
      ? "chin-think"
      : "open-question";

  const linhRightX = isFinalAct
    ? interpolate(frame, [fReveal, fReveal + 18, totalF], [95, 168, 158], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(
        frame,
        [0, Math.round(BAI21_TIMING.tLinh1Start * fps), fHesitationEnd, fHesitationEnd + 16],
        [78, 34, 36, 148],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

  const linhRightY = isFinalAct
    ? interpolate(frame, [fReveal, fReveal + 18, totalF], [-120, -182, -172], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(
        frame,
        [0, Math.round(BAI21_TIMING.tLinh1Start * fps), fHesitationEnd, fHesitationEnd + 16],
        [-115, -242, -242, -158],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

  const linhHeadTurn = isFinalAct
    ? interpolate(frame, [fReveal, fReveal + 24, totalF], [0.55, 0.22, 0.16], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(frame, [0, fHesitationEnd, fHesitationEnd + 20, fDive], [0.45, -0.15, 0.48, 0.65], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const linhHeadTilt = isFinalAct
    ? interpolate(frame, [fReveal, fReveal + 20, totalF], [-4, 3.5, 1.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(frame, [0, fHesitationEnd, fHesitationEnd + 20], [1, -5.5, 3], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const linhBodyShiftY = isFinalAct
    ? interpolate(frame, [fReveal, fReveal + 12, fReveal + 26], [8, -10, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const linhBlink = computeBlink(frame, [24, 96, 174, 248, 468, 535]);

  const linhLip = LINH_LIPSYNC[Math.min(LINH_LIPSYNC.length - 1, Math.max(0, frame))] ?? {
    open: 0,
    viseme: "rest" as const,
  };
  const alphaLip = ALPHA_LIPSYNC[Math.min(ALPHA_LIPSYNC.length - 1, Math.max(0, frame))] ?? {
    open: 0,
    viseme: "rest" as const,
  };

  // === TÍNH TOÁN VỊ TRÍ & VỆT QUỸ ĐẠO HYPERBOL CỦA HẠT ALPHA ===
  const alphaPose = computeAlphaTrajectory(frame);
  const trailPoints = useMemo(() => {
    if (frame < fLaunch + 6) return [];
    const pts: { x: number; y: number }[] = [];
    const startSampleF = Math.max(fLaunch + 6, frame - 34);
    for (let sf = startSampleF; sf <= frame; sf += 2) {
      const p = computeAlphaTrajectory(sf);
      pts.push({ x: p.x, y: p.y });
    }
    return pts;
  }, [frame, fLaunch]);

  const approachTension =
    frame >= fSilence && frame <= fImpact
      ? (frame - fSilence) / Math.max(1, fImpact - fSilence)
      : 0;

  const shockBlast =
    frame >= fImpact && frame <= fImpact + 28
      ? Math.max(0, 1 - (frame - fImpact) / 28)
      : 0;

  const discoveryProg = interpolate(frame, [fReveal, fReveal + 24], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B19" }}>
      {/* ===================================================================== */}
      {/* THẾ GIỚI 1: PHÒNG THÍ NGHIỆM VẬT LÍ HẠT NHÂN THPT (CẢNH 1 & CẢNH 5)   */}
      {/* ===================================================================== */}
      {labOpacity > 0.005 ? (
        <AbsoluteFill style={{ opacity: labOpacity }}>
          <CameraRig2D keyframes={labCameraKeys} handheldAmount={0.32} vignetteOpacity={0.25}>
            {/* Lớp nền xa: Tường phòng thí nghiệm, cửa sổ chiều tà & Bảng đen Bài 21 */}
            <ParallaxPlane depth={0.46}>
              <svg width={1920} height={1080} viewBox="0 0 1920 1080">
                <defs>
                  <linearGradient id="b21Wall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1E293B" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                  <linearGradient id="b21Window" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" />
                    <stop offset="65%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#FDE68A" />
                  </linearGradient>
                </defs>
                <rect x={0} y={0} width={1920} height={1080} fill="url(#b21Wall)" />

                {/* Cửa sổ chiều hoàng hôn bên trái */}
                <g transform="translate(86, 88)">
                  <rect
                    x={0}
                    y={0}
                    width={310}
                    height={450}
                    rx={10}
                    fill="url(#b21Window)"
                    stroke="#334155"
                    strokeWidth={10}
                  />
                  <line x1={155} y1={0} x2={155} y2={450} stroke="#334155" strokeWidth={7} />
                  <line x1={0} y1={225} x2={310} y2={225} stroke="#334155" strokeWidth={7} />
                </g>

                {/* Bảng từ xanh đậm Vật lí 12 — Bài 21 Cấu trúc hạt nhân */}
                <g transform="translate(476, 78)">
                  <rect
                    x={0}
                    y={0}
                    width={1060}
                    height={430}
                    rx={14}
                    fill="#132F2B"
                    stroke="#475569"
                    strokeWidth={12}
                  />
                  <text
                    x={44}
                    y={58}
                    fontFamily={STUDIO_FONTS.sans}
                    fontSize={27}
                    fontWeight={800}
                    fill="#F8FAFC"
                  >
                    BÀI 21: CẤU TRÚC HẠT NHÂN • THÍ NGHIỆM TÁN XẠ HẠT ALPHA
                  </text>
                  <line x1={44} y1={76} x2={820} y2={76} stroke="#38F8C6" strokeWidth={2.5} opacity={0.6} />

                  {/* Sơ đồ đối chiếu: Giả thuyết đặc kín vs Thực nghiệm lá vàng Au */}
                  <g transform="translate(88, 155)">
                    <circle cx={60} cy={45} r={44} fill="rgba(56, 189, 248, 0.25)" stroke="#7DD3FC" strokeWidth={3} />
                    <text x={60} y={52} textAnchor="middle" fontFamily={STUDIO_FONTS.sans} fontSize={18} fontWeight={700} fill="#E0F2FE">
                      Đặc kín?
                    </text>
                    <path d="M 135 45 L 205 45" stroke="#FDE047" strokeWidth={3.5} strokeDasharray="7 6" />
                    <text x={170} y={30} textAnchor="middle" fontFamily={STUDIO_FONTS.mono} fontSize={22} fontWeight={800} fill="#FDE047">
                      vs
                    </text>
                    <line x1={250} y1={-5} x2={250} y2={98} stroke="#FBBF24" strokeWidth={7} strokeLinecap="round" />
                    <text x={250} y={124} textAnchor="middle" fontFamily={STUDIO_FONTS.sans} fontSize={17} fill="#FDE68A">
                      Lá vàng Au
                    </text>
                    <path d="M 195 25 L 320 25 M 195 65 L 320 65" stroke="#38F8C6" strokeWidth={2.6} />
                    <path d="M 195 45 L 245 45 L 202 8" fill="none" stroke="#FB7185" strokeWidth={3.4} />
                  </g>
                </g>
              </svg>
            </ParallaxPlane>

            {/* Lớp sân khấu chính: Nhân vật Linh THPT + Bàn thí nghiệm + Buồng tán xạ Rutherford + Hologram Khám phá */}
            <ParallaxPlane depth={1.0}>
              <svg width={1920} height={1080} viewBox="0 0 1920 1080">
                {/* Nữ sinh THPT Khánh Linh */}
                <LinhCharacterTHPT
                  x={565}
                  y={748}
                  scale={1.04}
                  emotion={linhEmotion}
                  torsoLeanDeg={isFinalAct ? 3.2 : 1.8}
                  bodyShiftY={linhBodyShiftY}
                  headTurn={linhHeadTurn}
                  headTiltDeg={linhHeadTilt}
                  gazeX={isFinalAct ? 0.55 : frame < fHesitationEnd ? -0.35 : 0.45}
                  gazeY={isFinalAct ? -0.15 : 0.12}
                  blink={linhBlink}
                  viseme={linhLip.viseme}
                  mouthOpen={linhLip.open}
                  rightGesture={linhRightGesture}
                  rightHandTarget={{ x: linhRightX, y: linhRightY }}
                  holdingSolidMarble={!isFinalAct}
                  leftHandTarget={isFinalAct ? { x: -102, y: -122 } : { x: -118, y: -158 }}
                  hairSwayDeg={Math.sin(t * 2.6) * 3.5}
                  breath={0.5 + 0.5 * Math.sin(t * 2.3)}
                />

                {/* Bàn thí nghiệm Vật lí hiện đại */}
                <rect x={30} y={732} width={1860} height={348} fill="#0F172A" />
                <polygon
                  points="60,698 1860,698 1895,734 25,734"
                  fill="#334155"
                  stroke="#0F172A"
                  strokeWidth={3}
                />
                <rect x={25} y={734} width={1870} height={22} fill="#1E293B" />

                {/* THIẾT BỊ THÍ NGHIỆM TÁN XẠ HẠT ALPHA CỦA RUTHERFORD TRÊN BÀN */}
                <g transform="translate(1245, 616)">
                  {/* Chân đế buồng chân không */}
                  <rect x={-210} y={68} width={420} height={24} rx={8} fill="#475569" stroke="#0F172A" strokeWidth={3} />
                  {/* Nguồn phóng xạ phát chùm hạt Alpha bên trái */}
                  <rect x={-195} y={-8} width={86} height={56} rx={10} fill="#334155" stroke="#0F172A" strokeWidth={3} />
                  <circle cx={-152} cy={20} r={12} fill="#F59E0B" />
                  {/* Tia sáng chùm hạt Alpha */}
                  <line x1={-108} y1={20} x2={34} y2={20} stroke="#FDE047" strokeWidth={4.5} opacity={0.88} />

                  {/* Buồng kính chân không tròn chứa Lá Vàng (Au) mỏng */}
                  <ellipse
                    cx={42}
                    cy={18}
                    rx={116}
                    ry={62}
                    fill="rgba(15, 23, 42, 0.86)"
                    stroke="#38BDF8"
                    strokeWidth={4}
                  />
                  {/* Màn huỳnh quang ZnS bao quanh */}
                  <ellipse
                    cx={42}
                    cy={18}
                    rx={98}
                    ry={48}
                    fill="none"
                    stroke="#38F8C6"
                    strokeWidth={3}
                    strokeDasharray="14 8"
                  />
                  {/* Lá vàng Au đặt chính tâm buồng */}
                  <rect
                    x={37}
                    y={-18}
                    width={10}
                    height={72}
                    rx={3}
                    fill="#FBBF24"
                    stroke="#FEF3C7"
                    strokeWidth={2}
                  />
                </g>

                {/* HOLOGRAM KHÁM PHÁ CẤU TRÚC NGUYÊN TỬ RỖNG & HẠT NHÂN +Ze (CẢNH 5) */}
                {isFinalAct ? (
                  <g
                    transform={`translate(1285, 375) scale(${(0.75 + 0.25 * discoveryProg).toFixed(3)})`}
                    opacity={discoveryProg}
                  >
                    {/* Vùng chiếu Hologram */}
                    <circle
                      cx={0}
                      cy={0}
                      r={205}
                      fill="rgba(8, 47, 73, 0.62)"
                      stroke="#38F8C6"
                      strokeWidth={2.8}
                      strokeDasharray="10 8"
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={142}
                      fill="none"
                      stroke="rgba(125, 211, 252, 0.42)"
                      strokeWidth={1.8}
                    />
                    {/* Các đường xuyên thẳng chứng tỏ nguyên tử gần như rỗng hoàn toàn */}
                    <line x1={-190} y1={-88} x2={190} y2={-88} stroke="#FDE047" strokeWidth={2.6} opacity={0.75} />
                    <line x1={-190} y1={92} x2={190} y2={92} stroke="#FDE047" strokeWidth={2.6} opacity={0.75} />
                    {/* Đường lệch mạnh khi gặp hạt nhân +Ze */}
                    <path
                      d="M -195 16 Q -32 14, -22 2 L -138 -112"
                      fill="none"
                      stroke="#FB7185"
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    {/* Hạt nhân +Ze siêu nhỏ nằm ở tâm */}
                    <circle cx={0} cy={0} r={34} fill="rgba(251, 191, 36, 0.28)" />
                    <circle cx={0} cy={0} r={16} fill="#F59E0B" stroke="#FEF08A" strokeWidth={3} />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontFamily={STUDIO_FONTS.mono}
                      fontSize={13}
                      fontWeight={800}
                      fill="#0F172A"
                    >
                      +Ze
                    </text>
                    <text
                      x={0}
                      y={176}
                      textAnchor="middle"
                      fontFamily={STUDIO_FONTS.sans}
                      fontSize={21}
                      fontWeight={800}
                      fill="#A7F3D0"
                    >
                      Nguyên tử rỗng • Tâm là Hạt nhân (+Ze)
                    </text>

                    {/* Nhân vật Alpha xuất hiện thu nhỏ cạnh đường bật ngược mỉm cười thán phục */}
                    <AlphaParticleCharacter
                      x={-135}
                      y={-118}
                      scale={0.48}
                      mood="smug-confident"
                      gazeX={0.6}
                      gazeY={0.5}
                      viseme="rest"
                      mouthOpen={0}
                      spinPhase={t * 3.2}
                    />
                  </g>
                ) : null}
              </svg>
            </ParallaxPlane>
          </CameraRig2D>
        </AbsoluteFill>
      ) : null}

      {/* ===================================================================== */}
      {/* THẾ GIỚI 2: BÊN TRONG LÁ VÀNG HẠ NGUYÊN TỬ (CẢNH 2, 3, 4)             */}
      {/* ===================================================================== */}
      {subatomicOpacity > 0.005 ? (
        <AbsoluteFill style={{ opacity: subatomicOpacity }}>
          <CameraRig2D
            keyframes={subatomicCameraKeys}
            handheldAmount={frame >= fSilence && frame < fImpact ? 0.08 : 0.45}
            vignetteOpacity={frame >= fSilence && frame < fImpact ? 0.52 : 0.3}
          >
            {/* Lớp mạng tinh thể nguyên tử Vàng (Au) xa phía sau */}
            <ParallaxPlane depth={0.5}>
              <svg width={1920} height={1080} viewBox="0 0 1920 1080">
                <defs>
                  <radialGradient id="subSpaceGrad" cx="65%" cy="48%" r="75%">
                    <stop offset="0%" stopColor="#172554" />
                    <stop offset="60%" stopColor="#0B1120" />
                    <stop offset="100%" stopColor="#040711" />
                  </radialGradient>
                </defs>
                <rect x={0} y={0} width={1920} height={1080} fill="url(#subSpaceGrad)" />
                {/* Các nguyên tử Vàng lân cận mờ xa tạo chiều sâu không gian vi mô */}
                {[
                  { cx: 340, cy: 210, r: 130 },
                  { cx: 380, cy: 860, r: 145 },
                  { cx: 1680, cy: 205, r: 125 },
                  { cx: 1660, cy: 850, r: 140 },
                ].map((at, idx) => (
                  <g key={idx} opacity={0.22}>
                    <circle
                      cx={at.cx}
                      cy={at.cy}
                      r={at.r}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth={1.6}
                      strokeDasharray="8 8"
                    />
                    <circle cx={at.cx} cy={at.cy} r={6} fill="#F59E0B" />
                  </g>
                ))}
              </svg>
            </ParallaxPlane>

            {/* Lớp sân khấu chính Hạ nguyên tử: Canvas 2D Trường Coulomb + Nhân vật Hạt Alpha */}
            <ParallaxPlane depth={1.0}>
              <SubatomicRutherfordCanvas
                alphaX={alphaPose.x}
                alphaY={alphaPose.y}
                nucleusX={1340}
                nucleusY={510}
                approachTension={approachTension}
                shockBlast={shockBlast}
                discoveryReveal={0}
                trailPoints={trailPoints}
              />
              <svg
                width={1920}
                height={1080}
                viewBox="0 0 1920 1080"
                style={{ position: "absolute", inset: 0 }}
              >
                {/* Nhãn hạt nhân bí ẩn phát lộ sau cú va chạm tĩnh điện */}
                {frame >= fImpact ? (
                  <g
                    transform="translate(1340, 568)"
                    opacity={interpolate(frame, [fImpact, fImpact + 14], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}
                  >
                    <rect x={-82} y={-16} width={164} height={32} rx={16} fill="rgba(15, 23, 42, 0.85)" stroke="#FBBF24" strokeWidth={1.8} />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontFamily={STUDIO_FONTS.sans}
                      fontSize={16}
                      fontWeight={700}
                      fill="#FDE68A"
                    >
                      Điện tích dương +Ze!
                    </text>
                  </g>
                ) : null}

                {/* Nhân vật Hạt Alpha (He2+) diễn xuất tự tin -> bứt tốc -> bật ngửa sửng sốt! */}
                <AlphaParticleCharacter
                  x={alphaPose.x}
                  y={alphaPose.y}
                  scale={1.05}
                  rotationDeg={alphaPose.rotDeg}
                  stretchX={alphaPose.stretchX}
                  squashY={alphaPose.squashY}
                  mood={alphaPose.mood}
                  gazeX={frame < fImpact ? 0.8 : 0.65}
                  gazeY={frame < fImpact ? 0.0 : 0.45}
                  viseme={alphaLip.viseme}
                  mouthOpen={alphaLip.open}
                  spinPhase={t * (frame >= fLaunch && frame < fImpact ? 9.5 : 3.4)}
                />
              </svg>
            </ParallaxPlane>
          </CameraRig2D>
        </AbsoluteFill>
      ) : null}

      {/* Nhãn tập phim góc trái trên (Editable trực tiếp trong Remotion Studio) */}
      <Interactive.Div
        name="Episode badge Bai 21"
        style={{
          position: "absolute",
          top: 34,
          left: 44,
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.82)",
          border: "1.5px solid rgba(56, 248, 198, 0.5)",
          color: "#F8FAFC",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 21,
          fontWeight: 700,
          letterSpacing: "0.02em",
        }}
      >
        {lessonBadge}
      </Interactive.Div>

      {/* Phụ đề tiếng Việt phân màu nhân vật (Dẫn chuyện / Linh / Alpha) */}
      {showSubtitles ? <SubtitleBar captions={BAI21_CAPTIONS} speakerLabel="Linh" /> : null}

      {/* ===================================================================== */}
      {/* 3 STEMS WAV CHUẨN 48kHz ĐỒNG BỘ TỪ 0.000s (7 LỚP ÂM THANH ĐIỆN ẢNH)   */}
      {/* ===================================================================== */}
      <Track name="1-2. Loi Thoai Nhan Vat va Dan Chuyen (Saigon 48kHz)">
        <Audio
          name="Dialogue and Narration Stem"
          src={staticFile("audio/bai-21-cau-truc-hat-nhan/stems/dialogue-stem.wav")}
          durationInFrames={totalF}
          volume={1}
        />
      </Track>

      <Track name="3. Nhac Nen Phieu Luu Khoa Hoc (5 Cam Xuc + Auto-Ducked)">
        <Audio
          name="Dynamic Adventure Score Stem"
          src={staticFile("audio/bai-21-cau-truc-hat-nhan/stems/music-stem.wav")}
          durationInFrames={totalF}
          volume={musicGain}
        />
      </Track>

      <Track name="4-7. Moi Truong Chuyen Dong Bat Ngo Kham Pha (SFX)">
        <Audio
          name="Lab Ambience Motion Shock Discovery Stem"
          src={staticFile("audio/bai-21-cau-truc-hat-nhan/stems/sfx-stem.wav")}
          durationInFrames={totalF}
          volume={sfxGain}
        />
      </Track>
    </AbsoluteFill>
  );
};
