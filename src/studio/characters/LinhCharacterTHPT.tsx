import React from "react";
import type { VisemeCode } from "../../lessons/bai-21-cau-truc-hat-nhan/timeline-data";
import { STUDIO_FONTS } from "../theme/typography";

export type LinhEmotion = "pondering" | "curious-question" | "watching-intently" | "eureka-joy";

export type LinhRightGesture = "chin-think" | "open-question" | "eureka-point";

export type LinhCharacterTHPTProps = {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly emotion: LinhEmotion;
  readonly torsoLeanDeg: number;
  readonly bodyShiftY: number;
  /** Xoay đầu 2.5D (-1..1) */
  readonly headTurn: number;
  readonly headTiltDeg: number;
  readonly gazeX: number;
  readonly gazeY: number;
  readonly blink: number;
  readonly viseme: VisemeCode;
  readonly mouthOpen: number;
  readonly rightGesture: LinhRightGesture;
  readonly rightHandTarget: { readonly x: number; readonly y: number };
  /** Tay trái có cầm mô hình viên bi thủy tinh đặc không (Cảnh 1) */
  readonly holdingSolidMarble?: boolean;
  readonly leftHandTarget: { readonly x: number; readonly y: number };
  readonly hairSwayDeg: number;
  readonly breath: number;
};

type Vec2 = { readonly x: number; readonly y: number };

function solveIK(
  shoulder: Vec2,
  target: Vec2,
  l1: number,
  l2: number,
  bendDir: 1 | -1,
): { readonly elbow: Vec2; readonly wrist: Vec2 } {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const raw = Math.hypot(dx, dy) || 0.001;
  const dist = Math.max(Math.abs(l1 - l2) + 8, Math.min(l1 + l2 - 5, raw));
  const ux = dx / raw;
  const uy = dy / raw;
  const wrist = { x: shoulder.x + ux * dist, y: shoulder.y + uy * dist };
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const ang = Math.atan2(uy, ux) + bendDir * Math.acos(cosA);
  const elbow = { x: shoulder.x + Math.cos(ang) * l1, y: shoulder.y + Math.sin(ang) * l1 };
  return { elbow, wrist };
}

function sleeveContour(s: Vec2, e: Vec2, w: Vec2, rS = 20, rE = 16.5, rW = 13): string {
  const d1x = e.x - s.x;
  const d1y = e.y - s.y;
  const m1 = Math.hypot(d1x, d1y) || 1;
  const n1x = -d1y / m1;
  const n1y = d1x / m1;

  const d2x = w.x - e.x;
  const d2y = w.y - e.y;
  const m2 = Math.hypot(d2x, d2y) || 1;
  const n2x = -d2y / m2;
  const n2y = d2x / m2;

  const nx = (n1x + n2x) * 0.5;
  const ny = (n1y + n2y) * 0.5;
  const nm = Math.hypot(nx, ny) || 1;
  const enx = nx / nm;
  const eny = ny / nm;

  return [
    `M ${(s.x + n1x * rS).toFixed(1)} ${(s.y + n1y * rS).toFixed(1)}`,
    `Q ${(e.x + enx * rE).toFixed(1)} ${(e.y + eny * rE).toFixed(1)} ${(w.x + n2x * rW).toFixed(1)} ${(w.y + n2y * rW).toFixed(1)}`,
    `L ${(w.x - n2x * rW).toFixed(1)} ${(w.y - n2y * rW).toFixed(1)}`,
    `Q ${(e.x - enx * rE).toFixed(1)} ${(e.y - eny * rE).toFixed(1)} ${(s.x - n1x * rS).toFixed(1)} ${(s.y - n1y * rS).toFixed(1)}`,
    "Z",
  ].join(" ");
}

/**
 * Nhân vật LINH — Nữ sinh THPT lớp 12 Sài Gòn (Tỉ lệ giải phẫu thanh thoát 17–18 tuổi, hiện đại, không trẻ con)
 */
