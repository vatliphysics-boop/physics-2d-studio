import React from "react";
import type { VisemeCode } from "../../lessons/pilot-cam-ung-dien-tu/voice-data";
import { STUDIO_FONTS } from "../theme/typography";

export type StudentExpression =
  | "curious"
  | "anticipation"
  | "surprised"
  | "excited"
  | "happy";

export type HandGesture = "rest" | "press-switch" | "open-delight" | "point-right";

export type StudentCharacterProps = {
  /** Vị trí chân đế nhân vật theo trục X trên sân khấu 1920x1080 */
  readonly x: number;
  /** Vị trí ngang hông nhân vật theo trục Y */
  readonly y: number;
  readonly scale?: number;
  readonly studentName?: string;
  readonly expression: StudentExpression;
  /** Góc nghiêng thân trên (độ, dương = nghiêng về phía bàn thí nghiệm bên phải) */
  readonly torsoLeanDeg: number;
  /** Nhịp nhún trọng tâm cơ thể (px, dương = hạ thấp anticipation, âm = bật lên hào hứng) */
  readonly bodyBounceY: number;
  /** Góc xoay mặt 2.5D (-1 = nhìn sang trái, 0 = chính diện, +1 = xoay 3/4 sang phải) */
  readonly headTurn: number;
  /** Góc nghiêng đầu (độ) */
  readonly headTiltDeg: number;
  /** Hướng nhìn con ngươi (-1..1) */
  readonly gazeX: number;
  readonly gazeY: number;
  /** Độ nhắm mắt blink (0 = mở hoàn toàn, 1 = nhắm kín) */
  readonly blink: number;
  /** Khẩu hình miệng thực tế từ biên độ giọng nói */
  readonly viseme: VisemeCode;
  readonly mouthOpen: number;
  /** Tọa độ bàn tay phải trong hệ quy chiếu cục bộ của nhân vật (gốc tại hông 0,0) */
  readonly rightHandTarget: { readonly x: number; readonly y: number };
  readonly rightHandGesture: HandGesture;
  /** Độ đung đưa đuôi tóc phụ trợ (secondary motion follow-through, độ) */
  readonly hairSwayDeg: number;
  /** Nhịp thở lồng ngực (0..1) */
  readonly breathPhase: number;
};

type Vec2 = { readonly x: number; readonly y: number };

// Bộ giải Inverse Kinematics 2 xương chính xác giúp cánh tay không bao giờ gãy khớp hay co giãn sai tỉ lệ
function solveTwoBoneIK(
  shoulder: Vec2,
  target: Vec2,
  lenUpper: number,
  lenLower: number,
  bendDir: 1 | -1,
): { readonly elbow: Vec2; readonly wrist: Vec2 } {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const rawDist = Math.hypot(dx, dy) || 0.001;
  const minReach = Math.abs(lenUpper - lenLower) + 6;
  const maxReach = lenUpper + lenLower - 4;
  const dist = Math.max(minReach, Math.min(maxReach, rawDist));

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const clampedWrist: Vec2 = {
    x: shoulder.x + ux * dist,
    y: shoulder.y + uy * dist,
  };

  const cosAngle =
    (lenUpper * lenUpper + dist * dist - lenLower * lenLower) /
    (2 * lenUpper * dist);
  const clampedCos = Math.max(-1, Math.min(1, cosAngle));
  const angle = Math.acos(clampedCos);

  const baseAngle = Math.atan2(uy, ux);
  const elbowAngle = baseAngle + bendDir * angle;

  const elbow: Vec2 = {
    x: shoulder.x + Math.cos(elbowAngle) * lenUpper,
    y: shoulder.y + Math.sin(elbowAngle) * lenUpper,
  };

  return { elbow, wrist: clampedWrist };
}

