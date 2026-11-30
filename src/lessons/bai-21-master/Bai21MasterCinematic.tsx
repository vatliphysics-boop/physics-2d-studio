import {Audio} from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  Track,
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
  SunbeamAtmosphereCanvas,
} from "../bai-21-phase-c/LabAndCosmosParallaxStages";
import {Shot1LinhWalkArrivalRig} from "../bai-21-phase-c/PhaseCCharacterRigs";
import {MasterAlphaRig, MasterLinhRig} from "./master-character-rigs";
import {
  MASTER26_META,
  MASTER26_SCENES,
  MASTER26_SUBTITLES,
  getAlphaLipSyncAtGlobalFrame,
  getLinhLipSyncAtGlobalFrame,
  type MasterSceneTiming,
} from "./master26-timeline-data";
import {
  Chapter1And2Visuals,
  Chapter6NucleonVisuals,
  Chapter7To9Visuals,
} from "./nuclear-structure-canvas";
import {
  ExperimentObservationCanvas,
  RutherfordApparatusDiagram,
  SubatomicDiscoveryCanvas,
} from "./rutherford-apparatus-canvas";

export const Bai21MasterSchema = z.object({
  showSubtitles: z.boolean(),
  startFrameOffset: z.number().int().min(0),
});

export type Bai21MasterProps = z.infer<typeof Bai21MasterSchema>;

