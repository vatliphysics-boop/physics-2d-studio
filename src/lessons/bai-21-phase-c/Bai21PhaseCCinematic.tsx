import {Audio} from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {z} from "zod";
import {STUDIO_FONTS} from "../../studio";
import {
  CollimatorBridgeStage,
  DarkroomChiaroscuroStage,
  SubatomicCosmosParallaxStage,
  SunlitLabParallaxStage,
} from "./LabAndCosmosParallaxStages";
import {
  Shot1LinhWalkArrivalRig,
  Shot2LinhOTSActingRig,
  Shot3AlphaLaunchRig,
  Shot5AlphaShockOverlayRig,
  Shot6LinhDarkroomECURig,
} from "./PhaseCCharacterRigs";
import {
  SubatomicPhysicsCanvas24,
  ZnSScintillationCanvas,
  getHeroAlphaScreenPosShot5,
} from "./SubatomicPhysicsCanvas24";
import {
  ALPHA_LIPSYNC_24FPS,
  LINH_LIPSYNC_24FPS,
  PHASE_C_SUBTITLES,
  PHASE_C_TIMING,
} from "./phase-c-audio-data";

export const Bai21PhaseCSchema = z.object({
  audioMode: z.enum(["full", "dialogue-only", "muted"]),
  showSubtitles: z.boolean(),
});

export type Bai21PhaseCProps = z.infer<typeof Bai21PhaseCSchema>;

