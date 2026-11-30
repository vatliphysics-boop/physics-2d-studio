import React from "react";
import type { VisemeCode } from "../../lessons/bai-21-cau-truc-hat-nhan/timeline-data";
import { STUDIO_FONTS } from "../theme/typography";

export type AlphaMood = "smug-confident" | "charging-sprint" | "impact-shock" | "dizzy-confused";

export type AlphaParticleCharacterProps = {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly rotationDeg?: number;
  readonly stretchX?: number;
  readonly squashY?: number;
  readonly mood: AlphaMood;
  readonly gazeX?: number;
  readonly gazeY?: number;
  readonly viseme: VisemeCode;
  readonly mouthOpen: number;
  /** Nhịp xoay các nucleon 2p + 2n bên trong lõi He2+ */
  readonly spinPhase: number;
};

/**
 * Nhân vật HẠT ALPHA (He²⁺ = 2 Proton + 2 Neutron)
 * Thiết kế Sci-Fi năng lượng cao cấp cho học sinh THPT: vừa chuẩn bản chất Vật lí hạt nhân (2p⁺ đỏ hồng + 2n⁰ lam ngọc),
 * vừa có mặt nạ Plasma Visor giàu biểu cảm, đôi găng năng lượng lơ lửng và hiệu ứng Squash & Stretch điện ảnh!
 */
