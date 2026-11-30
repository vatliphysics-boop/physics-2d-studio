import React from "react";
import { ParallaxPlane } from "../camera/CameraRig2D";
import { LabCanvas2DFx } from "../physics-canvas/LabCanvas2DFx";
import { STUDIO_FONTS, STUDIO_PALETTE } from "../theme/typography";

export type PhysicsLabStageProps = {
  /** Góc bật/tắt công tắc thí nghiệm (-26 = OFF, +26 = ON) */
  readonly switchAngleDeg: number;
  readonly isSwitchOn: boolean;
  /** Độ dịch chuyển thanh nam châm dọc theo thanh trượt đồng (px, 0 = ngoài cuộn dây, 155 = xuyên tâm cuộn dây) */
  readonly magnetSlidePx: number;
  /** Cường độ dòng điện cảm ứng (0..1) */
  readonly inductionIntensity: number;
  /** Độ kích hoạt màn hình dao động ký (0..1) */
  readonly scopeActive: number;
  /** Nhãn bài học hiển thị góc bảng đen */
  readonly lessonTitle?: string;
  /** Nhân vật học sinh đứng sau bàn thí nghiệm */
  readonly children: React.ReactNode;
};

// Tọa độ chuẩn trên sân khấu 1920x1080 cho thiết bị thí nghiệm
export const LAB_ANCHORS = {
  benchTopY: 706,
  switchBoxX: 770,
  switchLeverTipY: 668,
  coilCenterX: 1055,
  coilCenterY: 632,
  magnetBaseCenterX: 878,
  scopeScreen: {
    x: 1278,
    y: 492,
    w: 292,
    h: 172,
  },
} as const;

