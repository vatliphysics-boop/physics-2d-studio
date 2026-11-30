import { Audio } from "@remotion/media";
import React from "react";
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
  CameraRig2D,
  PhysicsLabStage,
  STUDIO_FONTS,
  StudentCharacter,
  SubtitleBar,
  type CameraShotKeyframe,
  type HandGesture,
  type StudentExpression,
} from "../../studio";
import { LESSON_CAPTIONS, LIPSYNC_TRACK, VOICE_LINES } from "./voice-data";

export const PhysicsLabPilotSchema = z.object({
  studentName: z.string(),
  lessonTitle: z.string(),
  showSubtitles: z.boolean(),
  ambientVolume: z.number().min(0).max(1),
});

export type PhysicsLabPilotProps = z.infer<typeof PhysicsLabPilotSchema>;

// Lịch chớp mắt tự nhiên (2 frame khép -> 2 frame giữ -> 4 frame mở êm)
function computeNaturalBlink(frame: number, blinkStarts: readonly number[]): number {
  for (const start of blinkStarts) {
    const local = frame - start;
    if (local >= 0 && local <= 8) {
      if (local <= 2) return local / 2;
      if (local <= 4) return 1;
      return Math.max(0, 1 - (local - 4) / 4);
    }
  }
  return 0;
}

const CAMERA_STORYBOARD: readonly CameraShotKeyframe[] = [
  // 0.0s: Toàn cảnh trung bình phòng thí nghiệm tràn nắng
  { frame: 0, panX: -28, panY: 8, zoom: 1.02, rollDeg: 0 },
  // 2.6s: Máy quay dolly nhẹ theo tay Minh Anh chuẩn bị bật công tắc thí nghiệm
  { frame: 78, panX: 36, panY: 2, zoom: 1.09, rollDeg: -0.25 },
  // 4.4s: Push-in điện ảnh bắt trọn biểu cảm ngạc nhiên của Minh Anh & sóng dao động ký bừng sáng
  { frame: 132, panX: 112, panY: -22, zoom: 1.21, rollDeg: 0.2 },
  // 7.8s -> 10.0s: Giữ khung trung cận ấm áp khi Minh Anh giải thích và mỉm cười
  { frame: 234, panX: 92, panY: -28, zoom: 1.24, rollDeg: 0 },
  { frame: 300, panX: 88, panY: -26, zoom: 1.24, rollDeg: 0 },
];