function buildContinuousSleevePath(
  shoulder: Vec2,
  elbow: Vec2,
  wrist: Vec2,
  halfShoulder = 22,
  halfElbow = 19,
  halfWrist = 15,
): string {
  const u1x = elbow.x - shoulder.x;
  const u1y = elbow.y - shoulder.y;
  const l1 = Math.hypot(u1x, u1y) || 1;
  const n1x = -u1y / l1;
  const n1y = u1x / l1;

  const u2x = wrist.x - elbow.x;
  const u2y = wrist.y - elbow.y;
  const l2 = Math.hypot(u2x, u2y) || 1;
  const n2x = -u2y / l2;
  const n2y = u2x / l2;

  const nx = (n1x + n2x) * 0.5;
  const ny = (n1y + n2y) * 0.5;
  const nl = Math.hypot(nx, ny) || 1;
  const enx = nx / nl;
  const eny = ny / nl;

  const sOut = { x: shoulder.x + n1x * halfShoulder, y: shoulder.y + n1y * halfShoulder };
  const sIn = { x: shoulder.x - n1x * halfShoulder, y: shoulder.y - n1y * halfShoulder };
  const eOut = { x: elbow.x + enx * halfElbow, y: elbow.y + eny * halfElbow };
  const eIn = { x: elbow.x - enx * halfElbow, y: elbow.y - eny * halfElbow };
  const wOut = { x: wrist.x + n2x * halfWrist, y: wrist.y + n2y * halfWrist };
  const wIn = { x: wrist.x - n2x * halfWrist, y: wrist.y - n2y * halfWrist };

  return [
    `M ${sOut.x.toFixed(1)} ${sOut.y.toFixed(1)}`,
    `Q ${eOut.x.toFixed(1)} ${eOut.y.toFixed(1)} ${wOut.x.toFixed(1)} ${wOut.y.toFixed(1)}`,
    `L ${wIn.x.toFixed(1)} ${wIn.y.toFixed(1)}`,
    `Q ${eIn.x.toFixed(1)} ${eIn.y.toFixed(1)} ${sIn.x.toFixed(1)} ${sIn.y.toFixed(1)}`,
    "Z",
  ].join(" ");
}