// ============================================================================
// CLEAN THEATRICAL CINEMA SUBTITLE (NO KARAOKE, NO PILL BOXES, NO DASHBOARD)
// ============================================================================
const TheatricalCinemaSubtitle: React.FC<{readonly frame: number}> = ({frame}) => {
  const active = PHASE_C_SUBTITLES.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );
  if (!active) return null;

  const fadeIn = interpolate(
    frame,
    [active.startFrame, active.startFrame + 3],
    [0, 1],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"}
  );
  const fadeOut = interpolate(
    frame,
    [active.endFrame - 3, active.endFrame],
    [1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"}
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 160,
        right: 160,
        bottom: 54,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          textAlign: "center",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 31,
          fontWeight: 500,
          lineHeight: 1.38,
          letterSpacing: "0.01em",
          color: active.speaker === "Alpha" ? "#FFF6D6" : "#FAF6EC",
          textShadow:
            "0 2px 4px rgba(0, 0, 0, 0.92), 0 0 18px rgba(8, 10, 16, 0.82)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

// ============================================================================
// SHOT WRAPPERS (24 FPS PURPOSEFUL CAMERA + MULTI-LAYER PARALLAX + RIGS)
// ============================================================================

const Shot1EstablishingWalk: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..52
  const panX = interpolate(localFrame, [0, 52], [44, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const panY = interpolate(localFrame, [0, 52], [6, -4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(localFrame, [0, 52], [1.015, 1.065], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const fadeIn = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <SunlitLabParallaxStage
        variant="wide-establishing"
        panX={panX}
        panY={panY}
        zoom={zoom}
        sunbeamIntensity={1.05}
        dustDensity={1.0}
      >
        <Shot1LinhWalkArrivalRig localFrame={localFrame} />
      </SunlitLabParallaxStage>
      {fadeIn < 1 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#120D08",
            opacity: 1 - fadeIn,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const Shot2OTSMarbleQuestion: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..168 (global 52..220)
  const globalFrame = 52 + localFrame;
  const lip = LINH_LIPSYNC_24FPS[globalFrame] ?? {open: 0, viseme: "rest" as const};

  const panX = interpolate(localFrame, [0, 168], [-14, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const panY = interpolate(localFrame, [0, 168], [8, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(localFrame, [0, 168], [1.005, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <SunlitLabParallaxStage
      variant="ots-workbench"
      panX={panX}
      panY={panY}
      zoom={zoom}
      sunbeamIntensity={0.95}
      foilGlintIntensity={1.1}
    >
      <Shot2LinhOTSActingRig
        localFrame={localFrame}
        viseme={lip.viseme}
        energy={lip.open}
      />
    </SunlitLabParallaxStage>
  );
};

const Shot3CollimatorAlphaLaunch: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..68 (global 220..288)
  const globalFrame = 220 + localFrame;
  const lip = ALPHA_LIPSYNC_24FPS[globalFrame] ?? {open: 0, viseme: "rest" as const};

  // Optical macro-to-micro push-in at start (0..12), steady framing during wave, rapid track right on launch (54..68)
  const panX =
    localFrame < 54
      ? interpolate(localFrame, [0, 54], [-28, 8], {
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(localFrame, [54, 68], [8, 92], {
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        });
  const zoom =
    localFrame < 14
      ? interpolate(localFrame, [0, 14], [1.14, 1.02], {
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(localFrame, [14, 54, 68], [1.02, 1.05, 1.12], {
          extrapolateRight: "clamp",
        });

  return (
    <CollimatorBridgeStage
      panX={panX}
      panY={0}
      zoom={zoom}
      rayIntensity={localFrame >= 54 ? 1.35 : 1.0}
      latticeShimmer={localFrame >= 50 ? 1.25 : 0.95}
    >
      <Shot3AlphaLaunchRig
        localFrame={localFrame}
        viseme={lip.viseme}
        energy={lip.open}
      />
    </CollimatorBridgeStage>
  );
};

const Shot4SubatomicTracking: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..54 (global 288..342)
  // Lateral tracking camera racing right alongside the 4-nucleon Alpha particle;
  // tightens during the 0.46s pre-deflection silence (localFrame 43..54 = global 331..342)
  const silenceT = interpolate(localFrame, [42, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(localFrame, [0, 54], [-135, 145], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(localFrame, [0, 42, 54], [1.01, 1.04, 1.095], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SubatomicCosmosParallaxStage
      panX={panX}
      panY={-4}
      zoom={zoom}
      driftSpeed={1.25 - silenceT * 0.55}
      coulombTension={silenceT * 0.65}
      veilBackgroundNucleus={true}
      showScaleNote={true}
      scaleNoteText="*Mô hình minh họa khái niệm, không theo tỉ lệ kích thước thực"
    >
      <SubatomicPhysicsCanvas24 mode="shot4-tracking" localFrame={localFrame} />
    </SubatomicCosmosParallaxStage>
  );
};

const Shot5CoulombDeflection: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..62 (global 342..404)
  const globalFrame = 342 + localFrame;
  const lip = ALPHA_LIPSYNC_24FPS[globalFrame] ?? {open: 0, viseme: "rest" as const};
  const heroPos = getHeroAlphaScreenPosShot5(localFrame);

  const tension = interpolate(localFrame, [0, 5, 22, 62], [0.75, 1.0, 0.45, 0.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(localFrame, [0, 8, 62], [42, 54, -46], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const zoom = interpolate(localFrame, [0, 6, 32, 62], [1.09, 1.12, 1.04, 1.01], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SubatomicCosmosParallaxStage
      panX={panX}
      panY={-8}
      zoom={zoom}
      driftSpeed={0.85}
      coulombTension={tension}
      veilBackgroundNucleus={true}
      showScaleNote={true}
      scaleNoteText="*Tán xạ góc lớn (>135°) do lực đẩy tĩnh điện Coulomb từ xa, không va chạm trực tiếp"
    >
      <SubatomicPhysicsCanvas24 mode="shot5-deflection" localFrame={localFrame} />
      <Shot5AlphaShockOverlayRig
        localFrame={localFrame}
        anchorX={heroPos.x}
        anchorY={heroPos.y}
        viseme={lip.viseme}
        energy={lip.open}
      />
    </SubatomicCosmosParallaxStage>
  );
};

const Shot6DarkroomEureka: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..100 (global 404..504), ZnS flash @ localFrame=4 (Frame 408)
  const globalFrame = 404 + localFrame;
  const lip = LINH_LIPSYNC_24FPS[globalFrame] ?? {open: 0, viseme: "rest" as const};

  const flashIntensity =
    localFrame < 4
      ? 0
      : interpolate(localFrame, [4, 6, 18, 52], [0.92, 1.0, 0.42, 0.14], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const panX = interpolate(localFrame, [0, 4, 16, 100], [18, 20, -10, -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(localFrame, [0, 4, 20, 100], [1.065, 1.07, 1.02, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const endFadeOut = interpolate(localFrame, [91, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <DarkroomChiaroscuroStage
        flashIntensity={flashIntensity}
        sparkOriginX={1392}
        sparkOriginY={572}
        panX={panX}
        panY={0}
        zoom={zoom}
      >
        <ZnSScintillationCanvas localFrame={localFrame} />
        <Shot6LinhDarkroomECURig
          localFrame={localFrame}
          viseme={lip.viseme}
          energy={lip.open}
        />
      </DarkroomChiaroscuroStage>
      {endFadeOut > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#06080E",
            opacity: endFadeOut,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER 24 FPS COMPOSITION (504 FRAMES = 21.00s)
// ============================================================================
export const Bai21PhaseCCinematic: React.FC<Bai21PhaseCProps> = ({
  audioMode,
  showSubtitles,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: "#090C12"}}>
      {/* 1. AUDIO TRACKS BY EVALUATION MODE */}
      {audioMode === "full" && (
        <Audio src={staticFile(PHASE_C_TIMING.audioPaths.fullMasterMix)} />
      )}
      {audioMode === "dialogue-only" && (
        <Audio src={staticFile(PHASE_C_TIMING.audioPaths.noMusicDialogueEval)} />
      )}

      {/* 2. 6 CINEMATIC SHOTS (24 FPS LOCKED) */}
      <Sequence
        name="SB-01-Sunlit-Lab-Walk"
        from={PHASE_C_TIMING.shot1StartFrame}
        durationInFrames={PHASE_C_TIMING.shot1EndFrame - PHASE_C_TIMING.shot1StartFrame}
      >
        <Shot1EstablishingWalk />
      </Sequence>

      <Sequence
        name="SB-02-OTS-Marble-Hypothesis"
        from={PHASE_C_TIMING.shot2StartFrame}
        durationInFrames={PHASE_C_TIMING.shot2EndFrame - PHASE_C_TIMING.shot2StartFrame}
      >
        <Shot2OTSMarbleQuestion />
      </Sequence>

      <Sequence
        name="SB-03-Collimator-Alpha-Launch"
        from={PHASE_C_TIMING.shot3StartFrame}
        durationInFrames={PHASE_C_TIMING.shot3EndFrame - PHASE_C_TIMING.shot3StartFrame}
      >
        <Shot3CollimatorAlphaLaunch />
      </Sequence>

      <Sequence
        name="SB-04-Subatomic-Tracking-Silence"
        from={PHASE_C_TIMING.shot4StartFrame}
        durationInFrames={PHASE_C_TIMING.shot4EndFrame - PHASE_C_TIMING.shot4StartFrame}
      >
        <Shot4SubatomicTracking />
      </Sequence>

      <Sequence
        name="SB-05-Coulomb-Deflection-148deg"
        from={PHASE_C_TIMING.shot5StartFrame}
        durationInFrames={PHASE_C_TIMING.shot5EndFrame - PHASE_C_TIMING.shot5StartFrame}
      >
        <Shot5CoulombDeflection />
      </Sequence>

      <Sequence
        name="SB-06-Darkroom-ZnS-Eureka"
        from={PHASE_C_TIMING.shot6StartFrame}
        durationInFrames={PHASE_C_TIMING.shot6EndFrame - PHASE_C_TIMING.shot6StartFrame}
      >
        <Shot6DarkroomEureka />
      </Sequence>

      {/* 3. CLEAN THEATRICAL SUBTITLES (DISABLEABLE) */}
      {showSubtitles && <TheatricalCinemaSubtitle frame={frame} />}
    </AbsoluteFill>
  );
};