export const PhysicsLabPilot10s: React.FC<PhysicsLabPilotProps> = ({
  studentName,
  lessonTitle,
  showSubtitles,
  ambientVolume,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 1. Vật lí thí nghiệm: Công tắc bật tại frame 86 (2.87s) -> nam châm lao xuyên cuộn dây & dao động
  const switchAngleDeg = interpolate(frame, [82, 89], [-26, 26], {
    easing: Easing.bezier(0.2, 0.9, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isSwitchOn = frame >= 86;

  // Chuyển động thanh nam châm: đẩy sâu vào cuộn dây từ frame 88 -> 124 rồi dao động điều hòa tạo biến thiên từ thông liên tục
  const magnetEngage = interpolate(frame, [87, 122], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const magnetOscillation =
    frame >= 88 ? Math.sin(((frame - 88) / fps) * Math.PI * 2.6) * 48 * magnetEngage : 0;
  const magnetSlidePx = magnetEngage * 138 + magnetOscillation;

  // Cường độ cảm ứng điện từ tỉ lệ với tốc độ biến thiên từ thông
  const inductionIntensity =
    frame < 87
      ? 0.04
      : interpolate(frame, [87, 102, 290], [0.1, 1.0, 0.78], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }) *
        (0.68 + 0.32 * Math.abs(Math.cos(((frame - 88) / fps) * Math.PI * 2.6)));

  const scopeActive = interpolate(frame, [92, 114], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 2. Diễn xuất cơ thể & biểu cảm nhân vật Minh Anh (Anticipation -> Action -> Overshoot Reaction -> Happy Settle)
  const expression: StudentExpression =
    frame < 74
      ? "curious"
      : frame < 94
        ? "anticipation"
        : frame < 134
          ? "surprised"
          : frame < 238
            ? "excited"
            : "happy";

  const torsoLeanDeg = interpolate(
    frame,
    [0, 68, 86, 112, 165, 250, 300],
    [4.5, 7.5, 10.5, -2.5, 3.5, 1.8, 2.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Trọng tâm cơ thể: nhún nhẹ lấy đà trước khi bấm công tắc (f74..86), nảy lên vui sướng khi sóng hiện ra (f104..122)
  const bodyBounceY = interpolate(
    frame,
    [0, 72, 85, 108, 126, 185, 210, 300],
    [0, 2, 11, -12, 0, -4, 0, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Góc xoay đầu 2.5D: ban đầu hướng sang bàn thí nghiệm (+0.65), sau đó quay về giao tiếp với khán giả (+0.15)
  const headTurn = interpolate(
    frame,
    [0, 95, 145, 195, 260, 300],
    [0.55, 0.72, 0.65, 0.18, 0.12, 0.15],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const headTiltDeg = interpolate(
    frame,
    [0, 55, 92, 122, 195, 260, 300],
    [-3, 4, 6, -5, 3.5, -2, -1.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Ánh mắt nhìn thực tế: theo dõi nam châm -> nhìn màn hình dao động ký -> nhìn thẳng vào người xem
  const gazeX = interpolate(
    frame,
    [0, 86, 106, 165, 200, 300],
    [0.55, 0.45, 0.88, 0.82, 0.05, 0.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const gazeY = interpolate(
    frame,
    [0, 86, 106, 165, 200, 300],
    [0.35, 0.48, 0.12, 0.08, 0.0, 0.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const blink = computeNaturalBlink(frame, [26, 98, 176, 258]);

  // Chuyển động cánh tay phải IK: nghỉ -> vươn bấm đúng tọa độ công tắc (166, -42) -> giơ lên ngạc nhiên -> chỉ vào dao động ký
  const rightHandX = interpolate(
    frame,
    [0, 68, 86, 96, 116, 152, 258, 300],
    [92, 125, 166, 156, 112, 168, 154, 114],
    {
      easing: Easing.bezier(0.32, 0, 0.28, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const rightHandY = interpolate(
    frame,
    [0, 68, 86, 96, 116, 152, 258, 300],
    [-78, -68, -42, -52, -162, -148, -142, -92],
    {
      easing: Easing.bezier(0.32, 0, 0.28, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const rightHandGesture: HandGesture =
    frame < 68
      ? "rest"
      : frame < 98
        ? "press-switch"
        : frame < 142
          ? "open-delight"
          : frame < 268
            ? "point-right"
            : "rest";

  // Đuôi tóc đung đưa trễ pha (Follow-through secondary motion)
  const hairSwayDeg =
    Math.sin(t * 3.2 - 0.65) * 4.5 +
    interpolate(frame, [96, 114, 132, 150], [0, 14, -8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const breathPhase = 0.5 + 0.5 * Math.sin(t * 2.4);

  // Khẩu hình lấy trực tiếp từ dữ liệu phân tích biên độ âm thanh giọng đọc miền Nam
  const lipFrame = LIPSYNC_TRACK[Math.min(LIPSYNC_TRACK.length - 1, Math.max(0, frame))] ?? {
    open: 0,
    viseme: "rest" as const,
  };

  const line1 = VOICE_LINES[0];
  const line2 = VOICE_LINES[1];

  return (
    <AbsoluteFill>
      {/* Sân khấu 2.5D Phòng thí nghiệm + Máy quay điện ảnh + Nhân vật Minh Anh */}
      <CameraRig2D keyframes={CAMERA_STORYBOARD} handheldAmount={0.38} vignetteOpacity={0.22}>
        <PhysicsLabStage
          switchAngleDeg={switchAngleDeg}
          isSwitchOn={isSwitchOn}
          magnetSlidePx={magnetSlidePx}
          inductionIntensity={inductionIntensity}
          scopeActive={scopeActive}
          lessonTitle={lessonTitle}
        >
          <StudentCharacter
            x={608}
            y={704}
            scale={1.06}
            studentName={studentName}
            expression={expression}
            torsoLeanDeg={torsoLeanDeg}
            bodyBounceY={bodyBounceY}
            headTurn={headTurn}
            headTiltDeg={headTiltDeg}
            gazeX={gazeX}
            gazeY={gazeY}
            blink={blink}
            viseme={lipFrame.viseme}
            mouthOpen={lipFrame.open}
            rightHandTarget={{ x: rightHandX, y: rightHandY }}
            rightHandGesture={rightHandGesture}
            hairSwayDeg={hairSwayDeg}
            breathPhase={breathPhase}
          />
        </PhysicsLabStage>
      </CameraRig2D>

      {/* Nhãn góc trên bên trái nhỏ gọn chuẩn kênh khoa học (Interactive editable trong Studio) */}
      <Interactive.Div
        name="Lesson corner badge"
        style={{
          position: "absolute",
          top: 36,
          left: 48,
          padding: "10px 20px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.76)",
          border: "1.5px solid rgba(56, 248, 198, 0.45)",
          color: "#F8FAFC",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.02em",
          opacity: interpolate(frame, [0, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        VẬT LÍ 12 • PHÒNG THÍ NGHIỆM 2D
      </Interactive.Div>

      {/* Phụ đề tiếng Việt đồng bộ từ (có thể bật/tắt trực tiếp trên thanh Props của Studio) */}
      {showSubtitles ? (
        <SubtitleBar captions={LESSON_CAPTIONS} speakerLabel="Minh Anh" />
      ) : null}

      {/* HỆ THỐNG MULTI-TRACK AUDIO ĐỒNG BỘ TRÊN TIMELINE REMOTION STUDIO */}
      <Track name="Voiceover Tieng Viet Mien Nam">
        {line1 ? (
          <Audio
            name="Thoai 1 - Quan sat cuon day"
            src={staticFile(line1.audioSrc)}
            from={line1.startFrame}
            durationInFrames={line1.durationFrames}
            volume={1}
          />
        ) : null}
        {line2 ? (
          <Audio
            name="Thoai 2 - Phat hien song cam ung"
            src={staticFile(line2.audioSrc)}
            from={line2.startFrame}
            durationInFrames={line2.durationFrames}
            volume={1}
          />
        ) : null}
      </Track>

      <Track name="Lab Sound Effects">
        <Audio
          name="Tieng bat cong tac thi nghiem"
          src={staticFile("sfx/switch-click.wav")}
          from={85}
          durationInFrames={10}
          volume={0.75}
        />
        <Audio
          name="Tieng song dao dong ky bung sang"
          src={staticFile("sfx/oscilloscope-chime.wav")}
          from={96}
          durationInFrames={54}
          volume={0.55}
        />
      </Track>

      <Audio
        name="Am nen phong thi nghiem Vat li"
        src={staticFile("sfx/lab-ambience.wav")}
        durationInFrames={10 * fps}
        volume={ambientVolume}
      />
    </AbsoluteFill>
  );
};