export const AlphaParticleCharacter: React.FC<AlphaParticleCharacterProps> = ({
  x,
  y,
  scale = 1,
  rotationDeg = 0,
  stretchX = 1,
  squashY = 1,
  mood,
  gazeX = 0,
  gazeY = 0,
  viseme,
  mouthOpen,
  spinPhase,
}) => {
  const orbitX = Math.cos(spinPhase) * 10;
  const orbitY = Math.sin(spinPhase) * 7;

  const isShock = mood === "impact-shock" || mood === "dizzy-confused";
  const isSprint = mood === "charging-sprint";

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${(scale * stretchX).toFixed(3)}, ${(scale * squashY).toFixed(3)})`}
    >
      {/* 1. Vầng hào quang điện tích dương +2e bao quanh hạt Alpha */}
      <circle
        cx={0}
        cy={0}
        r={84}
        fill={isShock ? "rgba(251, 113, 133, 0.24)" : "rgba(251, 191, 36, 0.20)"}
      />
      <circle
        cx={0}
        cy={0}
        r={68}
        fill="none"
        stroke={isShock ? "#FB7185" : "#38BDF8"}
        strokeWidth={2.2}
        strokeDasharray="10 8"
        opacity={0.75}
      />

      {/* 2. Cụm 4 Nucleon chuẩn Vật lí Hạt nhân: 2 Proton (+e) & 2 Neutron (0) */}
      <g>
        {/* Neutron sau 1 */}
        <circle
          cx={-22 - orbitX * 0.6}
          cy={-24 + orbitY * 0.6}
          r={28}
          fill="#0284C7"
          stroke="#0F172A"
          strokeWidth={3}
        />
        {/* Proton trên phải (+e) */}
        <g transform={`translate(${(24 + orbitX * 0.5).toFixed(1)}, ${(-22 - orbitY * 0.5).toFixed(1)})`}>
          <circle cx={0} cy={0} r={30} fill="#E11D48" stroke="#0F172A" strokeWidth={3} />
          <circle cx={-8} cy={-9} r={8} fill="#FDA4AF" opacity={0.55} />
          <text
            x={10}
            y={-8}
            textAnchor="middle"
            fontFamily={STUDIO_FONTS.mono}
            fontSize={16}
            fontWeight={800}
            fill="#FFF1F2"
          >
            +
          </text>
        </g>
        {/* Neutron dưới phải */}
        <circle
          cx={22 - orbitY * 0.5}
          cy={22 + orbitX * 0.5}
          r={28}
          fill="#0EA5E9"
          stroke="#0F172A"
          strokeWidth={3}
        />
        {/* Proton dưới trái (+e) */}
        <g transform={`translate(${(-22 + orbitY * 0.5).toFixed(1)}, ${(20 - orbitX * 0.5).toFixed(1)})`}>
          <circle cx={0} cy={0} r={30} fill="#F43F5E" stroke="#0F172A" strokeWidth={3} />
          <circle cx={-8} cy={-9} r={8} fill="#FFE4E6" opacity={0.5} />
          <text
            x={-11}
            y={12}
            textAnchor="middle"
            fontFamily={STUDIO_FONTS.mono}
            fontSize={16}
            fontWeight={800}
            fill="#FFF1F2"
          >
            +
          </text>
        </g>
      </g>

      {/* 3. Mặt nạ Kính Visor Sci-Fi trung tâm giàu biểu cảm nhân vật */}
      <g transform="translate(4, -2)">
        <rect
          x={-42}
          y={-28}
          width={84}
          height={54}
          rx={24}
          fill="#0F172A"
          fillOpacity={0.9}
          stroke={isShock ? "#FDA4AF" : "#FDE047"}
          strokeWidth={3}
        />

        {/* Đôi mắt năng lượng Neon trên màn hình Visor */}
        {isShock ? (
          <>
            {/* Mắt mở to sửng sốt tột độ O_O khi bị lực Coulomb đẩy bật ngửa */}
            <circle cx={-17} cy={-5} r={12.5} fill="#FFFFFF" />
            <circle cx={-17 + gazeX * 3} cy={-5 + gazeY * 3} r={4.2} fill="#0F172A" />
            <circle cx={17} cy={-5} r={12.5} fill="#FFFFFF" />
            <circle cx={17 + gazeX * 3} cy={-5 + gazeY * 3} r={4.2} fill="#0F172A" />
            {/* Giọt mồ hôi / tia choáng váng */}
            <path
              d="M -34 -38 L -26 -48 M 28 -48 L 36 -38"
              stroke="#38F8C6"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </>
        ) : isSprint ? (
          <>
            {/* Mắt quyết tâm lao vút tốc độ cao >_< */}
            <path
              d="M -29 -10 L -8 -3 L -27 3"
              fill="none"
              stroke="#38F8C6"
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 29 -10 L 8 -3 L 27 3"
              fill="none"
              stroke="#38F8C6"
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            {/* Mắt tự tin, lém lỉnh kiểu học trò Sài Gòn */}
            <g transform={`translate(${(gazeX * 4).toFixed(1)}, ${(gazeY * 3).toFixed(1)})`}>
              <ellipse cx={-17} cy={-4} rx={9.5} ry={10.5} fill="#38F8C6" />
              <circle cx={-14} cy={-7} r={3.2} fill="#FFFFFF" />
              <ellipse cx={17} cy={-4} rx={9.5} ry={10.5} fill="#38F8C6" />
              <circle cx={20} cy={-7} r={3.2} fill="#FFFFFF" />
            </g>
            {/* Chân mày nhướng tinh nghịch */}
            <path d="M -28 -16 Q -17 -22, -7 -15" fill="none" stroke="#FDE047" strokeWidth={3.2} strokeLinecap="round" />
            <path d="M 7 -14 Q 18 -24, 29 -16" fill="none" stroke="#FDE047" strokeWidth={3.2} strokeLinecap="round" />
          </>
        )}

        {/* Khẩu hình miệng Neon đồng bộ âm thanh thực tế của Alpha */}
        <g transform="translate(0, 14)">
          {mouthOpen < 0.12 || viseme === "rest" ? (
            isShock ? (
              <path
                d="M -12 2 Q -6 -4, 0 2 Q 6 8, 12 1"
                fill="none"
                stroke="#FB7185"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M -13 -2 Q 2 8, 15 -4"
                fill="none"
                stroke="#FDE047"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            )
          ) : viseme === "o" || isShock ? (
            <ellipse
              cx={0}
              cy={0}
              rx={7 + mouthOpen * 4.5}
              ry={5 + mouthOpen * 5.5}
              fill="#FB7185"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          ) : (
            <path
              d={`M -14 -3 Q 0 -1, 14 -3 C 13 ${(6 + mouthOpen * 9).toFixed(1)}, -13 ${(6 + mouthOpen * 9).toFixed(1)}, -14 -3 Z`}
              fill="#38F8C6"
              stroke="#FFFFFF"
              strokeWidth={1.8}
            />
          )}
        </g>
      </g>

      {/* 4. Huy hiệu định danh vật lí α (He²⁺) trên đỉnh */}
      <g transform="translate(0, -64)">
        <rect
          x={-26}
          y={-13}
          width={52}
          height={22}
          rx={11}
          fill="#0F172A"
          stroke="#FBBF24"
          strokeWidth={2.2}
        />
        <text
          x={0}
          y={3}
          textAnchor="middle"
          fontFamily={STUDIO_FONTS.mono}
          fontSize={13}
          fontWeight={800}
          fill="#FDE047"
        >
          α·He²⁺
        </text>
      </g>

      {/* 5. Đôi bàn tay Găng Plasma lơ lửng diễn xuất theo tình huống */}
      {mood === "smug-confident" ? (
        <>
          {/* Tay trái chống hông, tay phải giơ ngón cái tự tin "Chuyện nhỏ!" */}
          <circle cx={-66} cy={18} r={13} fill="#FBBF24" stroke="#0F172A" strokeWidth={2.8} />
          <g transform="translate(68, -6)">
            <circle cx={0} cy={4} r={14} fill="#FBBF24" stroke="#0F172A" strokeWidth={2.8} />
            <rect
              x={-5}
              y={-18}
              width={10}
              height={16}
              rx={5}
              fill="#FDE047"
              stroke="#0F172A"
              strokeWidth={2.5}
            />
          </g>
        </>
      ) : isSprint ? (
        <>
          {/* Hai tay thu gọn khí động học phía sau khi lao vút */}
          <ellipse cx={-66} cy={22} rx={16} ry={10} fill="#FBBF24" stroke="#0F172A" strokeWidth={2.6} />
          <ellipse cx={-58} cy={-24} rx={16} ry={10} fill="#FBBF24" stroke="#0F172A" strokeWidth={2.6} />
        </>
      ) : (
        <>
          {/* Hai tay ôm đầu choáng váng khi bị hất văng ngược! */}
          <circle cx={-56} cy={-42} r={13.5} fill="#FB7185" stroke="#0F172A" strokeWidth={2.8} />
          <circle cx={56} cy={-42} r={13.5} fill="#FB7185" stroke="#0F172A" strokeWidth={2.8} />
        </>
      )}
    </g>
  );
};