export const LinhCharacterTHPT: React.FC<LinhCharacterTHPTProps> = ({
  x,
  y,
  scale = 1,
  emotion,
  torsoLeanDeg,
  bodyShiftY,
  headTurn,
  headTiltDeg,
  gazeX,
  gazeY,
  blink,
  viseme,
  mouthOpen,
  rightGesture,
  rightHandTarget,
  holdingSolidMarble = false,
  leftHandTarget,
  hairSwayDeg,
  breath,
}) => {
  const shoulderL: Vec2 = { x: -56, y: -232 };
  const shoulderR: Vec2 = { x: 54, y: -232 };

  const ikL = solveIK(shoulderL, leftHandTarget, 106, 98, -1);
  // Khi bàn tay phải nâng cao lên ngang cằm, khuỷu tay phải hạ tự nhiên xuống dưới sườn (-1) thay vì gập ngược lên trên!
  const bendR: 1 | -1 = rightHandTarget.y < shoulderR.y + 12 ? -1 : 1;
  const ikR = solveIK(shoulderR, rightHandTarget, 106, 98, bendR);

  const angleL = (Math.atan2(ikL.wrist.y - ikL.elbow.y, ikL.wrist.x - ikL.elbow.x) * 180) / Math.PI;
  const angleR = (Math.atan2(ikR.wrist.y - ikR.elbow.y, ikR.wrist.x - ikR.elbow.x) * 180) / Math.PI;

  const faceShift = headTurn * 15;
  const isJoy = emotion === "eureka-joy";
  const smile = isJoy ? 1.0 : emotion === "watching-intently" ? 0.55 : 0.25;
  const eyeScaleY = blink > 0.05 ? Math.max(0.08, 1 - blink) : isJoy ? 1.08 : 1.0;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + bodyShiftY).toFixed(1)}) scale(${scale})`}>
      <g
        transform={`rotate(${torsoLeanDeg.toFixed(2)}) scale(${(1 + breath * 0.008).toFixed(4)}, ${(1 + breath * 0.012).toFixed(4)})`}
      >
        {/* 1. Mái tóc dài ngang lưng THPT suôn mượt phía sau cổ & vai */}
        <g
          transform={`translate(${(-headTurn * 8).toFixed(1)}, -286) rotate(${(hairSwayDeg * 0.65).toFixed(2)})`}
        >
          <path
            d="M -62 -56 C -82 10, -86 96, -68 158 C -44 146, -24 156, 0 154 C 24 156, 44 146, 68 158 C 86 96, 82 10, 62 -56 Z"
            fill="#1E1B2E"
            stroke="#110F1C"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          <path
            d="M -46 8 C -54 56, -52 104, -44 138 M 46 8 C 54 56, 52 104, 44 138"
            fill="none"
            stroke="#3B3354"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.7}
          />
        </g>

        {/* 2. Tay trái (cầm mô hình viên bi đặc hoặc nâng nhẹ) */}
        <path
          d={sleeveContour(shoulderL, ikL.elbow, ikL.wrist, 21, 17, 13.5)}
          fill="#E8EEF6"
          stroke="#1B2438"
          strokeWidth={2.8}
          strokeLinejoin="round"
        />

        {/* 3. Thân áo Blouse trắng THPT chuyên Vật lí chiết eo thanh lịch */}
        <g>
          <path
            d="M -66 -244 C -74 -180, -64 -116, -78 46 L 78 46 C 64 -116, 74 -180, 66 -244 Q 0 -260, -66 -244 Z"
            fill="#F8FAFC"
            stroke="#1B2438"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Bóng sườn áo tạo khối lập thể */}
          <path
            d="M -65 -242 C -72 -178, -63 -116, -76 44 L -44 44 C -38 -110, -42 -176, -40 -242 Z"
            fill="#E2EAF4"
          />
          {/* Cổ áo sơ mi học sinh THPT & nơ mảnh xanh lam đậm */}
          <path d="M -28 -246 L 28 -246 L 20 -58 L -20 -58 Z" fill="#FFFFFF" />
          <path
            d="M -26 -246 L -6 -218 L -22 -208 Z M 26 -246 L 6 -218 L 22 -208 Z"
            fill="#F1F5F9"
            stroke="#1B2438"
            strokeWidth={2.2}
          />
          <path
            d="M -8 -220 L 8 -220 L 5 -202 L 13 -126 L 0 -112 L -13 -126 L -5 -202 Z"
            fill="#1E3A8A"
            stroke="#1B2438"
            strokeWidth={2.2}
          />
          {/* Huy hiệu nguyên tử vàng trên cổ áo */}
          <circle cx={0} cy={-162} r={5} fill="#F59E0B" stroke="#1B2438" strokeWidth={1.5} />

          {/* Ve áo blouse dài chuyên nghiệp */}
          <path
            d="M -28 -248 L -56 -178 L -36 -166 L -20 -88 L -18 -244 Z"
            fill="#EEF4FB"
            stroke="#1B2438"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d="M 28 -248 L 56 -178 L 36 -166 L 20 -88 L 18 -244 Z"
            fill="#EEF4FB"
            stroke="#1B2438"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />

          {/* Thẻ học sinh THPT Chuyên Lý */}
          <g transform="translate(26, -168)">
            <rect
              x={0}
              y={0}
              width={42}
              height={46}
              rx={6}
              fill="#FFFFFF"
              stroke="#1B2438"
              strokeWidth={2.1}
            />
            <rect x={3} y={4} width={36} height={13} rx={3} fill="#0EA5E9" opacity={0.22} />
            <text
              x={21}
              y={13.5}
              textAnchor="middle"
              fontFamily={STUDIO_FONTS.sans}
              fontSize={7.8}
              fontWeight={800}
              fill="#0F172A"
            >
              KHÁNH LINH
            </text>
            <text
              x={21}
              y={31}
              textAnchor="middle"
              fontFamily={STUDIO_FONTS.mono}
              fontSize={7.4}
              fontWeight={700}
              fill="#0284C7"
            >
              12 VẬT LÍ
            </text>
          </g>
        </g>

        {/* Bàn tay trái + Viên bi thủy tinh đặc minh họa giả thuyết nguyên tử đặc kín */}
        <g transform={`translate(${ikL.wrist.x.toFixed(1)}, ${ikL.wrist.y.toFixed(1)}) rotate(${angleL.toFixed(1)})`}>
          <path
            d="M 0 -9 C 14 -12, 26 -7, 30 0 C 31 7, 22 12, 10 11 C 2 10, -2 4, 0 -9 Z"
            fill="#FDE0C8"
            stroke="#1B2438"
            strokeWidth={2.4}
          />
          {holdingSolidMarble ? (
            <g transform="translate(26, -12)">
              <circle
                cx={0}
                cy={0}
                r={21}
                fill="#38BDF8"
                fillOpacity={0.82}
                stroke="#0F172A"
                strokeWidth={2.5}
              />
              <circle cx={-6} cy={-7} r={7} fill="#E0F2FE" opacity={0.88} />
              <circle cx={6} cy={7} r={4} fill="#0284C7" opacity={0.5} />
            </g>
          ) : null}
        </g>

        {/* 4. Cổ thon thanh thoát & xương quai xanh nhẹ */}
        <g transform="translate(0, -248)">
          <path
            d="M -13 -32 L -14 4 Q 0 12, 14 4 L 13 -32 Z"
            fill="#FDE0C8"
            stroke="#1B2438"
            strokeWidth={2.6}
          />
          <path d="M -13 -18 Q 0 -7, 13 -18 L 13 -32 L -13 -32 Z" fill="#E9AB8C" />
        </g>

        {/* 5. Đầu & Gương mặt thiếu nữ THPT 17 tuổi thanh tú */}
        <g transform={`translate(0, -280) rotate(${headTiltDeg.toFixed(2)})`}>
          {/* Vòm tóc đỉnh đầu */}
          <path
            d="M -56 -64 C -58 -122, 58 -122, 56 -64 Z"
            fill="#1E1B2E"
            stroke="#110F1C"
            strokeWidth={2.8}
          />

          {/* Hai tai */}
          <ellipse
            cx={-48 + faceShift * 0.2}
            cy={-26}
            rx={8.5}
            ry={13}
            fill="#F7C7AA"
            stroke="#1B2438"
            strokeWidth={2.4}
          />
          <ellipse
            cx={48 + faceShift * 0.2}
            cy={-26}
            rx={8.5}
            ry={13}
            fill="#FDE0C8"
            stroke="#1B2438"
            strokeWidth={2.4}
          />
          {/* Khuyên tai ngọc trai nhỏ tinh tế */}
          <circle cx={-48 + faceShift * 0.2} cy={-14} r={2.8} fill="#E0F2FE" stroke="#1B2438" strokeWidth={1.2} />

          {/* Đường nét khuôn mặt V-line dịu dàng chuẩn THPT */}
          <path
            d="M -46 -68 C -49 -26, -38 8, 0 24 C 38 8, 49 -26, 46 -68 C 44 -106, -44 -106, -46 -68 Z"
            fill="#FDE0C8"
            stroke="#1B2438"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />

          {/* Má ửng hồng tự nhiên */}
          <ellipse cx={-25 + faceShift} cy={-14} rx={9.5} ry={5} fill="#FDA4AF" opacity={isJoy ? 0.45 : 0.24} />
          <ellipse cx={25 + faceShift} cy={-14} rx={9.5} ry={5} fill="#FDA4AF" opacity={isJoy ? 0.45 : 0.24} />

          {/* Ngũ quan biểu cảm chi tiết */}
          <g transform={`translate(${faceShift.toFixed(1)}, -30)`}>
            {/* Đôi mắt hạnh nhân (Almond Anime-Science Eyes) */}
            {[-20, 20].map((ex, idx) => (
              <g key={idx} transform={`translate(${ex}, 0) scale(1, ${eyeScaleY.toFixed(3)})`}>
                {blink > 0.75 ? (
                  <path
                    d="M -12 2 Q 0 6, 12 1"
                    fill="none"
                    stroke="#110F1C"
                    strokeWidth={3.1}
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    <path
                      d="M -13 1 C -10 -11, 10 -11, 13 1 C 10 10, -10 10, -13 1 Z"
                      fill="#FFFFFF"
                      stroke="#1B2438"
                      strokeWidth={2.1}
                    />
                    <g transform={`translate(${(gazeX * 3.8).toFixed(1)}, ${(gazeY * 2.8).toFixed(1)})`}>
                      <ellipse cx={0} cy={0.5} rx={7.6} ry={8.8} fill="#3E2420" />
                      <ellipse cx={0} cy={2.2} rx={6.1} ry={6.2} fill="#854D32" />
                      <ellipse cx={0} cy={0.2} rx={3.8} ry={4.6} fill="#140E1A" />
                      <circle cx={-2.6} cy={-3.2} r={2.5} fill="#FFFFFF" />
                      <circle cx={2.8} cy={2.8} r={1.3} fill="#FFFFFF" />
                      {isJoy ? <circle cx={0} cy={4.4} r={1.4} fill="#FDE047" /> : null}
                    </g>
                    {/* Mi trên thanh sắc */}
                    <path
                      d="M -14 0 C -9 -12, 9 -12, 14 -1"
                      fill="none"
                      stroke="#110F1C"
                      strokeWidth={3.4}
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            ))}

            {/* Chân mày diễn xuất theo trạng thái nhận thức */}
            <path
              d={
                emotion === "pondering"
                  ? "M -32 -16 Q -20 -20, -8 -14"
                  : emotion === "curious-question"
                    ? "M -32 -19 Q -20 -26, -8 -18"
                    : "M -32 -21 Q -20 -29, -8 -20"
              }
              fill="none"
              stroke="#1E1B2E"
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <path
              d={
                emotion === "pondering"
                  ? "M 8 -18 Q 20 -25, 32 -17"
                  : emotion === "curious-question"
                    ? "M 8 -21 Q 20 -29, 32 -19"
                    : "M 8 -20 Q 20 -29, 32 -21"
              }
              fill="none"
              stroke="#1E1B2E"
              strokeWidth={2.8}
              strokeLinecap="round"
            />

            {/* Sống mũi thanh mảnh */}
            <path
              d="M 1 4 L 3 14 L -0.5 16"
              fill="none"
              stroke="#C98A6D"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Khẩu hình miệng đồng bộ âm thanh thực tế */}
            <g transform="translate(0, 29)">
              {mouthOpen < 0.12 || viseme === "rest" || viseme === "m" ? (
                <path
                  d={`M ${(-9 - smile * 4).toFixed(1)} ${(-smile * 2).toFixed(1)} Q 0 ${(3.5 + smile * 5.5).toFixed(1)}, ${(9 + smile * 4).toFixed(1)} ${(-smile * 2).toFixed(1)}`}
                  fill="none"
                  stroke="#1B2438"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              ) : viseme === "o" ? (
                <g>
                  <ellipse
                    cx={0}
                    cy={2}
                    rx={6.5 + mouthOpen * 3}
                    ry={5.5 + mouthOpen * 6}
                    fill="#7F1D3A"
                    stroke="#1B2438"
                    strokeWidth={2.3}
                  />
                  <ellipse cx={0} cy={4.5 + mouthOpen * 2} rx={4.5} ry={2.8} fill="#FB7185" />
                </g>
              ) : (
                <g>
                  <path
                    d={`M -12.5 -1.5 Q 0 ${(-3 - smile * 1.8).toFixed(1)}, 12.5 -1.5 C 13.5 ${(7 + mouthOpen * 11).toFixed(1)}, -13.5 ${(7 + mouthOpen * 11).toFixed(1)}, -12.5 -1.5 Z`}
                    fill="#7F1D3A"
                    stroke="#1B2438"
                    strokeWidth={2.3}
                  />
                  <path d="M -9.5 -1 L 9.5 -1 L 8 2.2 L -8 2.2 Z" fill="#FFFFFF" />
                  <ellipse cx={0} cy={4.5 + mouthOpen * 4.5} rx={7} ry={3.2} fill="#FB7185" />
                </g>
              )}
            </g>
          </g>

          {/* Mái tóc tỉa layer hiện đại + Kẹp tóc bạc nhỏ gọn */}
          <path
            d="M -52 -66 C -56 -32, -52 0, -42 16 C -39 -4, -40 -30, -37 -54 C -24 -76, -10 -56, -2 -48 C 6 -68, 18 -74, 26 -50 C 34 -68, 42 -56, 40 -42 C 41 -22, 39 2, 42 16 C 52 0, 56 -32, 52 -66 C 46 -116, -46 -116, -52 -66 Z"
            fill="#1E1B2E"
            stroke="#110F1C"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          <path
            d="M -32 -84 Q -10 -95, 12 -86 M 18 -84 Q 30 -88, 38 -76"
            fill="none"
            stroke="#4C416E"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.76}
          />
          {/* Kẹp tóc ánh bạc của nữ sinh THPT */}
          <rect
            x={26}
            y={-64}
            width={15}
            height={4.2}
            rx={2}
            transform="rotate(-18 26 -64)"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth={1.4}
          />
        </g>

        {/* 6. Cánh tay phải diễn xuất (Chạm cằm suy tư -> Mở tay đặt câu hỏi -> Hào hứng chỉ phát hiện) */}
        <path
          d={sleeveContour(shoulderR, ikR.elbow, ikR.wrist, 21, 17, 13.5)}
          fill="#FFFFFF"
          stroke="#1B2438"
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <g transform={`translate(${ikR.wrist.x.toFixed(1)}, ${ikR.wrist.y.toFixed(1)}) rotate(${angleR.toFixed(1)})`}>
          <rect x={-7} y={-11} width={10} height={22} rx={4} fill="#1E3A8A" stroke="#1B2438" strokeWidth={2.1} />
          {rightGesture === "chin-think" ? (
            <path
              d="M 2 -8 C 12 -10, 22 -8, 34 -6 C 38 -5, 38 1, 33 1 L 20 1 C 21 8, 14 12, 5 10 C 0 8, -1 1, 2 -8 Z"
              fill="#FDE0C8"
              stroke="#1B2438"
              strokeWidth={2.3}
            />
          ) : rightGesture === "eureka-point" ? (
            <path
              d="M 2 -9 C 12 -11, 20 -8, 24 -5 L 43 -4 C 47 -4, 47 2, 42 2.5 L 23 3 C 24 9, 17 13, 9 12 C 2 11, -1 5, 2 -9 Z"
              fill="#FDE0C8"
              stroke="#1B2438"
              strokeWidth={2.3}
            />
          ) : (
            <path
              d="M 2 -8 C 12 -14, 24 -12, 34 -5 C 38 -2, 36 4, 28 3 C 33 6, 30 11, 21 10 C 13 12, 4 11, 2 -8 Z"
              fill="#FDE0C8"
              stroke="#1B2438"
              strokeWidth={2.3}
            />
          )}
        </g>
      </g>
    </g>
  );
};