// ============================================================================
// CUSTOM PAINTED PLATE PARALLAX STAGES (MANCHESTER 1909 & MACRO OBJECTS BENCH)
// ============================================================================
const CustomGouachePlateStage: React.FC<{
  readonly plateSrc: string;
  readonly panX: number;
  readonly panY: number;
  readonly zoom: number;
  readonly sunbeams?: boolean;
  readonly children?: React.ReactNode;
}> = ({plateSrc, panX, panY, zoom, sunbeams = false, children}) => {
  return (
    <AbsoluteFill style={{overflow: "hidden", backgroundColor: "#14100C"}}>
      <div
        style={{
          position: "absolute",
          inset: -60,
          transformOrigin: "50% 52%",
          transform: `translate(${(-panX * 0.65).toFixed(2)}px, ${(-panY * 0.65).toFixed(2)}px) scale(${(zoom * 1.04).toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile(plateSrc)}
          style={{width: "100%", height: "100%", objectFit: "cover"}}
        />
      </div>

      {sunbeams && <SunbeamAtmosphereCanvas variant="wide-establishing" intensity={0.9} dustDensity={0.85} />}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 55%",
          transform: `translate(${(-panX).toFixed(2)}px, ${(-panY).toFixed(2)}px) scale(${zoom.toFixed(4)})`,
        }}
      >
        {children}
      </div>

      {/* Subtle cold-press paper grain & warm cinema vignette */}
      <Img
        src={staticFile("art-direction/phase-c-sprites/paper-grain-1080p.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: 1920,
          height: 1080,
          opacity: 0.12,
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(18, 12, 8, 0.38) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// CLEAN THEATRICAL SUBTITLE OVERLAY (NO KARAOKE, NO MULTI-COLOR FLASHING)
// ============================================================================
const MasterTheatricalSubtitle: React.FC<{readonly globalFrame: number}> = ({globalFrame}) => {
  const cue = MASTER26_SUBTITLES.find(
    (s) => globalFrame >= s.startFrame && globalFrame <= s.endFrame
  );
  if (!cue) return null;

  const fadeIn = interpolate(globalFrame, [cue.startFrame, cue.startFrame + 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(globalFrame, [cue.endFrame - 3, cue.endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        bottom: 50,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1220,
          padding: "8px 22px",
          borderRadius: 10,
          backgroundColor: "rgba(8, 12, 20, 0.62)",
          textAlign: "center",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 28,
          fontWeight: 500,
          lineHeight: 1.36,
          color: cue.speaker === "Alpha" ? "#FFF6D6" : "#FAF6EC",
          textShadow: "0 2px 6px rgba(0, 0, 0, 0.95)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

// ============================================================================
// SUBTLE CHAPTER TITLE CARD (FADES IN & OUT AT CHAPTER OPENINGS, ZERO CLUTTER)
// ============================================================================
const ChapterOpeningHeader: React.FC<{
  readonly chapterNum: number;
  readonly chapterTitle: string;
  readonly localFrame: number;
}> = ({chapterNum, chapterTitle, localFrame}) => {
  if (localFrame > 76) return null;
  const op =
    interpolate(localFrame, [4, 16], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) *
    interpolate(localFrame, [58, 76], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <div
      style={{
        position: "absolute",
        top: 36,
        left: 52,
        opacity: op,
        pointerEvents: "none",
        fontFamily: STUDIO_FONTS.sans,
      }}
    >
      <div style={{fontSize: 15, fontWeight: 700, letterSpacing: "0.12em", color: "#FDE68A"}}>
        HÀNH TRÌNH KHÁM PHÁ VẬT LÍ • TẬP 01 • CHƯƠNG {chapterNum}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color: "#FFFBEB",
          textShadow: "0 2px 10px rgba(0,0,0,0.85)",
          marginTop: 2,
        }}
      >
        {chapterTitle}
      </div>
    </div>
  );
};

const CHAPTER_SHORT_NAMES: Record<number, string> = {
  1: "BÍ ẨN CỦA VẬT CHẤT",
  2: "GIẢ THUYẾT ĐẦU TIÊN",
  3: "CHUẨN BỊ THÍ NGHIỆM RUTHERFORD",
  4: "BẮT ĐẦU THÍ NGHIỆM",
  5: "CUỘC KHÁM PHÁ BÊN TRONG NGUYÊN TỬ",
  6: "KHÁM PHÁ BÊN TRONG HẠT NHÂN",
  7: "ĐỌC MẬT MÃ HẠT NHÂN",
  8: "BÍ MẬT CỦA CÁC ĐỒNG VỊ",
  9: "HÀNH TRÌNH TIẾP TỤC",
};

const FIRST_SCENE_OF_CHAPTER = new Set([1, 3, 5, 9, 13, 19, 23, 25, 26]);

// ============================================================================
// INDIVIDUAL SCENE DIRECTOR (SCENES 01 -> 26)
// ============================================================================
const MasterSceneRenderer: React.FC<{readonly sc: MasterSceneTiming}> = ({sc}) => {
  const f = useCurrentFrame(); // 0 .. sc.durationFrames - 1
  const dur = sc.durationFrames;
  const globalFrame = sc.startFrame + f;

  const linhLip = getLinhLipSyncAtGlobalFrame(globalFrame);
  const alphaLip = getAlphaLipSyncAtGlobalFrame(globalFrame);

  // Smooth camera drift base usable by scenes
  const u = f / Math.max(1, dur - 1);
  const camZoomGentle = interpolate(u, [0, 1], [1.01, 1.065], {
    easing: Easing.inOut(Easing.sin),
  });
  const camPanGentle = interpolate(u, [0, 1], [-16, 18], {
    easing: Easing.inOut(Easing.sin),
  });

  // Gentle 6-frame fade at very start of Scene 1 and very end of Scene 26
  const filmBookendBlack =
    sc.scene === 1 && f < 10
      ? 1 - f / 10
      : sc.scene === 26 && f > dur - 16
        ? (f - (dur - 16)) / 16
        : 0;

  let content: React.ReactNode = null;

  switch (sc.scene) {
    // --- CHƯƠNG 1 ---
    case 1: {
      const pushZoom = interpolate(u, [0, 0.55, 1], [1.01, 1.08, 1.22], {
        easing: Easing.inOut(Easing.quad),
      });
      content = (
        <CustomGouachePlateStage
          plateSrc="art-direction/master-plates/bg-sunlit-macro-bench.jpg"
          panX={interpolate(u, [0, 1], [-22, 24])}
          panY={interpolate(u, [0, 1], [-6, 28])}
          zoom={pushZoom}
          sunbeams={true}
        >
          <MasterLinhRig
            pose="microscope"
            localFrame={f}
            x={95}
            y={165}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            opacity={interpolate(u, [0.55, 0.78], [1, 0.15], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />
          <Chapter1And2Visuals mode="c01-macro-zoom" localFrame={f} durationFrames={dur} />
        </CustomGouachePlateStage>
      );
      break;
    }

    case 2: {
      const lookUpFrame = 56;
      const alphaAppearFrame = sc.lines[1] ? sc.lines[1].localStartFrame - 8 : 220;
      const alphaOp = interpolate(f, [alphaAppearFrame, alphaAppearFrame + 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      content = (
        <CustomGouachePlateStage
          plateSrc="art-direction/master-plates/bg-sunlit-macro-bench.jpg"
          panX={camPanGentle}
          panY={-8}
          zoom={camZoomGentle}
          sunbeams={true}
        >
          <MasterLinhRig
            pose={f < lookUpFrame ? "microscope" : "ots-question"}
            localFrame={f}
            x={145}
            y={162}
            scale={1.26}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          {alphaOp > 0.01 && (
            <MasterAlphaRig
              pose="timetravel"
              localFrame={f}
              centerX={1135}
              centerY={435}
              scale={0.86}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
              opacity={alphaOp}
            />
          )}
          <Chapter1And2Visuals mode="c02-history-pages" localFrame={f} durationFrames={dur} />
        </CustomGouachePlateStage>
      );
      break;
    }

    // --- CHƯƠNG 2 ---
    case 3: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.7}
          panY={0}
          zoom={camZoomGentle}
          driftSpeed={0.35}
          veilBackgroundNucleus={true}
        >
          <Chapter1And2Visuals mode="c03-thomson-cake" localFrame={f} durationFrames={dur} />
          <MasterLinhRig
            pose="explain"
            localFrame={f}
            x={72}
            y={182}
            scale={1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="ponder"
            localFrame={f}
            centerX={1565}
            centerY={475}
            scale={0.82}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 4: {
      const linhAppear = sc.lines[1] ? sc.lines[1].localStartFrame - 10 : 240;
      const linhOp = interpolate(f, [linhAppear, linhAppear + 16], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      content = (
        <CustomGouachePlateStage
          plateSrc="art-direction/master-plates/bg-1909-manchester-lab.jpg"
          panX={interpolate(u, [0, 1], [-18, 22])}
          panY={-4}
          zoom={interpolate(u, [0, 1], [1.01, 1.07])}
        >
          {linhOp > 0.01 && (
            <MasterLinhRig
              pose="notebook"
              localFrame={f}
              x={64}
              y={192}
              scale={1.18}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
              opacity={linhOp}
            />
          )}
        </CustomGouachePlateStage>
      );
      break;
    }

    // --- CHƯƠNG 3: CHUẨN BỊ THÍ NGHIỆM RUTHERFORD ---
    case 5: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="wide-establishing"
            panX={interpolate(f, [0, 64, dur], [38, -16, -28], {extrapolateRight: "clamp"})}
            panY={-4}
            zoom={interpolate(f, [0, 64, dur], [1.01, 1.05, 1.08], {extrapolateRight: "clamp"})}
            sunbeamIntensity={1.0}
          >
            {f < 52 ? (
              <Shot1LinhWalkArrivalRig localFrame={f} />
            ) : (
              <MasterLinhRig
                pose="explain"
                localFrame={f}
                x={145}
                y={196}
                scale={1.14}
                viseme={linhLip.viseme}
                energy={linhLip.energy}
              />
            )}
          </SunlitLabParallaxStage>
          <RutherfordApparatusDiagram mode="c05-overview" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 6: {
      // Alpha introduces himself then morphs smoothly into exact 4-nucleon (2p + 2n) cluster!
      const morphStart = sc.lines[0] ? sc.lines[0].localEndFrame - 12 : 150;
      const morphVal = interpolate(f, [morphStart, morphStart + 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      const linhStart = sc.lines[1] ? sc.lines[1].localStartFrame - 10 : 180;
      const linhOp = interpolate(f, [linhStart, linhStart + 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      content = (
        <CollimatorBridgeStage
          panX={camPanGentle}
          panY={0}
          zoom={camZoomGentle}
          rayIntensity={1.15}
          latticeShimmer={1.05}
        >
          <MasterAlphaRig
            pose="wave"
            localFrame={f}
            centerX={interpolate(morphVal, [0, 1], [760, 1085])}
            centerY={520}
            scale={0.92}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
            morphToNucleons={morphVal}
          />
          {linhOp > 0.01 && (
            <MasterLinhRig
              pose="notebook"
              localFrame={f}
              x={68}
              y={186}
              scale={1.18}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
              opacity={linhOp}
            />
          )}
        </CollimatorBridgeStage>
      );
      break;
    }

    case 7: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.6}
            panY={-4}
            zoom={camZoomGentle}
            foilGlintIntensity={1.2}
          >
            <MasterLinhRig
              pose="explain"
              localFrame={f}
              x={76}
              y={172}
              scale={1.26}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <RutherfordApparatusDiagram mode="c07-foil-vacuum" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 8: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.6}
            panY={-4}
            zoom={camZoomGentle}
            foilGlintIntensity={0.85}
          >
            <MasterLinhRig
              pose="microscope"
              localFrame={f}
              x={62}
              y={176}
              scale={1.24}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
            <MasterAlphaRig
              pose="invite"
              localFrame={f}
              centerX={655}
              centerY={475}
              scale={0.74}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
            />
          </SunlitLabParallaxStage>
          <RutherfordApparatusDiagram mode="c08-screen-microscope" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    // --- CHƯƠNG 4: BẮT ĐẦU THÍ NGHIỆM ---
    case 9: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose="notebook"
              localFrame={f}
              x={58}
              y={174}
              scale={1.25}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
            <MasterAlphaRig
              pose={f > dur - 95 ? "coil" : "wave"}
              localFrame={f}
              centerX={635}
              centerY={615}
              scale={0.72}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
            />
          </SunlitLabParallaxStage>
          <ExperimentObservationCanvas mode="c09-predict" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 10: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose="notebook"
              localFrame={f}
              x={54}
              y={176}
              scale={1.24}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <ExperimentObservationCanvas mode="c10-pos1" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 11: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose={f < 115 ? "ots-question" : "notebook"}
              localFrame={f}
              x={54}
              y={176}
              scale={1.24}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <ExperimentObservationCanvas mode="c11-angles" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 12: {
      // Darkroom chiaroscuro + silence + sudden emerald ZnS flash @ f=41!
      const flashFrame = 41;
      const flashGlow =
        f < flashFrame
          ? 0
          : interpolate(f, [flashFrame, flashFrame + 4, flashFrame + 28], [0.95, 1.0, 0.2], {
              extrapolateRight: "clamp",
            });
      const recoilX =
        f < flashFrame
          ? 0
          : interpolate(f, [flashFrame, flashFrame + 10, flashFrame + 32], [0, -38, -22], {
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
      content = (
        <DarkroomChiaroscuroStage
          flashIntensity={flashGlow}
          sparkOriginX={1565}
          sparkOriginY={345}
          panX={camPanGentle * 0.4}
          panY={0}
          zoom={camZoomGentle}
        >
          <MasterLinhRig
            pose={f < flashFrame ? "ecu-focus" : "ecu-startle"}
            localFrame={f}
            x={64 + recoilX}
            y={162}
            scale={1.42}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            znsEmeraldSpill={flashGlow}
          />
          <ExperimentObservationCanvas mode="c12-pos2-shock" localFrame={f} durationFrames={dur} />
        </DarkroomChiaroscuroStage>
      );
      break;
    }

    // --- CHƯƠNG 5: CUỘC KHÁM PHÁ BÊN TRONG NGUYÊN TỬ ---
    case 13: {
      const morphVal = interpolate(f, [18, 46], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      content = (
        <SubatomicCosmosParallaxStage
          panX={interpolate(u, [0, 1], [-85, 85])}
          panY={0}
          zoom={camZoomGentle}
          driftSpeed={1.1}
          veilBackgroundNucleus={true}
          showScaleNote={true}
          scaleNoteText="*Mô hình minh họa khái niệm, không theo tỉ lệ kích thước thực"
        >
          <SubatomicDiscoveryCanvas mode="c13-lattice-void" localFrame={f} durationFrames={dur} />
          <MasterLinhRig
            pose="ots-marble"
            localFrame={f}
            x={42}
            y={205}
            scale={1.12}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="wave"
            localFrame={f}
            centerX={interpolate(u, [0, 1], [560, 1180])}
            centerY={510}
            scale={0.78}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
            morphToNucleons={f > 195 ? 0.15 : morphVal}
          />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 14: {
      const shockStart = sc.lines[1] ? sc.lines[1].localStartFrame - 6 : 210;
      const shockOp = interpolate(f, [shockStart, shockStart + 10], [0, 0.9], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.8}
          panY={-6}
          zoom={camZoomGentle}
          driftSpeed={0.85}
          coulombTension={shockOp * 0.75}
          veilBackgroundNucleus={true}
          showScaleNote={true}
          scaleNoteText="*Tán xạ do lực đẩy tĩnh điện Coulomb từ xa, không va chạm cơ học như hai viên bi"
        >
          <SubatomicDiscoveryCanvas mode="c14-three-trajectories" localFrame={f} durationFrames={dur} />
          {shockOp > 0.02 && (
            <MasterAlphaRig
              pose="shock"
              localFrame={f}
              centerX={interpolate(f, [shockStart, dur], [960, 680], {extrapolateRight: "clamp"})}
              centerY={345}
              scale={0.76}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
              opacity={shockOp}
            />
          )}
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 15: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose={f < 210 ? "explain" : "ots-question"}
              localFrame={f}
              x={58}
              y={174}
              scale={1.25}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <SubatomicDiscoveryCanvas mode="c15-deduction" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 16: {
      // Strongest discovery moment of the entire film!
      const pushZoom = interpolate(u, [0, 0.7, 1], [1.0, 1.14, 1.18], {
        easing: Easing.out(Easing.cubic),
      });
      content = (
        <SubatomicCosmosParallaxStage
          panX={0}
          panY={-8}
          zoom={pushZoom}
          driftSpeed={0.5}
          veilBackgroundNucleus={true}
        >
          <SubatomicDiscoveryCanvas mode="c16-nucleus-reveal" localFrame={f} durationFrames={dur} />
          <MasterLinhRig
            pose="ecu-eureka"
            localFrame={f}
            x={68}
            y={168}
            scale={1.42}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 17: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.6}
          panY={0}
          zoom={camZoomGentle}
          driftSpeed={0.45}
          veilBackgroundNucleus={true}
        >
          <SubatomicDiscoveryCanvas mode="c17-rutherford-planetary" localFrame={f} durationFrames={dur} />
          <MasterLinhRig
            pose="explain"
            localFrame={f}
            x={56}
            y={184}
            scale={1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="invite"
            localFrame={f}
            centerX={1685}
            centerY={495}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 18: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={1.02}
          driftSpeed={0.35}
          veilBackgroundNucleus={true}
        >
          <SubatomicDiscoveryCanvas mode="c18-modern-cloud" localFrame={f} durationFrames={dur} />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    // --- CHƯƠNG 6: KHÁM PHÁ BÊN TRONG HẠT NHÂN ---
    case 19: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={camZoomGentle}
          driftSpeed={0.4}
          veilBackgroundNucleus={true}
        >
          <Chapter6NucleonVisuals mode="c19-nucleon-quark" localFrame={f} durationFrames={dur} />
          <MasterLinhRig
            pose="explain"
            localFrame={f}
            x={36}
            y={182}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="count22"
            localFrame={f}
            centerX={1735}
            centerY={355}
            scale={0.74}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 20: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose="explain"
              localFrame={f}
              x={64}
              y={176}
              scale={1.24}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <Chapter6NucleonVisuals mode="c20-charge-mass" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 21: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={camZoomGentle}
          driftSpeed={0.35}
          veilBackgroundNucleus={true}
        >
          <MasterLinhRig
            pose="notebook"
            localFrame={f}
            x={48}
            y={184}
            scale={1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Chapter6NucleonVisuals mode="c21-amu-carbon12" localFrame={f} durationFrames={dur} />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    case 22: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.35}
          panY={0}
          zoom={1.015}
          driftSpeed={0.35}
          veilBackgroundNucleus={true}
        >
          <MasterLinhRig
            pose="explain"
            localFrame={f}
            x={24}
            y={192}
            scale={1.12}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Chapter6NucleonVisuals mode="c22-size-table21" localFrame={f} durationFrames={dur} />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    // --- CHƯƠNG 7: ĐỌC MẬT MÃ HẠT NHÂN ---
    case 23: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="ots-workbench"
            panX={camPanGentle * 0.5}
            panY={0}
            zoom={camZoomGentle}
          >
            <MasterLinhRig
              pose="notebook"
              localFrame={f}
              x={58}
              y={176}
              scale={1.24}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          </SunlitLabParallaxStage>
          <Chapter7To9Visuals mode="c23-notation" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }

    case 24: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.45}
          panY={0}
          zoom={1.02}
          driftSpeed={0.4}
          veilBackgroundNucleus={true}
        >
          <MasterLinhRig
            pose="ots-question"
            localFrame={f}
            x={28}
            y={192}
            scale={1.14}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="count22"
            localFrame={f}
            centerX={455}
            centerY={615}
            scale={0.72}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Chapter7To9Visuals mode="c24-counting" localFrame={f} durationFrames={dur} />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    // --- CHƯƠNG 8: BÍ MẬT CỦA CÁC ĐỒNG VỊ ---
    case 25: {
      content = (
        <SubatomicCosmosParallaxStage
          panX={camPanGentle * 0.45}
          panY={0}
          zoom={1.02}
          driftSpeed={0.38}
          veilBackgroundNucleus={true}
        >
          <MasterLinhRig
            pose="explain"
            localFrame={f}
            x={34}
            y={186}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <MasterAlphaRig
            pose="ponder"
            localFrame={f}
            centerX={485}
            centerY={645}
            scale={0.7}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Chapter7To9Visuals mode="c25-isotopes" localFrame={f} durationFrames={dur} />
        </SubatomicCosmosParallaxStage>
      );
      break;
    }

    // --- CHƯƠNG 9: HÀNH TRÌNH TIẾP TỤC ---
    case 26:
    default: {
      content = (
        <AbsoluteFill>
          <SunlitLabParallaxStage
            variant="wide-establishing"
            panX={camPanGentle * 0.4}
            panY={-4}
            zoom={camZoomGentle}
            sunbeamIntensity={1.1}
          >
            <MasterLinhRig
              pose="viewer"
              localFrame={f}
              x={42}
              y={178}
              scale={1.22}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
            <MasterAlphaRig
              pose="invite"
              localFrame={f}
              centerX={515}
              centerY={585}
              scale={0.74}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
            />
          </SunlitLabParallaxStage>
          <Chapter7To9Visuals mode="c26-finale" localFrame={f} durationFrames={dur} />
        </AbsoluteFill>
      );
      break;
    }
  }

  return (
    <AbsoluteFill>
      {content}
      {FIRST_SCENE_OF_CHAPTER.has(sc.scene) && (
        <ChapterOpeningHeader
          chapterNum={sc.chapter}
          chapterTitle={CHAPTER_SHORT_NAMES[sc.chapter] ?? sc.title}
          localFrame={f}
        />
      )}
      {filmBookendBlack > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#060911",
            opacity: filmBookendBlack,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER 26-SCENE COMPOSITION (SUPPORTS FULL FILM & STANDALONE CHAPTER SLICES)
// ============================================================================
export const Bai21MasterCinematic: React.FC<Bai21MasterProps> = ({
  showSubtitles,
  startFrameOffset,
}) => {
  const localCompFrame = useCurrentFrame();
  const globalFrame = startFrameOffset + localCompFrame;

  return (
    <AbsoluteFill style={{backgroundColor: "#070B14"}}>
      {/* 1. FOUR INDEPENDENT 48kHz CINEMATIC AUDIO TRACKS */}
      <Track name="1. Dialogue & Narration Stem (Saigon 48kHz)">
        <Audio
          src={staticFile(MASTER26_META.stems.dialogue)}
          trimBefore={startFrameOffset}
          volume={1}
        />
      </Track>

      <Track name="2. Original 9-Theme Score Stem (Auto-Ducked)">
        <Audio
          src={staticFile(MASTER26_META.stems.music)}
          trimBefore={startFrameOffset}
          volume={1}
        />
      </Track>

      <Track name="3. Narrative Sound Effects Stem">
        <Audio
          src={staticFile(MASTER26_META.stems.sfx)}
          trimBefore={startFrameOffset}
          volume={1}
        />
      </Track>

      <Track name="4. Lab & Subatomic Ambience Stem">
        <Audio
          src={staticFile(MASTER26_META.stems.ambience)}
          trimBefore={startFrameOffset}
          volume={1}
        />
      </Track>

      {/* 2. ALL 26 SEAMLESS SCENES */}
      {MASTER26_SCENES.map((sc) => {
        const relFrom = sc.startFrame - startFrameOffset;
        if (relFrom + sc.durationFrames <= 0) return null;
        return (
          <Sequence
            key={sc.code}
            name={`${sc.code}-${sc.title}`}
            from={relFrom}
            durationInFrames={sc.durationFrames}
          >
            <MasterSceneRenderer sc={sc} />
          </Sequence>
        );
      })}

      {/* 3. CLEAN THEATRICAL SUBTITLES */}
      {showSubtitles && <MasterTheatricalSubtitle globalFrame={globalFrame} />}
    </AbsoluteFill>
  );
};