export const PhysicsLabStage: React.FC<PhysicsLabStageProps> = ({
  switchAngleDeg,
  isSwitchOn,
  magnetSlidePx,
  inductionIntensity,
  scopeActive,
  lessonTitle = "CẢM ỨNG ĐIỆN TỪ • VẬT LÍ 12",
  children,
}) => {
  const magnetCenterX = LAB_ANCHORS.magnetBaseCenterX + magnetSlidePx;

  return (
    <>
      {/* LỚP 1 (FAR PARALLAX 0.45): Tường phòng thí nghiệm, cửa sổ nắng chiều & Bảng phấn Vật lí 12 */}
      <ParallaxPlane depth={0.45}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8F2E4" />
              <stop offset="72%" stopColor="#EAE0CC" />
              <stop offset="100%" stopColor="#D8CCB4" />
            </linearGradient>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <linearGradient id="sunBeamGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(254, 243, 199, 0.48)" />
              <stop offset="100%" stopColor="rgba(254, 243, 199, 0.0)" />
            </linearGradient>
          </defs>

          {/* Tường phòng học */}
          <rect x={0} y={0} width={1920} height={1080} fill="url(#wallGrad)" />
          {/* Ốp chân tường gỗ */}
          <rect x={0} y={640} width={1920} height={18} fill="#B89B78" />

          {/* Khung cửa sổ lớn bên trái */}
          <g transform="translate(88, 92)">
            <rect
              x={0}
              y={0}
              width={350}
              height={460}
              rx={10}
              fill="url(#skyGrad)"
              stroke="#7C583A"
              strokeWidth={12}
            />
            {/* Tán cây xanh ngoài sân trường */}
            <circle cx={90} cy={380} r={95} fill="#65A30D" opacity={0.65} />
            <circle cx={210} cy={395} r={110} fill="#4D7C0F" opacity={0.62} />
            <circle cx={305} cy={370} r={80} fill="#84CC16" opacity={0.55} />
            {/* Đố cửa sổ */}
            <line x1={175} y1={0} x2={175} y2={460} stroke="#7C583A" strokeWidth={8} />
            <line x1={0} y1={225} x2={350} y2={225} stroke="#7C583A" strokeWidth={8} />
            {/* Bệ cửa sổ */}
            <rect x={-16} y={456} width={382} height={20} rx={5} fill="#8C6239" />
          </g>

          {/* Bảng phấn xanh Vật lí 12 ở trung tâm - phải */}
          <g transform="translate(560, 88)">
            <rect
              x={0}
              y={0}
              width={930}
              height={430}
              rx={12}
              fill={STUDIO_PALETTE.chalkboard}
              stroke={STUDIO_PALETTE.chalkboardFrame}
              strokeWidth={16}
            />
            {/* Khay đựng phấn */}
            <rect x={-10} y={422} width={950} height={18} rx={4} fill="#6E472B" />
            <rect x={140} y={416} width={34} height={7} rx={2} fill="#FFFFFF" />
            <rect x={185} y={416} width={30} height={7} rx={2} fill="#FDE047" />

            {/* Nội dung ghi phấn sạch đẹp chuẩn SGK Vật lí 12 */}
            <text
              x={44}
              y={58}
              fontFamily={STUDIO_FONTS.sans}
              fontSize={26}
              fontWeight={700}
              fill="rgba(241, 245, 249, 0.9)"
            >
              {lessonTitle}
            </text>
            <line
              x1={44}
              y1={76}
              x2={520}
              y2={76}
              stroke="rgba(253, 224, 71, 0.55)"
              strokeWidth={2.5}
            />

            {/* Công thức Từ thông & Suất điện động cảm ứng */}
            <text
              x={54}
              y={140}
              fontFamily={STUDIO_FONTS.mono}
              fontSize={30}
              fontWeight={700}
              fill="rgba(167, 243, 208, 0.88)"
            >
              Φ = N · B · S · cos(θ)
            </text>
            <text
              x={54}
              y={202}
              fontFamily={STUDIO_FONTS.mono}
              fontSize={32}
              fontWeight={700}
              fill="rgba(253, 224, 71, 0.92)"
            >
              e_c = - ΔΦ / Δt
            </text>

            {/* Hình vẽ phấn minh họa cuộn dây & đường sức từ trên bảng */}
            <g transform="translate(590, 165)" opacity={0.78}>
              <rect
                x={-95}
                y={-22}
                width={72}
                height={44}
                rx={4}
                fill="none"
                stroke="#FCA5A5"
                strokeWidth={3}
              />
              <text x={-59} y={7} textAnchor="middle" fontFamily={STUDIO_FONTS.mono} fontSize={20} fill="#FCA5A5">
                N  S
              </text>
              <path
                d="M -12 0 L 42 0 M 30 -8 L 42 0 L 30 8"
                fill="none"
                stroke="#FDE047"
                strokeWidth={3}
                strokeLinecap="round"
              />
              {[0, 26, 52, 78].map((ox) => (
                <ellipse
                  key={ox}
                  cx={92 + ox}
                  cy={0}
                  rx={18}
                  ry={46}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={2.6}
                />
              ))}
              <text x={130} y={74} textAnchor="middle" fontFamily={STUDIO_FONTS.sans} fontSize={18} fill="#CBD5E1">
                Biến thiên từ thông ΔΦ
              </text>
            </g>
          </g>

          {/* Áp phích khoa học treo tường bên phải */}
          <g transform="translate(1568, 122)">
            <rect
              x={0}
              y={0}
              width={230}
              height={310}
              rx={8}
              fill="#FFFBEB"
              stroke="#94A3B8"
              strokeWidth={5}
            />
            <text
              x={115}
              y={38}
              textAnchor="middle"
              fontFamily={STUDIO_FONTS.sans}
              fontSize={16}
              fontWeight={800}
              fill="#1E293B"
            >
              CẤU TRÚC VẬT CHẤT
            </text>
            <g transform="translate(115, 160)">
              <ellipse cx={0} cy={0} rx={72} ry={28} transform="rotate(28)" fill="none" stroke="#3B82F6" strokeWidth={2.4} />
              <ellipse cx={0} cy={0} rx={72} ry={28} transform="rotate(-28)" fill="none" stroke="#3B82F6" strokeWidth={2.4} />
              <ellipse cx={0} cy={0} rx={72} ry={28} transform="rotate(90)" fill="none" stroke="#3B82F6" strokeWidth={2.4} />
              <circle cx={0} cy={0} r={11} fill="#EF4444" />
              <circle cx={62} cy={32} r={5} fill="#0EA5E9" />
              <circle cx={-58} cy={30} r={5} fill="#0EA5E9" />
            </g>
          </g>

          {/* Luồng nắng ấm chiếu xiên từ cửa sổ vào phòng thí nghiệm */}
          <polygon points="95,95 435,95 980,760 320,760" fill="url(#sunBeamGrad)" />
        </svg>
      </ParallaxPlane>

      {/* LỚP 2 (MIDGROUND PARALLAX 0.76): Kệ dụng cụ thí nghiệm & Đèn thả trần */}
      <ParallaxPlane depth={0.76}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Hai đèn chụp phòng thí nghiệm thả trần */}
          {[490, 1340].map((lx) => (
            <g key={lx} transform={`translate(${lx}, 0)`}>
              <line x1={0} y1={0} x2={0} y2={68} stroke="#334155" strokeWidth={4} />
              <path
                d="M -52 96 C -42 64, 42 64, 52 96 Z"
                fill="#334155"
                stroke="#1E293B"
                strokeWidth={3}
              />
              <ellipse cx={0} cy={96} rx={48} ry={8} fill="#FEF3C7" />
            </g>
          ))}

          {/* Kệ gỗ đựng bình tam giác & âm thoa phía bên trái sau lưng học sinh */}
          <g transform="translate(116, 588)">
            <rect x={0} y={0} width={310} height={14} rx={4} fill="#8C5E3C" />
            {/* Bình cầu & ống nghiệm thủy tinh */}
            <path
              d="M 48 0 L 64 -42 L 64 -62 L 76 -62 L 76 -42 L 92 0 Z"
              fill="rgba(56, 189, 248, 0.45)"
              stroke="#0F172A"
              strokeWidth={2.4}
            />
            <rect
              x={124}
              y={-54}
              width={46}
              height={54}
              rx={5}
              fill="#F8FAFC"
              stroke="#0F172A"
              strokeWidth={2.4}
            />
            <circle cx={147} cy={-28} r={14} fill="#E2E8F0" stroke="#334155" strokeWidth={2} />
            <line x1={147} y1={-28} x2={155} y2={-38} stroke="#EF4444" strokeWidth={2.2} />
            {/* Âm thoa Vật lí */}
            <path
              d="M 218 0 L 218 -20 M 208 -56 L 208 -26 Q 218 -16, 228 -26 L 228 -56"
              fill="none"
              stroke="#64748B"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        </svg>
      </ParallaxPlane>

      {/* LỚP 3 (MAIN STAGE PARALLAX 1.0): Nhân vật học sinh + Bàn thí nghiệm + Thiết bị Vật lí + Canvas 2D */}
      <ParallaxPlane depth={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Nhân vật học sinh đứng phía sau mặt bàn thí nghiệm */}
          {children}

          {/* MẶT BÀN THÍ NGHIỆM VẬT LÍ GỖ SỒI & KHUNG THÉP */}
          <g>
            {/* Đổ bóng mặt bàn */}
            <rect x={40} y={706} width={1840} height={374} fill="#1E293B" />
            <rect x={80} y={744} width={1760} height={336} fill="#263349" />
            {/* Cạnh gỗ sồi dày */}
            <polygon
              points="70,676 1850,676 1890,712 30,712"
              fill="#D69E66"
              stroke="#1D2436"
              strokeWidth={3}
            />
            <rect
              x={30}
              y={712}
              width={1860}
              height={32}
              rx={4}
              fill="#9B6637"
              stroke="#1D2436"
              strokeWidth={3}
            />
          </g>

          {/* DÂY DẪN ĐIỆN NỐI TỪ HỘP ĐIỀU KHIỂN -> CUỘN DÂY -> DAO ĐỘNG KÝ */}
          <path
            d="M 808 686 C 850 704, 920 704, 985 676"
            fill="none"
            stroke="#DC2626"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path
            d="M 1122 674 C 1175 706, 1218 702, 1254 668"
            fill="none"
            stroke="#2563EB"
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <path
            d="M 1114 684 C 1170 718, 1222 714, 1258 682"
            fill="none"
            stroke="#EF4444"
            strokeWidth={5.5}
            strokeLinecap="round"
          />

          {/* 1. BỘ CÔNG TẮC KÍCH HOẠT THÍ NGHIỆM (Ngay tầm tay phải của Minh Anh) */}
          <g transform={`translate(${LAB_ANCHORS.switchBoxX}, 684)`}>
            <rect
              x={-48}
              y={-22}
              width={96}
              height={36}
              rx={8}
              fill="#334155"
              stroke="#1D2436"
              strokeWidth={3}
            />
            {/* Đèn báo trạng thái */}
            <circle
              cx={-26}
              cy={-4}
              r={6.5}
              fill={isSwitchOn ? "#10B981" : "#F59E0B"}
              stroke="#0F172A"
              strokeWidth={2}
            />
            {/* Cần gạt công tắc vật lí */}
            <g transform={`translate(8, -22) rotate(${switchAngleDeg.toFixed(1)})`}>
              <line x1={0} y1={0} x2={0} y2={-28} stroke="#CBD5E1" strokeWidth={6} strokeLinecap="round" />
              <circle cx={0} cy={-30} r={9} fill="#EF4444" stroke="#1D2436" strokeWidth={2.5} />
            </g>
          </g>

          {/* 2. BỘ CUỘN DÂY CẢM ỨNG (SOLENOID) & THANH NAM CHÂM N-S CÓ PHỐI CẢNH ĐỒNG TÂM */}
          <g>
            {/* Chân đế mica & Thanh trượt dẫn hướng bằng đồng */}
            <rect
              x={795}
              y={678}
              width={355}
              height={16}
              rx={5}
              fill="#475569"
              stroke="#1D2436"
              strokeWidth={2.8}
            />
            <rect
              x={812}
              y={630}
              width={290}
              height={8}
              rx={4}
              fill="#CBD5E1"
              stroke="#334155"
              strokeWidth={2}
            />

            {/* Nửa vòng dây đồng PHÍA SAU thanh nam châm */}
            {[-56, -34, -12, 10, 32, 54].map((offsetX, i) => (
              <path
                key={`back-${i}`}
                d={`M ${LAB_ANCHORS.coilCenterX + offsetX} ${LAB_ANCHORS.coilCenterY - 46} C ${LAB_ANCHORS.coilCenterX + offsetX - 18} ${LAB_ANCHORS.coilCenterY - 46}, ${LAB_ANCHORS.coilCenterX + offsetX - 18} ${LAB_ANCHORS.coilCenterY + 46}, ${LAB_ANCHORS.coilCenterX + offsetX} ${LAB_ANCHORS.coilCenterY + 46}`}
                fill="none"
                stroke="#9A4E1C"
                strokeWidth={9}
                strokeLinecap="round"
              />
            ))}

            {/* THANH NAM CHÂM VĨNH CỬU (N - ĐỎ / S - XANH) TRƯỢT XUYÊN QUA LÒNG CUỘN DÂY */}
            <g transform={`translate(${magnetCenterX.toFixed(1)}, ${LAB_ANCHORS.coilCenterY})`}>
              {/* Cực Nam (S - Trái) */}
              <rect
                x={-68}
                y={-20}
                width={68}
                height={40}
                rx={4}
                fill={STUDIO_PALETTE.magnetSouth}
                stroke="#1D2436"
                strokeWidth={2.8}
              />
              {/* Cực Bắc (N - Phải, đi đầu vào cuộn dây) */}
              <rect
                x={0}
                y={-20}
                width={68}
                height={40}
                rx={4}
                fill={STUDIO_PALETTE.magnetNorth}
                stroke="#1D2436"
                strokeWidth={2.8}
              />
              <text
                x={-34}
                y={7}
                textAnchor="middle"
                fontFamily={STUDIO_FONTS.sans}
                fontSize={21}
                fontWeight={800}
                fill="#FFFFFF"
              >
                S
              </text>
              <text
                x={34}
                y={7}
                textAnchor="middle"
                fontFamily={STUDIO_FONTS.sans}
                fontSize={21}
                fontWeight={800}
                fill="#FFFFFF"
              >
                N
              </text>
            </g>

            {/* Nửa vòng dây đồng PHÍA TRƯỚC che thanh nam châm (Tạo chiều sâu 3D thật!) */}
            {[-56, -34, -12, 10, 32, 54].map((offsetX, i) => (
              <g key={`front-${i}`}>
                <path
                  d={`M ${LAB_ANCHORS.coilCenterX + offsetX} ${LAB_ANCHORS.coilCenterY - 46} C ${LAB_ANCHORS.coilCenterX + offsetX + 18} ${LAB_ANCHORS.coilCenterY - 46}, ${LAB_ANCHORS.coilCenterX + offsetX + 18} ${LAB_ANCHORS.coilCenterY + 46}, ${LAB_ANCHORS.coilCenterX + offsetX} ${LAB_ANCHORS.coilCenterY + 46}`}
                  fill="none"
                  stroke={STUDIO_PALETTE.copper}
                  strokeWidth={9.5}
                  strokeLinecap="round"
                />
                {/* Vệt ánh kim đồng phát sáng khi có dòng cảm ứng */}
                <path
                  d={`M ${LAB_ANCHORS.coilCenterX + offsetX + 6} ${LAB_ANCHORS.coilCenterY - 34} C ${LAB_ANCHORS.coilCenterX + offsetX + 15} ${LAB_ANCHORS.coilCenterY - 14}, ${LAB_ANCHORS.coilCenterX + offsetX + 15} ${LAB_ANCHORS.coilCenterY + 14}, ${LAB_ANCHORS.coilCenterX + offsetX + 6} ${LAB_ANCHORS.coilCenterY + 34}`}
                  fill="none"
                  stroke={inductionIntensity > 0.25 ? "#FDE047" : STUDIO_PALETTE.copperHighlight}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Hai trụ đỡ cuộn dây */}
            <rect x={984} y={666} width={14} height={20} rx={3} fill="#D97706" stroke="#1D2436" strokeWidth={2.2} />
            <rect x={1112} y={666} width={14} height={20} rx={3} fill="#D97706" stroke="#1D2436" strokeWidth={2.2} />
          </g>

          {/* 3. MÁY DAO ĐỘNG KÝ HIỆN SÓNG (OSCILLOSCOPE) BÊN PHẢI BÀN */}
          <g transform="translate(1252, 462)">
            {/* Vỏ máy kim loại phòng thí nghiệm */}
            <rect
              x={0}
              y={0}
              width={436}
              height={236}
              rx={18}
              fill="#E2E8F0"
              stroke="#1D2436"
              strokeWidth={3.4}
            />
            <rect
              x={10}
              y={10}
              width={416}
              height={216}
              rx={13}
              fill="#CBD5E1"
              stroke="#94A3B8"
              strokeWidth={1.6}
            />

            {/* Viền đen quanh màn hình CRT (vùng sóng thực vẽ bằng LabCanvas2DFx) */}
            <rect
              x={22}
              y={26}
              width={300}
              height={180}
              rx={14}
              fill="#0F172A"
              stroke="#1E293B"
              strokeWidth={3}
            />

            {/* Bảng nút vặn điều chỉnh bên phải màn hình dao động ký */}
            <g transform="translate(340, 32)">
              <text
                x={38}
                y={14}
                textAnchor="middle"
                fontFamily={STUDIO_FONTS.mono}
                fontSize={12}
                fontWeight={700}
                fill="#1E293B"
              >
                CRO-12
              </text>
              {/* Nút xoay VOLTS/DIV */}
              <circle cx={38} cy={52} r={20} fill="#334155" stroke="#0F172A" strokeWidth={2.6} />
              <line x1={38} y1={52} x2={50} y2={40} stroke="#38F8C6" strokeWidth={3} strokeLinecap="round" />
              {/* Nút xoay TIME/DIV */}
              <circle cx={38} cy={112} r={20} fill="#334155" stroke="#0F172A" strokeWidth={2.6} />
              <line x1={38} y1={112} x2={26} y2={100} stroke="#FBBF24" strokeWidth={3} strokeLinecap="round" />
              {/* Đèn tín hiệu sóng */}
              <circle
                cx={22}
                cy={158}
                r={6.5}
                fill={scopeActive > 0.2 ? "#10B981" : "#64748B"}
                stroke="#0F172A"
                strokeWidth={2}
              />
              <text
                x={48}
                y={162}
                fontFamily={STUDIO_FONTS.mono}
                fontSize={11}
                fontWeight={700}
                fill="#0F172A"
              >
                EMF
              </text>
            </g>
          </g>
        </svg>

        {/* LỚP CANVAS 2D ĐỒNG BỘ KHUNG HÌNH: Vẽ đường sức từ, hạt bụi nắng & sóng dao động ký thực */}
        <LabCanvas2DFx
          magnetCenterX={magnetCenterX}
          coilCenterX={LAB_ANCHORS.coilCenterX}
          coilCenterY={LAB_ANCHORS.coilCenterY}
          inductionIntensity={inductionIntensity}
          scopeActive={scopeActive}
          scopeScreenRect={LAB_ANCHORS.scopeScreen}
        />
      </ParallaxPlane>

      {/* LỚP 4 (FOREGROUND PARALLAX 1.32): Bình thủy tinh tiền cảnh tạo chiều sâu điện ảnh */}
      <ParallaxPlane depth={1.32}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Bình tam giác Erlenmeyer mờ góc trái dưới */}
          <g transform="translate(88, 960)" opacity={0.82}>
            <path
              d="M -52 120 L -18 -30 L -18 -72 L 18 -72 L 18 -30 L 52 120 Z"
              fill="rgba(186, 230, 253, 0.35)"
              stroke="#0F172A"
              strokeWidth={3.5}
            />
            <path
              d="M -38 62 L 38 62 L 50 116 L -50 116 Z"
              fill="rgba(45, 212, 191, 0.48)"
            />
          </g>
          {/* Giá thí nghiệm mờ góc phải dưới */}
          <g transform="translate(1828, 920)" opacity={0.75}>
            <rect x={-10} y={-140} width={14} height={300} rx={5} fill="#1E293B" />
            <rect x={-65} y={-60} width={65} height={12} rx={4} fill="#334155" />
          </g>
        </svg>
      </ParallaxPlane>
    </>
  );
};
