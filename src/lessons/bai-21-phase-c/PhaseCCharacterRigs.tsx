import React, {useEffect, useRef} from "react";
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from "remotion";
import {
  getLinhSyllableLipState,
  type LinhPhoneticViseme,
} from "./linh-syllable-lipsync-24fps";

export type VisemeCode = "rest" | "a" | "o" | "e" | "m";

const SPRITE_BASE = "art-direction/phase-c-sprites";
const VISEME_BASE = `${SPRITE_BASE}/visemes`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ============================================================================
// PER-POSE HEAD-RELATIVE MOUTH & EYE ANCHOR REGISTRY (MASTER STANDARD V1.0)
// ============================================================================
/**
 * Every pose has its OWN calibrated MouthAnchor & EyeAnchor in local head-rig
 * coordinates (480x660 for OTS, 440x560 for ECU) on top of a 100% clean
 * `*-mouthless.png` base sprite — physically preventing double mouths or nose drift!
 */
export interface PoseFacialAnchorSpec {
  readonly baseMouthlessSprite: string;
  readonly foregroundHandSprite?: string;
  readonly mouthAnchor: {
    readonly cx: number;
    readonly cy: number;
    readonly width: number;
    readonly height: number;
    readonly rotDeg: number;
    readonly prefix: "pa" | "pb" | "pc" | "ecu2" | "ecu3";
  };
  readonly eyeAnchor: {
    readonly leftPupil: readonly [number, number];
    readonly rightPupil: readonly [number, number];
    readonly blinkCenter: readonly [number, number];
    readonly blinkSize: readonly [number, number];
    readonly blinkRotDeg: number;
  };
}

export const LINH_FACIAL_ANCHORS: Record<
  "ots-a" | "ots-b" | "ots-c" | "ecu-2" | "ecu-3",
  PoseFacialAnchorSpec
> = {
  "ots-a": {
    baseMouthlessSprite: `${SPRITE_BASE}/linh-ots-pose-a-mouthless.png`,
    foregroundHandSprite: `${SPRITE_BASE}/linh-ots-pose-a-hand-fg.png`,
    mouthAnchor: {cx: 228, cy: 185, width: 45, height: 29, rotDeg: -2.0, prefix: "pa"},
    eyeAnchor: {
      leftPupil: [193, 134],
      rightPupil: [248, 135],
      blinkCenter: [224, 133],
      blinkSize: [108, 48],
      blinkRotDeg: -1.0,
    },
  },
  "ots-b": {
    baseMouthlessSprite: `${SPRITE_BASE}/linh-ots-pose-b-mouthless.png`,
    mouthAnchor: {cx: 232, cy: 185, width: 48, height: 31, rotDeg: -4.0, prefix: "pb"},
    eyeAnchor: {
      leftPupil: [194, 130],
      rightPupil: [250, 129],
      blinkCenter: [227, 130],
      blinkSize: [110, 48],
      blinkRotDeg: -3.0,
    },
  },
  "ots-c": {
    baseMouthlessSprite: `${SPRITE_BASE}/linh-ots-pose-c-mouthless.png`,
    mouthAnchor: {cx: 225, cy: 189, width: 48, height: 32, rotDeg: -1.0, prefix: "pc"},
    eyeAnchor: {
      leftPupil: [190, 134],
      rightPupil: [249, 134],
      blinkCenter: [225, 133],
      blinkSize: [110, 50],
      blinkRotDeg: -1.0,
    },
  },
  "ecu-2": {
    baseMouthlessSprite: `${SPRITE_BASE}/linh-ecu-2-mouthless.png`,
    mouthAnchor: {cx: 255, cy: 262, width: 64, height: 44, rotDeg: -1.5, prefix: "ecu2"},
    eyeAnchor: {
      leftPupil: [216, 176],
      rightPupil: [296, 181],
      blinkCenter: [262, 177],
      blinkSize: [134, 56],
      blinkRotDeg: 2.0,
    },
  },
  "ecu-3": {
    baseMouthlessSprite: `${SPRITE_BASE}/linh-ecu-3-mouthless.png`,
    mouthAnchor: {cx: 257, cy: 262, width: 74, height: 46, rotDeg: 1.5, prefix: "ecu3"},
    eyeAnchor: {
      leftPupil: [222, 180],
      rightPupil: [298, 184],
      blinkCenter: [266, 181],
      blinkSize: [134, 56],
      blinkRotDeg: 2.0,
    },
  },
};

function resolveVisemeSpritePath(
  prefix: "pa" | "pb" | "pc" | "ecu2" | "ecu3",
  viseme: LinhPhoneticViseme
): string {
  if (viseme === "curious") {
    return prefix === "pc" ? `${VISEME_BASE}/pc-curious.png` : `${VISEME_BASE}/${prefix}-rest.png`;
  }
  if (viseme === "smile") {
    return prefix === "ecu3" ? `${VISEME_BASE}/ecu3-smile.png` : `${VISEME_BASE}/${prefix}-rest.png`;
  }
  return `${VISEME_BASE}/${prefix}-${viseme}.png`;
}

