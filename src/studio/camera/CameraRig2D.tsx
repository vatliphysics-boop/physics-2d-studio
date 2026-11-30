import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraShotKeyframe = {
  readonly frame: number;
  /** Điểm nhìn X tính từ tâm khung hình 1920x1080 (px, dương = máy quay dịch sang phải) */
  readonly panX: number;
  /** Điểm nhìn Y tính từ tâm khung hình 1920x1080 (px, dương = máy quay dịch xuống dưới) */
  readonly panY: number;
  /** Độ phóng đại ống kính (1.0 = toàn cảnh, 1.3 = trung cận cảnh) */
  readonly zoom: number;
  /** Góc nghiêng máy nhẹ (độ) */
  readonly rollDeg?: number;
};

type CameraState = {
  readonly panX: number;
  readonly panY: number;
  readonly zoom: number;
  readonly rollDeg: number;
};

const CameraContext = createContext<CameraState>({
  panX: 0,
  panY: 0,
  zoom: 1,
  rollDeg: 0,
});

function sampleCameraKeyframes(
  frame: number,
  keyframes: readonly CameraShotKeyframe[],
  handheldAmount: number,
): CameraState {
  if (keyframes.length === 0) {
    return { panX: 0, panY: 0, zoom: 1, rollDeg: 0 };
  }
  if (keyframes.length === 1 || frame <= keyframes[0].frame) {
    const first = keyframes[0];
    return {
      panX: first.panX,
      panY: first.panY,
      zoom: first.zoom,
      rollDeg: first.rollDeg ?? 0,
    };
  }
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) {
    const swayX = handheldAmount * Math.sin(frame * 0.055) * 3.5;
    const swayY = handheldAmount * Math.cos(frame * 0.042) * 2.4;
    return {
      panX: last.panX + swayX,
      panY: last.panY + swayY,
      zoom: last.zoom,
      rollDeg: (last.rollDeg ?? 0) + handheldAmount * Math.sin(frame * 0.031) * 0.18,
    };
  }

  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (frame >= keyframes[i].frame && frame <= keyframes[i + 1].frame) {
      idx = i;
      break;
    }
  }

  const a = keyframes[idx];
  const b = keyframes[idx + 1];
  const ease = Easing.bezier(0.32, 0.0, 0.24, 1.0);

  const panX =
    interpolate(frame, [a.frame, b.frame], [a.panX, b.panX], {
      easing: ease,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    handheldAmount * Math.sin(frame * 0.055) * 3.5;

  const panY =
    interpolate(frame, [a.frame, b.frame], [a.panY, b.panY], {
      easing: ease,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    handheldAmount * Math.cos(frame * 0.042) * 2.4;

  const zoom = interpolate(frame, [a.frame, b.frame], [a.zoom, b.zoom], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rollDeg =
    interpolate(frame, [a.frame, b.frame], [a.rollDeg ?? 0, b.rollDeg ?? 0], {
      easing: ease,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    handheldAmount * Math.sin(frame * 0.031) * 0.18;

  return { panX, panY, zoom, rollDeg };
}

export const ParallaxPlane: React.FC<{
  readonly depth: number;
  readonly blurPx?: number;
  readonly children: React.ReactNode;
}> = ({ depth, blurPx = 0, children }) => {
  const cam = useContext(CameraContext);
  const { width, height } = useVideoConfig();

  // Parallax: lớp xa (depth < 1) trôi chậm hơn, lớp tiền cảnh (depth > 1) trôi nhanh hơn
  const tx = -cam.panX * depth;
  const ty = -cam.panY * depth;
  const layerScale = 1 + (cam.zoom - 1) * (0.35 + 0.65 * depth);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        transformOrigin: "50% 54%",
        translate: `${tx.toFixed(2)}px ${ty.toFixed(2)}px`,
        scale: `${layerScale.toFixed(4)}`,
        rotate: `${(cam.rollDeg * depth).toFixed(3)}deg`,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
};

export const CameraRig2D: React.FC<{
  readonly keyframes: readonly CameraShotKeyframe[];
  readonly handheldAmount?: number;
  readonly vignetteOpacity?: number;
  readonly children: React.ReactNode;
}> = ({ keyframes, handheldAmount = 0.45, vignetteOpacity = 0.24, children }) => {
  const frame = useCurrentFrame();
  const state = sampleCameraKeyframes(frame, keyframes, handheldAmount);

  return (
    <CameraContext.Provider value={state}>
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#141A29" }}>
        {children}
        {vignetteOpacity > 0 ? (
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(10,16,30,${vignetteOpacity}) 100%)`,
            }}
          />
        ) : null}
      </AbsoluteFill>
    </CameraContext.Provider>
  );
};