const ExpressiveHand: React.FC<{
  readonly wrist: Vec2;
  readonly angleDeg: number;
  readonly gesture: HandGesture;
}> = ({ wrist, angleDeg, gesture }) => {
  return (
    <g transform={`translate(${wrist.x.toFixed(1)}, ${wrist.y.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
      {/* Cổ tay áo sơ mi xanh navy bên trong áo blouse */}
      <rect
        x={-8}
        y={-13}
        width={12}
        height={26}
        rx={5}
        fill="#274272"
        stroke="#1D2436"
        strokeWidth={2.4}
      />
      {gesture === "point-right" ? (
        <g>
          {/* Lòng bàn tay + ngón trỏ chỉ thẳng về sóng dao động ký */}
          <path
            d="M 2 -10 C 12 -12, 20 -9, 24 -6 L 44 -5 C 48 -5, 49 1, 44 2 L 24 3 C 25 9, 19 14, 10 13 C 3 12, 0 7, 1 -2 Z"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {/* Ngón cái khép gọn */}
          <path
            d="M 7 -9 C 12 -16, 20 -15, 21 -9"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          {/* Nếp gấp các ngón thu gọn */}
          <path
            d="M 16 4 C 21 4, 22 8, 16 9 M 14 8 C 19 8, 19 12, 13 12"
            fill="none"
            stroke="#D99B79"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </g>
      ) : gesture === "press-switch" ? (
        <g>
          {/* Bàn tay vươn nhẹ nhấn công tắc thí nghiệm */}
          <path
            d="M 2 -9 C 14 -11, 24 -6, 34 2 C 37 5, 35 10, 30 9 L 19 5 C 18 11, 11 14, 4 11 C 0 9, -1 1, 2 -9 Z"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
      ) : gesture === "open-delight" ? (
        <g>
          {/* Bàn tay mở xòe ngạc nhiên hào hứng */}
          <path
            d="M 2 -8 C 10 -15, 19 -18, 22 -13 C 18 -9, 17 -7, 29 -11 C 33 -12, 35 -7, 29 -4 C 35 -4, 37 1, 30 3 C 34 5, 33 10, 26 9 C 20 12, 10 14, 3 9 Z"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g>
          {/* Bàn tay thả lỏng tự nhiên */}
          <path
            d="M 2 -9 C 14 -11, 26 -7, 29 0 C 31 6, 24 12, 13 12 C 5 12, 0 6, 2 -9 Z"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.5}
          />
        </g>
      )}
    </g>
  );
};

export const StudentCharacter: React.FC<StudentCharacterProps> = ({
  x,
  y,
  scale = 1,
  studentName = "MINH ANH",
  expression,
  torsoLeanDeg,
  bodyBounceY,
  headTurn,
  headTiltDeg,
  gazeX,
  gazeY,
  blink,
  viseme,
  mouthOpen,
  rightHandTarget,
  rightHandGesture,
  hairSwayDeg,
  breathPhase,
}) => {
  const breathScaleY = 1 + breathPhase * 0.014;
  const breathScaleX = 1 + breathPhase * 0.01;

  // Khớp vai phải trong hệ tọa độ nhân vật
  const rightShoulder: Vec2 = { x: 46, y: -196 };
  const rightIK = solveTwoBoneIK(rightShoulder, rightHandTarget, 92, 88, 1);
  const rightForearmAngle =
    (Math.atan2(
      rightIK.wrist.y - rightIK.elbow.y,
      rightIK.wrist.x - rightIK.elbow.x,
    ) *
      180) /
    Math.PI;
  const rightSleevePath = buildContinuousSleevePath(
    rightShoulder,
    rightIK.elbow,
    rightIK.wrist,
    23,
    19,
    15,
  );

  // Tay trái cầm sổ tay thí nghiệm Vật lí 12 trước ngực
  const leftShoulder: Vec2 = { x: -50, y: -194 };
  const leftHandTarget: Vec2 = {
    x: -36,
    y: -86 - breathPhase * 4,
  };
  const leftIK = solveTwoBoneIK(leftShoulder, leftHandTarget, 88, 82, -1);
  const leftSleevePath = buildContinuousSleevePath(
    leftShoulder,
    leftIK.elbow,
    leftIK.wrist,
    22,
    18,
    14,
  );

  // Dịch chuyển phối cảnh khuôn mặt 2.5D theo headTurn (-1..1)
  const faceShiftX = headTurn * 14;
  const isExcited = expression === "excited" || expression === "surprised";
  const smileAmount =
    expression === "happy"
      ? 1
      : expression === "excited"
        ? 0.85
        : expression === "curious"
          ? 0.35
          : 0.2;

  // Thiết lập chân mày theo cảm xúc thực tế
  const leftBrowY =
    expression === "surprised"
      ? -38
      : expression === "excited"
        ? -35
        : expression === "anticipation"
          ? -27
          : -31;
  const rightBrowY =
    expression === "curious"
      ? -35
      : expression === "surprised"
        ? -38
        : expression === "excited"
          ? -35
          : -31;

  const eyeScaleY =
    blink > 0.05
      ? Math.max(0.08, 1 - blink)
      : expression === "surprised"
        ? 1.14
        : expression === "excited"
          ? 1.09
          : 1.0;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${(y + bodyBounceY).toFixed(1)}) scale(${scale})`}
    >
      {/* Nhóm thân trên có điểm xoay tại hông (0, 0) */}
      <g
        transform={`rotate(${torsoLeanDeg.toFixed(2)}) scale(${breathScaleX.toFixed(4)}, ${breathScaleY.toFixed(4)})`}
      >
        {/* 0. Lớp tóc xõa sau gáy & bờ vai (nằm PHÍA SAU cổ và cổ áo blouse!) */}
        <g transform={`translate(0, -238) rotate(${(headTiltDeg * 0.65).toFixed(2)})`}>
          <path
            d="M -58 -68 C -72 -24, -74 26, -62 62 C -42 54, -24 58, 0 58 C 24 58, 42 54, 62 62 C 74 26, 72 -24, 58 -68 C 44 -114, -44 -114, -58 -68 Z"
            fill="#271E30"
            stroke="#181320"
            strokeWidth={3}
            strokeLinejoin="round"
          />
        </g>

        {/* 1. Đuôi tóc cột cao đung đưa phía sau (Secondary Motion Follow-through) */}
        <g
          transform={`translate(${(-28 - headTurn * 10).toFixed(1)}, -324) rotate(${(hairSwayDeg - torsoLeanDeg * 0.4).toFixed(2)})`}
        >
          <path
            d="M 0 0 C -48 -20, -90 16, -96 74 C -100 112, -76 142, -52 154 C -58 118, -50 86, -34 64 C -18 42, -4 24, 8 10 Z"
            fill="#271E30"
            stroke="#181320"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Ánh sáng bóng tóc đuôi ngựa */}
          <path
            d="M -24 14 C -52 24, -70 54, -72 88"
            fill="none"
            stroke="#59436B"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.75}
          />
          {/* Dây cột tóc màu xanh ngọc khoa học */}
          <ellipse
            cx={-4}
            cy={4}
            rx={11}
            ry={15}
            transform="rotate(-24)"
            fill="#2DD4BF"
            stroke="#1D2436"
            strokeWidth={2.6}
          />
        </g>

        {/* 2. Cánh tay trái (phía sau) + Sổ ghi chép thí nghiệm Vật lí 12 */}
        <path
          d={leftSleevePath}
          fill="#E9F0F8"
          stroke="#1D2436"
          strokeWidth={3}
          strokeLinejoin="round"
        />

        {/* 3. Thân áo Blouse trắng phòng thí nghiệm Vật lí */}
        <g>
          {/* Vạt áo blouse chính */}
          <path
            d="M -62 -210 C -74 -138, -82 -40, -88 48 L 88 48 C 82 -40, 72 -138, 58 -210 Q 0 -226, -62 -210 Z"
            fill="#F8FAFC"
            stroke="#1D2436"
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
          {/* Bóng đổ chiều sâu bên sườn trái áo blouse */}
          <path
            d="M -62 -208 C -72 -136, -79 -40, -85 46 L -48 46 C -46 -42, -42 -134, -38 -208 Z"
            fill="#E2ECF6"
          />
          {/* Áo sơ mi đồng phục học sinh Việt Nam bên trong */}
          <path
            d="M -26 -212 L 26 -212 L 18 -38 L -18 -38 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth={1.6}
          />
          {/* Nơ / Cà vạt học sinh xanh Hải Quân */}
          <path
            d="M -11 -196 L 11 -196 L 7 -176 L 15 -106 L 0 -92 L -15 -106 L -7 -176 Z"
            fill="#264373"
            stroke="#1D2436"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {/* Huy hiệu nguyên tử vàng trên cà vạt */}
          <circle cx={0} cy={-136} r={5.5} fill="#FBBF24" stroke="#1D2436" strokeWidth={1.6} />

          {/* Ve áo blouse hai bên (Lapels) */}
          <path
            d="M -26 -214 L -54 -158 L -34 -146 L -20 -82 L -16 -210 Z"
            fill="#EDF3FA"
            stroke="#1D2436"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path
            d="M 26 -214 L 54 -158 L 34 -146 L 20 -82 L 16 -210 Z"
            fill="#EDF3FA"
            stroke="#1D2436"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />

          {/* Đường mở giữa áo blouse dưới thắt lưng */}
          <line
            x1={0}
            y1={-82}
            x2={0}
            y2={48}
            stroke="#CBD5E1"
            strokeWidth={2.2}
          />

          {/* Túi ngực áo blouse + Bút bi xanh/đỏ + Bảng tên học sinh lớp 12 */}
          <g transform="translate(26, -138)">
            {/* Hai cây bút cài túi áo */}
            <rect x={6} y={-14} width={6} height={18} rx={3} fill="#EF4444" stroke="#1D2436" strokeWidth={1.8} />
            <rect x={15} y={-16} width={6} height={20} rx={3} fill="#3B82F6" stroke="#1D2436" strokeWidth={1.8} />
            {/* Túi ngực */}
            <rect
              x={0}
              y={0}
              width={40}
              height={44}
              rx={6}
              fill="#FFFFFF"
              stroke="#1D2436"
              strokeWidth={2.3}
            />
            <rect x={3} y={5} width={34} height={14} rx={3} fill="#DBEAFE" />
            <text
              x={20}
              y={14.5}
              textAnchor="middle"
              fontFamily={STUDIO_FONTS.sans}
              fontSize={7.2}
              fontWeight={800}
              fill="#1E3A8A"
            >
              {studentName}
            </text>
            <text
              x={20}
              y={31}
              textAnchor="middle"
              fontFamily={STUDIO_FONTS.mono}
              fontSize={7}
              fontWeight={700}
              fill="#475569"
            >
              12 LÝ
            </text>
          </g>
        </g>

        {/* Sổ tay thí nghiệm & bàn tay trái giữ sổ */}
        <g
          transform={`translate(${(leftIK.wrist.x - 6).toFixed(1)}, ${(leftIK.wrist.y - 16).toFixed(1)}) rotate(-12)`}
        >
          <rect
            x={-42}
            y={-36}
            width={74}
            height={92}
            rx={8}
            fill="#0F766E"
            stroke="#1D2436"
            strokeWidth={2.8}
          />
          <rect x={-36} y={-30} width={62} height={80} rx={5} fill="#CCFBF1" opacity={0.22} />
          <rect x={-28} y={-18} width={46} height={16} rx={3} fill="#F8FAFC" />
          <text
            x={-5}
            y={-7}
            textAnchor="middle"
            fontFamily={STUDIO_FONTS.sans}
            fontSize={8.5}
            fontWeight={800}
            fill="#0F766E"
          >
            VẬT LÍ 12
          </text>
          {/* Ngón tay trái giữ mép sổ */}
          <ellipse
            cx={28}
            cy={16}
            rx={11}
            ry={8}
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.4}
          />
          <ellipse
            cx={27}
            cy={29}
            rx={10}
            ry={7.5}
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.4}
          />
        </g>

        {/* 4. Cổ & Bóng đổ dưới cằm */}
        <g transform="translate(0, -214)">
          <rect
            x={-14}
            y={-28}
            width={28}
            height={34}
            rx={12}
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.8}
          />
          <path d="M -13 -16 Q 0 -4, 13 -16 L 13 -28 L -13 -28 Z" fill="#EAA583" />
        </g>

        {/* 5. Đầu, Khuôn mặt biểu cảm, Đôi mắt & Khẩu hình Lip-Sync */}
        <g transform={`translate(0, -238) rotate(${headTiltDeg.toFixed(2)})`}>
          {/* Nền vòm tóc đỉnh đầu ôm trọn hộp sọ */}
          <path
            d="M -60 -62 C -62 -118, 62 -118, 60 -62 C 58 -36, -58 -36, -60 -62 Z"
            fill="#271E30"
            stroke="#181320"
            strokeWidth={3}
          />

          {/* Hai tai */}
          <ellipse
            cx={-52 + faceShiftX * 0.2}
            cy={-26}
            rx={9.5}
            ry={13.5}
            fill="#F8C6A8"
            stroke="#1D2436"
            strokeWidth={2.6}
          />
          <ellipse
            cx={52 + faceShiftX * 0.2}
            cy={-26}
            rx={9.5}
            ry={13.5}
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={2.6}
          />

          {/* Khuôn mặt trái xoan sáng sủa, cằm & cổ thanh thoát không bị tóc che */}
          <path
            d="M -50 -64 C -53 -20, -40 16, 0 23 C 40 16, 53 -20, 50 -64 C 46 -100, -46 -100, -50 -64 Z"
            fill="#FDD8BE"
            stroke="#1D2436"
            strokeWidth={3}
            strokeLinejoin="round"
          />

          {/* Má hồng hào hứng nhẹ nhàng */}
          <ellipse
            cx={-28 + faceShiftX}
            cy={-14}
            rx={11}
            ry={6.5}
            fill="#FF8FA3"
            opacity={isExcited ? 0.48 : 0.3}
          />
          <ellipse
            cx={28 + faceShiftX}
            cy={-14}
            rx={11}
            ry={6.5}
            fill="#FF8FA3"
            opacity={isExcited ? 0.48 : 0.3}
          />

          {/* Nhóm ngũ quan dịch chuyển theo góc xoay mặt 2.5D */}
          <g transform={`translate(${faceShiftX.toFixed(1)}, -28)`}>
            {/* Đôi mắt có chiều sâu (Tròng trắng + Iris hổ phách + Con ngươi + Catchlight) */}
            {[-22, 22].map((eyeX, idx) => (
              <g
                key={idx}
                transform={`translate(${eyeX}, 0) scale(1, ${eyeScaleY.toFixed(3)})`}
              >
                {blink > 0.75 ? (
                  <path
                    d="M -13 2 Q 0 8, 13 2"
                    fill="none"
                    stroke="#1D2436"
                    strokeWidth={3.4}
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    {/* Tròng trắng */}
                    <ellipse
                      cx={0}
                      cy={0}
                      rx={13.5}
                      ry={15}
                      fill="#FFFFFF"
                      stroke="#1D2436"
                      strokeWidth={2.4}
                    />
                    {/* Mống mắt nâu hổ phách di chuyển theo hướng nhìn gazeX, gazeY */}
                    <g
                      transform={`translate(${(gazeX * 4.2).toFixed(1)}, ${(gazeY * 3.4).toFixed(1)})`}
                    >
                      <ellipse cx={0} cy={1} rx={9.2} ry={10.8} fill="#5B3427" />
                      <ellipse cx={0} cy={3} rx={7.6} ry={7.8} fill="#9A5B37" />
                      <ellipse cx={0} cy={0.5} rx={4.8} ry={5.8} fill="#1B1422" />
                      {/* Đốm sáng long lanh trong mắt */}
                      <circle cx={-3.2} cy={-4.2} r={3.1} fill="#FFFFFF" />
                      <circle cx={3.4} cy={3.6} r={1.6} fill="#FFFFFF" />
                      {isExcited ? (
                        <circle cx={-1} cy={5.2} r={1.3} fill="#FEF08A" />
                      ) : null}
                    </g>
                    {/* Hàng mi trên dày sắc nét */}
                    <path
                      d="M -14.5 -3 C -10 -15, 10 -15, 14.5 -3"
                      fill="none"
                      stroke="#181320"
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            ))}

            {/* Chân mày biểu cảm */}
            <path
              d={
                expression === "curious"
                  ? `M -35 ${leftBrowY + 3} Q -22 ${leftBrowY - 4}, -10 ${leftBrowY + 2}`
                  : `M -35 ${leftBrowY + 2} Q -22 ${leftBrowY - 7}, -9 ${leftBrowY + 1}`
              }
              fill="none"
              stroke="#271E30"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <path
              d={
                expression === "curious"
                  ? `M 9 ${rightBrowY - 1} Q 22 ${rightBrowY - 9}, 35 ${rightBrowY + 1}`
                  : `M 9 ${rightBrowY + 1} Q 22 ${rightBrowY - 7}, 35 ${rightBrowY + 2}`
              }
              fill="none"
              stroke="#271E30"
              strokeWidth={3.2}
              strokeLinecap="round"
            />

            {/* Sống mũi thanh tú */}
            <path
              d="M 1 6 L 3.5 14.5 L -0.5 16.5"
              fill="none"
              stroke="#C98769"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Khẩu hình miệng đồng bộ giọng nói (Lip-Sync Visemes) */}
            <g transform="translate(0, 29)">
              {mouthOpen < 0.14 || viseme === "rest" || viseme === "m" ? (
                <path
                  d={`M ${(-11 - smileAmount * 4).toFixed(1)} ${(-smileAmount * 2.5).toFixed(1)} Q 0 ${(5 + smileAmount * 6).toFixed(1)}, ${(11 + smileAmount * 4).toFixed(1)} ${(-smileAmount * 2.5).toFixed(1)}`}
                  fill="none"
                  stroke="#1D2436"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              ) : viseme === "o" ? (
                <g>
                  <ellipse
                    cx={0}
                    cy={2}
                    rx={7.5 + mouthOpen * 3.5}
                    ry={6.5 + mouthOpen * 6.5}
                    fill="#7F1D3A"
                    stroke="#1D2436"
                    strokeWidth={2.5}
                  />
                  <ellipse
                    cx={0}
                    cy={5 + mouthOpen * 2}
                    rx={5.2}
                    ry={3.4}
                    fill="#FB7185"
                  />
                </g>
              ) : (
                <g>
                  {/* Khẩu hình mở rộng 'a' / 'e' có hàm răng trên & lưỡi */}
                  <path
                    d={`M -14 -2 Q 0 ${(-4 - smileAmount * 2).toFixed(1)}, 14 -2 C 15 ${(8 + mouthOpen * 12).toFixed(1)}, -15 ${(8 + mouthOpen * 12).toFixed(1)}, -14 -2 Z`}
                    fill="#7F1D3A"
                    stroke="#1D2436"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                  />
                  {/* Răng trên */}
                  <path d="M -11 -1.5 L 11 -1.5 L 9.5 2.5 L -9.5 2.5 Z" fill="#FFFFFF" />
                  {/* Lưỡi hồng */}
                  <ellipse
                    cx={0}
                    cy={5 + mouthOpen * 5}
                    rx={8}
                    ry={3.8}
                    fill="#FB7185"
                  />
                </g>
              )}
            </g>
          </g>

          {/* Mái tóc trước bồng bềnh & Tóc mai buông nhẹ hai bên thái dương (để lộ rõ đường cằm & cổ!) */}
          <path
            d="M -58 -62 C -62 -28, -57 4, -46 18 C -42 2, -44 -26, -42 -50 C -30 -72, -16 -52, -8 -44 C -1 -64, 14 -70, 22 -46 C 32 -66, 42 -56, 42 -48 C 44 -24, 42 2, 46 18 C 57 4, 62 -28, 58 -62 C 52 -116, -52 -116, -58 -62 Z"
            fill="#271E30"
            stroke="#181320"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Vệt sáng bóng mượt trên mái tóc */}
          <path
            d="M -36 -82 Q -14 -94, 8 -84 M 16 -83 Q 30 -88, 40 -75"
            fill="none"
            stroke="#634B78"
            strokeWidth={4.5}
            strokeLinecap="round"
            opacity={0.78}
          />

          {/* Kính bảo hộ phòng thí nghiệm cài trên mái tóc */}
          <g transform={`translate(${(faceShiftX * 0.35).toFixed(1)}, -90)`}>
            <path
              d="M -48 8 Q 0 -2, 48 8"
              fill="none"
              stroke="#334155"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <rect
              x={-40}
              y={-10}
              width={36}
              height={22}
              rx={8}
              fill="rgba(186, 230, 253, 0.58)"
              stroke="#0F172A"
              strokeWidth={2.6}
            />
            <rect
              x={4}
              y={-10}
              width={36}
              height={22}
              rx={8}
              fill="rgba(186, 230, 253, 0.58)"
              stroke="#0F172A"
              strokeWidth={2.6}
            />
            <rect x={-4} y={-3} width={8} height={5} rx={2} fill="#0F172A" />
            <line
              x1={-32}
              y1={-5}
              x2={-20}
              y2={6}
              stroke="#FFFFFF"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.85}
            />
            <line
              x1={12}
              y1={-5}
              x2={24}
              y2={6}
              stroke="#FFFFFF"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.85}
            />
          </g>
        </g>

        {/* 6. Cánh tay phải linh hoạt phía trước (bấm công tắc & chỉ sóng dao động ký) */}
        <path
          d={rightSleevePath}
          fill="#FFFFFF"
          stroke="#1D2436"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <ExpressiveHand
          wrist={rightIK.wrist}
          angleDeg={rightForearmAngle}
          gesture={rightHandGesture}
        />
      </g>
    </g>
  );
};