/**
 * Natural 4-frame blink envelope (0 = open, 1 = closed)
 */
function computeBlinkWeight(localFrame: number, blinkStarts: number[]): number {
  for (const start of blinkStarts) {
    const dt = localFrame - start;
    if (dt === 0) return 0.55;
    if (dt === 1 || dt === 2) return 1.0;
    if (dt === 3) return 0.45;
  }
  return 0;
}

// ============================================================================
// 1. SHOT 1 (Frames 0..52): LINH FULL-BODY WALK TO RUTHERFORD WORKBENCH
// ============================================================================
export interface Shot1LinhWalkProps {
  localFrame?: number;
}

export const Shot1LinhWalkArrivalRig: React.FC<Shot1LinhWalkProps> = ({
  localFrame: propLocalFrame,
}) => {
  const rawFrame = useCurrentFrame();
  const f = propLocalFrame ?? rawFrame;
  const secCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Synced to wooden-floor Foley footsteps at Frames 7, 19, 30, 41
  let celFile = `${SPRITE_BASE}/linh-walk-cel-1-contact.png`;
  if (f < 6) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-1-contact.png`;
  } else if (f < 12) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-2-down.png`;
  } else if (f < 18) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-3-passing.png`;
  } else if (f < 24) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-2-down.png`;
  } else if (f < 29) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-1-contact.png`;
  } else if (f < 35) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-3-passing.png`;
  } else if (f < 40) {
    celFile = `${SPRITE_BASE}/linh-walk-cel-2-down.png`;
  } else {
    celFile = `${SPRITE_BASE}/linh-walk-cel-4-arrive.png`;
  }

  const walkProgress = interpolate(f, [0, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const worldX = interpolate(walkProgress, [0, 1], [1470, 1085]);
  const groundY = interpolate(walkProgress, [0, 1], [992, 978]);

  let hipBobY = 0;
  if (f < 38) {
    const stepPhase = ((f - 2) / 10.5) * Math.PI * 2;
    hipBobY = Math.cos(stepPhase) * 7.5;
  } else {
    const settleT = clamp01((f - 38) / 14);
    hipBobY = Math.sin(settleT * Math.PI * 1.5) * (1 - settleT) * 6.5 + 3.0;
  }

  const torsoTiltDeg =
    f < 38
      ? -1.6 + Math.sin(f * 0.35) * 0.7
      : interpolate(f, [38, 45, 52], [-1.5, -3.6, -2.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const walkSpeed = f < 38 ? 1.0 - 0.45 * walkProgress : Math.max(0, 1 - (f - 38) / 9) * 0.55;

  useEffect(() => {
    const canvas = secCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const lagPhase = (f - 3) * 0.42;
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const baseX = 212 + i * 5;
      const baseY = 108 + i * 8;
      const flutterX = 14 * walkSpeed + Math.sin(lagPhase + i * 0.9) * (5 * walkSpeed + 1.5);
      const flutterY = 22 + Math.cos(lagPhase + i * 0.7) * 3;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(
        baseX + flutterX * 0.65,
        baseY + flutterY * 0.45,
        baseX + flutterX,
        baseY + flutterY
      );
      ctx.strokeStyle = i === 2 ? "rgba(78, 52, 38, 0.72)" : "rgba(36, 26, 22, 0.82)";
      ctx.lineWidth = 3.2 - i * 0.6;
      ctx.stroke();
    }

    if (walkSpeed > 0.08) {
      const coatSwing = 12 * walkSpeed + Math.sin(lagPhase - 0.6) * 5 * walkSpeed;
      ctx.beginPath();
      ctx.moveTo(234, 340);
      ctx.quadraticCurveTo(250 + coatSwing * 0.6, 395, 246 + coatSwing, 442);
      ctx.strokeStyle = "rgba(248, 236, 210, 0.52)";
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }
    ctx.restore();
  }, [f, walkSpeed]);

  const spriteScale = 0.96;
  const spriteW = 380 * spriteScale;
  const spriteH = 700 * spriteScale;
  const shadowScaleX = 1.0 + (hipBobY / 18) * 0.22;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <div
        style={{
          position: "absolute",
          left: worldX - 88 * shadowScaleX,
          top: groundY - 18,
          width: 176 * shadowScaleX,
          height: 34,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse at center, rgba(44, 28, 16, 0.42) 0%, rgba(44, 28, 16, 0.16) 55%, rgba(44, 28, 16, 0) 78%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: worldX - 190 * spriteScale,
          top: groundY - 676 * spriteScale + hipBobY,
          width: spriteW,
          height: spriteH,
          transformOrigin: `${190 * spriteScale}px ${676 * spriteScale}px`,
          transform: `rotate(${torsoTiltDeg.toFixed(2)}deg)`,
        }}
      >
        <canvas
          ref={secCanvasRef}
          width={380}
          height={700}
          style={{position: "absolute", inset: 0, width: "100%", height: "100%"}}
        />
        <Img
          src={staticFile(celFile)}
          style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain"}}
        />
      </div>
    </div>
  );
};

// ============================================================================
// 2. SHOT 2 (Frames 52..220): LINH OTS MARBLE ACTING (ZERO DOUBLE MOUTH!)
// ============================================================================
export interface Shot2LinhOTSProps {
  /** Local frame within Shot 2 (0..168 @ 24fps; globalFrame = 52 + localFrame) */
  localFrame: number;
  viseme?: VisemeCode;
  energy?: number;
}

export const Shot2LinhOTSActingRig: React.FC<Shot2LinhOTSProps> = ({localFrame: f}) => {
  const hairCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const globalFrame = 52 + f;
  const syllableLip = getLinhSyllableLipState(globalFrame);

  // Crisp traditional 2D cel pose switching right on blink/anticipation frames (ZERO translucent ghosting!):
  // - Act A (local 0..27 = Frames 52..79): Pose A pondering ("Khoan đã...")
  // - Swap A -> B at local 28 (Frame 80, mid-blink during silent marble lift; chime hits at Frame 83!)
  // - Act B (local 28..98 = Frames 80..150): Pose B examining lifted marble ("Nếu nguyên tử đặc kín như viên bi,")
  // - Swap B -> C at local 99 (Frame 151, mid-blink during silent comma pause!)
  // - Act C (local 99..168 = Frames 151..220): Pose C open questioning palm ("làm sao hạt alpha xuyên qua được ta?")
  const activePoseKey: "ots-a" | "ots-b" | "ots-c" =
    f < 28 ? "ots-a" : f < 99 ? "ots-b" : "ots-c";

  const poseSpec = LINH_FACIAL_ANCHORS[activePoseKey];
  const {mouthAnchor, eyeAnchor} = poseSpec;

  // Natural breathing + anticipation dips right across the cel switches (f=24..32 and f=96..104)
  const breathY = Math.sin(f * 0.16) * 2.5;
  const anticDipY =
    interpolate(f, [23, 28, 35], [0, 8.0, -2.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(f, [95, 99, 108], [0, 5.5, -2.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const smoothTiltA = interpolate(f, [0, 28], [-1.8, -0.6], {extrapolateRight: "clamp"});
  const smoothTiltB = interpolate(f, [28, 36, 98], [-0.6, 1.1, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const smoothTiltC = interpolate(f, [99, 108, 168], [0.5, 1.9, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const baseTilt =
    (activePoseKey === "ots-a"
      ? smoothTiltA
      : activePoseKey === "ots-b"
        ? smoothTiltB
        : smoothTiltC) +
    Math.sin(f * 0.13) * 0.45;

  // Eyelid blinks placed on natural silent thought transitions (f=27, f=98, f=161)
  const blinkWeight = computeBlinkWeight(f, [27, 98, 161]);

  // Subtle pupil catchlight gaze tracking
  const gazeShiftX = activePoseKey === "ots-a" ? 0.5 : activePoseKey === "ots-b" ? 2.6 : 1.5;
  const gazeShiftY = activePoseKey === "ots-a" ? 1.0 : activePoseKey === "ots-b" ? -1.6 : -0.4;

  useEffect(() => {
    const canvas = hairCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle dark espresso hair wisps ONLY on outer hair silhouette (never crossing face!)
    const phase = f * 0.13;
    ctx.save();
    ctx.lineCap = "round";
    const wisps = [
      {x: 92, y: 84, dx: -12, dy: 46, amp: 2.6},
      {x: 84, y: 128, dx: -15, dy: 54, amp: 3.2},
    ];
    wisps.forEach((w, idx) => {
      const sway = Math.sin(phase + idx * 1.3) * w.amp;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.quadraticCurveTo(w.x + w.dx * 0.5 + sway * 0.6, w.y + w.dy * 0.5, w.x + w.dx + sway, w.y + w.dy);
      ctx.strokeStyle = "rgba(52, 34, 24, 0.72)";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });

    // Sunlit refraction halo around lifted marble during Act B (f=28..98)
    if (activePoseKey === "ots-b") {
      const mx = 318;
      const my = 134;
      const pulse = 1 + Math.sin(f * 0.28) * 0.1;
      const grad = ctx.createRadialGradient(mx, my, 4, mx, my, 36 * pulse);
      grad.addColorStop(0, "rgba(255, 248, 220, 0.36)");
      grad.addColorStop(0.55, "rgba(186, 230, 253, 0.20)");
      grad.addColorStop(1, "rgba(255, 248, 220, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, 36 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }, [f, activePoseKey]);

  const rigScale = 1.42;
  const visemeSprite = resolveVisemeSpritePath(mouthAnchor.prefix, syllableLip.viseme);
  const mouthW = mouthAnchor.width * (syllableLip.viseme === "o" ? 0.84 : 1.0);
  const mouthH = mouthAnchor.height * syllableLip.jawScaleY;

  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 168 + breathY + anticDipY,
        width: 480 * rigScale,
        height: 660 * rigScale,
        transformOrigin: `${195 * rigScale}px ${420 * rigScale}px`,
        transform: `rotate(${baseTilt.toFixed(2)}deg)`,
        pointerEvents: "none",
      }}
    >
      {/* Unified 480x660 local head/body space: mouth, eyes & hand move 100% locked to head! */}
      <div
        style={{
          position: "relative",
          width: 480,
          height: 660,
          transform: `scale(${rigScale})`,
          transformOrigin: "top left",
        }}
      >
        {/* 1. CLEAN MOUTHLESS BASE SPRITE (zero original mouth underneath!) */}
        <Img
          src={staticFile(poseSpec.baseMouthlessSprite)}
          style={{position: "absolute", inset: 0, width: 480, height: 660}}
        />

        {/* 2. POSE-SPECIFIC ANATOMICAL MOUTH ANCHOR (syllable-accurate gouache viseme) */}
        <Img
          src={staticFile(visemeSprite)}
          style={{
            position: "absolute",
            left: mouthAnchor.cx - mouthW * 0.5,
            top: mouthAnchor.cy - mouthH * 0.5,
            width: mouthW,
            height: mouthH,
            transformOrigin: "center center",
            transform: `rotate(${mouthAnchor.rotDeg}deg)`,
          }}
        />

        {/* 3. FOREGROUND FINGER LAYER ON POSE A (lips articulate naturally behind finger!) */}
        {poseSpec.foregroundHandSprite && (
          <Img
            src={staticFile(poseSpec.foregroundHandSprite)}
            style={{position: "absolute", inset: 0, width: 480, height: 660}}
          />
        )}

        {/* 4. ARTICULATED MARBLE INBETWEEN ON TRANSITIONS */}
        {f >= 25 && f <= 31 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/prop-glass-marble.png`)}
            style={{
              position: "absolute",
              left: interpolate(f, [25, 31], [248, 299], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
              top: interpolate(f, [25, 31], [235, 116], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }),
              width: 36,
              height: 36,
              opacity: 0.88,
            }}
          />
        )}
        {f >= 96 && f <= 102 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/prop-glass-marble.png`)}
            style={{
              position: "absolute",
              left: interpolate(f, [96, 102], [299, 173], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
              top: interpolate(f, [96, 102], [116, 258], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.inOut(Easing.cubic),
              }),
              width: 36,
              height: 36,
              opacity: 0.88,
            }}
          />
        )}

        {/* 5. PER-POSE CALIBRATED PUPIL CATCHLIGHTS */}
        {blinkWeight < 0.6 && (
          <>
            <div
              style={{
                position: "absolute",
                left: eyeAnchor.leftPupil[0] - 2 + gazeShiftX,
                top: eyeAnchor.leftPupil[1] - 3 + gazeShiftY,
                width: 4.4,
                height: 4.4,
                borderRadius: "50%",
                backgroundColor: "rgba(255, 250, 238, 0.92)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: eyeAnchor.rightPupil[0] - 2 + gazeShiftX,
                top: eyeAnchor.rightPupil[1] - 3 + gazeShiftY,
                width: 4.0,
                height: 4.0,
                borderRadius: "50%",
                backgroundColor: "rgba(255, 250, 238, 0.9)",
              }}
            />
          </>
        )}

        {/* 6. PER-POSE CALIBRATED EYELID BLINK */}
        {blinkWeight > 0.01 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/linh-blink-closed.png`)}
            style={{
              position: "absolute",
              left: eyeAnchor.blinkCenter[0] - eyeAnchor.blinkSize[0] * 0.5,
              top: eyeAnchor.blinkCenter[1] - eyeAnchor.blinkSize[1] * 0.5,
              width: eyeAnchor.blinkSize[0],
              height: eyeAnchor.blinkSize[1],
              transform: `rotate(${eyeAnchor.blinkRotDeg}deg) scaleY(${(0.78 + 0.22 * blinkWeight).toFixed(2)})`,
              opacity: blinkWeight,
            }}
          />
        )}

        {/* 7. SECONDARY HAIR & MARBLE REFRACTION CANVAS */}
        <canvas
          ref={hairCanvasRef}
          width={480}
          height={660}
          style={{position: "absolute", inset: 0, width: 480, height: 660}}
        />
      </div>
    </div>
  );
};

// ============================================================================
// 3. SHOT 3 (Frames 220..288): ALPHA WAVE -> COIL -> LAUNCH -> 4-NUCLEON MORPH
// ============================================================================
export interface Shot3AlphaLaunchProps {
  localFrame: number;
  viseme: VisemeCode;
  energy: number;
}

export const Shot3AlphaLaunchRig: React.FC<Shot3AlphaLaunchProps> = ({
  localFrame: f,
  viseme,
  energy,
}) => {
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const isWave = f < 43;
  const isCoil = f >= 41 && f < 56;
  const isLaunch = f >= 54;

  const waveOpacity = interpolate(f, [40, 44], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const coilOpacity =
    interpolate(f, [40, 44], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) *
    interpolate(f, [53, 56], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const launchCharOpacity =
    interpolate(f, [53, 56], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) *
    interpolate(f, [59, 66], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  const nucleonMorph = interpolate(f, [58, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hoverBobY = isWave ? Math.sin(f * 0.28) * 8 : 0;
  const coilDx = interpolate(f, [41, 53, 55], [0, -42, -48], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const coilDy = interpolate(f, [41, 53], [0, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const launchDx =
    f >= 55
      ? interpolate(f, [55, 68], [0, 760], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.poly(2.6)),
        })
      : 0;
  const launchDy = f >= 55 ? interpolate(f, [55, 68], [0, -24], {extrapolateRight: "clamp"}) : 0;

  const posX = 560 + (f < 55 ? coilDx : -48 + launchDx);
  const posY = 535 + hoverBobY + (f < 55 ? coilDy : 14 + launchDy);

  const scaleX =
    f < 41
      ? 1
      : f < 55
        ? interpolate(f, [41, 54], [1, 0.91], {extrapolateRight: "clamp"})
        : interpolate(f, [55, 62], [1.14, 1.24], {extrapolateRight: "clamp"});
  const scaleY =
    f < 41
      ? 1
      : f < 55
        ? interpolate(f, [41, 54], [1, 1.07], {extrapolateRight: "clamp"})
        : interpolate(f, [55, 62], [0.9, 0.85], {extrapolateRight: "clamp"});

  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const auraRadius = 115 + clamp01(energy) * 28 + (f >= 42 ? 22 : 0);
    const aura = ctx.createRadialGradient(posX, posY, 10, posX, posY, auraRadius);
    aura.addColorStop(0, "rgba(255, 232, 148, 0.55)");
    aura.addColorStop(0.5, "rgba(245, 158, 11, 0.22)");
    aura.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(posX, posY, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    if (nucleonMorph < 0.92) {
      const ribbonAlpha = (1 - nucleonMorph) * 0.72;
      ctx.save();
      ctx.lineCap = "round";
      for (let r = 0; r < 2; r++) {
        const startX = posX - 58;
        const startY = posY - 46 + r * 14;
        const tailLen = f >= 55 ? 190 : 95;
        const wave1 = Math.sin(f * 0.45 + r * 1.4) * 16;
        const wave2 = Math.cos(f * 0.38 + r * 1.1) * 22;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(
          startX - tailLen * 0.4,
          startY + wave1,
          startX - tailLen * 0.75,
          startY + wave2,
          startX - tailLen,
          startY + wave1 * 0.7 + r * 8
        );
        ctx.strokeStyle =
          r === 0 ? `rgba(251, 191, 36, ${ribbonAlpha})` : `rgba(254, 240, 138, ${ribbonAlpha * 0.8})`;
        ctx.lineWidth = 7 - r * 2.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (f >= 55) {
      const streakAlpha = interpolate(f, [55, 59, 68], [0.2, 0.85, 0.45], {extrapolateRight: "clamp"});
      ctx.save();
      ctx.lineCap = "round";
      for (let s = 0; s < 6; s++) {
        const sy = posY - 50 + s * 20;
        const sxEnd = posX - 30 - (s % 2) * 35;
        const sxStart = Math.max(430, sxEnd - 220 - s * 28);
        const grad = ctx.createLinearGradient(sxStart, sy, sxEnd, sy);
        grad.addColorStop(0, "rgba(253, 224, 71, 0)");
        grad.addColorStop(1, `rgba(254, 240, 138, ${streakAlpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s % 2 === 0 ? 3.5 : 2.0;
        ctx.beginPath();
        ctx.moveTo(sxStart, sy);
        ctx.lineTo(sxEnd, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // SCIENTIFIC METAMORPHOSIS TARGET: EXACT 4 NUCLEONS (2 Protons + 2 Neutrons)
    if (nucleonMorph > 0.02) {
      ctx.save();
      ctx.translate(posX + 24, posY - 8);
      ctx.globalAlpha = nucleonMorph;
      const rot = f * 0.14;
      const rNuc = 17;
      const spread = 13;
      const nucleons: Array<{type: "p" | "n"; angle: number; z: number}> = [
        {type: "p", angle: rot + 0.0, z: Math.sin(rot)},
        {type: "n", angle: rot + Math.PI * 0.5, z: Math.cos(rot)},
        {type: "p", angle: rot + Math.PI, z: -Math.sin(rot)},
        {type: "n", angle: rot + Math.PI * 1.5, z: -Math.cos(rot)},
      ];
      nucleons.sort((a, b) => a.z - b.z);

      for (const nuc of nucleons) {
        const nx = Math.cos(nuc.angle) * spread;
        const ny = Math.sin(nuc.angle) * (spread * 0.72);
        const g = ctx.createRadialGradient(nx - 5, ny - 5, 2, nx, ny, rNuc);
        if (nuc.type === "p") {
          g.addColorStop(0, "#FCA5A5");
          g.addColorStop(0.55, "#DC2626");
          g.addColorStop(1, "#7F1D1D");
        } else {
          g.addColorStop(0, "#CBD5E1");
          g.addColorStop(0.55, "#475569");
          g.addColorStop(1, "#1E293B");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, rNuc, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.75)";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (nuc.type === "p") {
          ctx.fillStyle = "#FFFBEB";
          ctx.font = "bold 15px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+", nx, ny + 0.5);
        }
      }
      ctx.restore();
    }
  }, [f, posX, posY, energy, nucleonMorph]);

  const speechPulse = viseme !== "rest" ? 1 + clamp01(energy) * 0.045 : 1;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={fxCanvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />
      <div
        style={{
          position: "absolute",
          left: posX - 240 * 0.88,
          top: posY - 260 * 0.88,
          width: 480 * 0.88,
          height: 520 * 0.88,
          transformOrigin: "center center",
          transform: `scale(${(scaleX * speechPulse).toFixed(3)}, ${(scaleY * speechPulse).toFixed(3)})`,
        }}
      >
        {isWave && waveOpacity > 0.01 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/alpha-pose-1-wave.png`)}
            style={{position: "absolute", inset: 0, width: "100%", height: "100%", opacity: waveOpacity}}
          />
        )}
        {isCoil && coilOpacity > 0.01 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/alpha-pose-2-coil.png`)}
            style={{position: "absolute", inset: 0, width: "100%", height: "100%", opacity: coilOpacity}}
          />
        )}
        {isLaunch && launchCharOpacity > 0.01 && (
          <Img
            src={staticFile(`${SPRITE_BASE}/alpha-pose-3-launch.png`)}
            style={{position: "absolute", inset: 0, width: "100%", height: "100%", opacity: launchCharOpacity}}
          />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 4. SHOT 5 (Frames 342..404): ALPHA COMEDIC RECOIL SPIRIT OVERLAY
// ============================================================================
export interface Shot5AlphaShockProps {
  localFrame: number;
  anchorX?: number;
  anchorY?: number;
  viseme: VisemeCode;
  energy: number;
}

export const Shot5AlphaShockOverlayRig: React.FC<Shot5AlphaShockProps> = ({
  localFrame: f,
  anchorX,
  anchorY,
  viseme,
  energy,
}) => {
  const scarfCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const spiritOpacity =
    interpolate(f, [3, 9], [0, 0.86], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) *
    interpolate(f, [52, 61], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  const defaultX = interpolate(f, [0, 14, 62], [1040, 740, 340], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const defaultY = interpolate(f, [0, 14, 62], [510, 390, 250], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const cx = (anchorX !== undefined ? anchorX - 115 : defaultX) + (f < 12 ? Math.sin(f * 2.4) * 7 : 0);
  const cy = (anchorY !== undefined ? anchorY - 95 : defaultY) + (f < 12 ? Math.cos(f * 2.1) * 5 : 0);

  const recoilTilt = interpolate(f, [3, 12, 48], [-18, -8, -3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const jawPulse = viseme !== "rest" ? 1 + clamp01(energy) * 0.055 : 1;

  useEffect(() => {
    const canvas = scarfCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (spiritOpacity <= 0.02) return;

    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      const sx = cx + 28;
      const sy = cy - 22 + i * 14;
      const whipX = sx + 88 + Math.sin(f * 0.55 + i) * 18;
      const whipY = sy + 18 + Math.cos(f * 0.48 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 46, sy - 10 + Math.sin(f * 0.6) * 12, whipX, whipY);
      ctx.strokeStyle = `rgba(253, 224, 71, ${(spiritOpacity * 0.65).toFixed(3)})`;
      ctx.lineWidth = 6 - i * 2;
      ctx.stroke();
    }
    ctx.restore();
  }, [f, cx, cy, spiritOpacity]);

  if (spiritOpacity <= 0.01) return null;

  const spriteScale = 0.64;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      <canvas ref={scarfCanvasRef} width={1920} height={1080} style={{position: "absolute", inset: 0}} />
      <div
        style={{
          position: "absolute",
          left: cx - 240 * spriteScale,
          top: cy - 260 * spriteScale,
          width: 480 * spriteScale,
          height: 520 * spriteScale,
          opacity: spiritOpacity,
          transformOrigin: "center center",
          transform: `rotate(${recoilTilt.toFixed(2)}deg) scale(${jawPulse.toFixed(3)})`,
        }}
      >
        <Img
          src={staticFile(`${SPRITE_BASE}/alpha-pose-4-shock.png`)}
          style={{width: "100%", height: "100%", objectFit: "contain"}}
        />
      </div>
    </div>
  );
};

// ============================================================================
// 5. SHOT 6 (Frames 404..504): DARKROOM ECU LINH (ZERO DOUBLE MOUTH!)
// ============================================================================
export interface Shot6LinhDarkroomECUProps {
  /** Local frame within Shot 6 (0..100 @ 24fps; globalFrame = 404 + localFrame) */
  localFrame: number;
  viseme?: VisemeCode;
  energy?: number;
}

export const Shot6LinhDarkroomECURig: React.FC<Shot6LinhDarkroomECUProps> = ({
  localFrame: f,
}) => {
  const hairCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const globalFrame = 404 + f;
  const syllableLip = getLinhSyllableLipState(globalFrame);

  // Crisp traditional 2D cel pose switching (ZERO translucent double-head crossfades!):
  // - local 0..3 (Frames 404..407): Bust 1 Focused observation (native closed lips)
  // - local 4..23 (Frames 408..427): ZnS green flash @ f=4! Startle recoil into Bust 2 ("Hình như")
  // - local 24..100 (Frames 428..504): Swap cleanly at speech valley (Frame 428, mid-blink!) into Bust 3 Eureka ("tụi mình vừa phát hiện một bí mật bên trong nguyên tử!")
  const bustPhase: "ecu-1" | "ecu-2" | "ecu-3" =
    f < 4 ? "ecu-1" : f < 24 ? "ecu-2" : "ecu-3";

  const recoilDx =
    f < 4
      ? 0
      : f < 24
        ? interpolate(f, [4, 13, 23], [0, -52, -40], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          })
        : interpolate(f, [24, 36], [-40, -18], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.quad),
          });

  const recoilDy =
    f < 4
      ? 0
      : f < 24
        ? interpolate(f, [4, 12, 23], [0, -12, -4], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})
        : Math.sin((f - 24) * 0.16) * 2.4;

  const headTilt =
    f < 4
      ? 2.4
      : f < 24
        ? interpolate(f, [4, 11, 23], [2.4, -3.2, -1.2], {extrapolateRight: "clamp"})
        : interpolate(f, [24, 34], [-1.2, 1.2], {extrapolateRight: "clamp"});

  const znsSpill =
    f < 4
      ? 0
      : interpolate(f, [4, 6, 18, 45], [0.95, 1.0, 0.42, 0.12], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Blink on Bust 2->3 switch (f=23) and natural pauses (f=52, f=88)
  const blinkWeight = computeBlinkWeight(f, [23, 52, 88]);
  const rigScale = 1.62;

  const activeSpec = bustPhase === "ecu-2" ? LINH_FACIAL_ANCHORS["ecu-2"] : LINH_FACIAL_ANCHORS["ecu-3"];

  useEffect(() => {
    const canvas = hairCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Secondary loose hair strand lagging backward recoil
    const whip = f >= 4 && f <= 24 ? Math.sin(((f - 4) / 20) * Math.PI) * 14 : Math.sin(f * 0.14) * 2.2;
    ctx.save();
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(318, 136);
    ctx.quadraticCurveTo(334 + whip * 0.6, 195, 326 + whip, 255);
    ctx.strokeStyle = "rgba(24, 18, 16, 0.85)";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Emerald ZnS rim-light catch on cheek & nose bridge
    if (znsSpill > 0.05) {
      const grad = ctx.createRadialGradient(290, 200, 8, 265, 205, 135);
      grad.addColorStop(0, `rgba(110, 231, 183, ${(znsSpill * 0.42).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(52, 211, 153, ${(znsSpill * 0.16).toFixed(3)})`);
      grad.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(265, 205, 135, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }, [f, znsSpill]);

  // Post-speech Eureka joyful smile expression (globalFrame >= 494 = localFrame >= 90)
  const ecuVisemeKey: LinhPhoneticViseme =
    f >= 90 ? "smile" : syllableLip.viseme;

  const mouthAnchor = activeSpec.mouthAnchor;
  const eyeAnchor = activeSpec.eyeAnchor;
  const visemeSprite = resolveVisemeSpritePath(mouthAnchor.prefix, ecuVisemeKey);
  const mouthW = mouthAnchor.width * (ecuVisemeKey === "o" ? 0.82 : ecuVisemeKey === "smile" ? 1.06 : 1.0);
  const mouthH = mouthAnchor.height * syllableLip.jawScaleY;

  return (
    <div style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
      {/* Unified 440x560 Darkroom Head/Bust Space */}
      <div
        style={{
          position: "absolute",
          left: 330 + recoilDx,
          top: 138 + recoilDy,
          width: 440 * rigScale,
          height: 560 * rigScale,
          transformOrigin: `${200 * rigScale}px ${440 * rigScale}px`,
          transform: `rotate(${headTilt.toFixed(2)}deg)`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 440,
            height: 560,
            transform: `scale(${rigScale})`,
            transformOrigin: "top left",
          }}
        >
          {bustPhase === "ecu-1" ? (
            <Img
              src={staticFile(`${SPRITE_BASE}/linh-ecu-1-focus.png`)}
              style={{position: "absolute", inset: 0, width: 440, height: 560}}
            />
          ) : (
            <>
              {/* 1. CLEAN MOUTHLESS DARKROOM BASE (zero original mouth underneath!) */}
              <Img
                src={staticFile(activeSpec.baseMouthlessSprite)}
                style={{position: "absolute", inset: 0, width: 440, height: 560}}
              />

              {/* 2. PER-POSE DARKROOM MOUTH ANCHOR */}
              <Img
                src={staticFile(visemeSprite)}
                style={{
                  position: "absolute",
                  left: mouthAnchor.cx - mouthW * 0.5,
                  top: mouthAnchor.cy - mouthH * 0.5,
                  width: mouthW,
                  height: mouthH,
                  transformOrigin: "center center",
                  transform: `rotate(${mouthAnchor.rotDeg}deg)`,
                }}
              />

              {/* 3. CALIBRATED EMERALD EYE CATCHLIGHTS */}
              {blinkWeight < 0.6 && (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: eyeAnchor.leftPupil[0] - 2,
                      top: eyeAnchor.leftPupil[1] - 3,
                      width: 5.2,
                      height: 5.2,
                      borderRadius: "50%",
                      backgroundColor:
                        znsSpill > 0.25 ? "rgba(167, 243, 208, 0.96)" : "rgba(255, 248, 235, 0.9)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: eyeAnchor.rightPupil[0] - 2,
                      top: eyeAnchor.rightPupil[1] - 3,
                      width: 4.8,
                      height: 4.8,
                      borderRadius: "50%",
                      backgroundColor:
                        znsSpill > 0.25 ? "rgba(167, 243, 208, 0.95)" : "rgba(255, 248, 235, 0.88)",
                    }}
                  />
                </>
              )}

              {/* 4. CALIBRATED INDIVIDUAL-EYE DARKROOM BLINK (leaves 3/4 nose bridge 100% untouched!) */}
              {blinkWeight > 0.01 && (
                <>
                  {/* Near (left) eyelid */}
                  <Img
                    src={staticFile(`${SPRITE_BASE}/linh-blink-closed.png`)}
                    style={{
                      position: "absolute",
                      left: eyeAnchor.leftPupil[0] - 32,
                      top: eyeAnchor.leftPupil[1] - 28,
                      width: 132,
                      height: 54,
                      clipPath: "inset(0% 52% 0% 0%)",
                      transform: `rotate(2deg) scaleY(${(0.8 + 0.2 * blinkWeight).toFixed(2)})`,
                      opacity: blinkWeight * 0.96,
                      filter: "brightness(0.85) contrast(1.06) saturate(1.08)",
                    }}
                  />
                  {/* Far (right) foreshortened 3/4 eyelid */}
                  <Img
                    src={staticFile(`${SPRITE_BASE}/linh-blink-closed.png`)}
                    style={{
                      position: "absolute",
                      left: eyeAnchor.rightPupil[0] - 96,
                      top: eyeAnchor.rightPupil[1] - 26,
                      width: 122,
                      height: 52,
                      clipPath: "inset(0% 0% 0% 56%)",
                      transform: `rotate(2deg) scaleY(${(0.8 + 0.2 * blinkWeight).toFixed(2)})`,
                      opacity: blinkWeight * 0.96,
                      filter: "brightness(0.85) contrast(1.06) saturate(1.08)",
                    }}
                  />
                </>
              )}
            </>
          )}

          {/* 5. SECONDARY HAIR RECOIL & ZNS SPILL */}
          <canvas
            ref={hairCanvasRef}
            width={440}
            height={560}
            style={{position: "absolute", inset: 0, width: 440, height: 560}}
          />
        </div>
      </div>

      {/* Foreground Brushed-Brass Microscope Eyepiece Prop */}
      <div
        style={{
          position: "absolute",
          left: 1185 + interpolate(f, [0, 100], [0, 18], {extrapolateRight: "clamp"}),
          top: 365,
          width: 490,
          height: 490,
        }}
      >
        {znsSpill > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: 92,
              top: 86,
              width: 235,
              height: 235,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(110, 231, 183, ${(znsSpill * 0.92).toFixed(3)}) 0%, rgba(16, 185, 129, ${(znsSpill * 0.48).toFixed(3)}) 48%, rgba(6, 78, 59, 0) 76%)`,
            }}
          />
        )}
        <Img
          src={staticFile(`${SPRITE_BASE}/prop-brass-eyepiece.png`)}
          style={{width: "100%", height: "100%", objectFit: "contain"}}
        />
      </div>
    </div>
  );
};
