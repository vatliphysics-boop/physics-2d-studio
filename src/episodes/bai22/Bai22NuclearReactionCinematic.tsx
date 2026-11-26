import {Audio} from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  Track,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {z} from "zod";
import {STUDIO_FONTS} from "../../studio";
import {
  BAI22_META,
  BAI22_SCENES,
  BAI22_SUBTITLES,
  getAlphaLipSyncAtGlobalFrame,
  getLinhLipSyncAtGlobalFrame,
  type Bai22SceneTiming,
} from "./bai22-timeline-data";
import {Ch01Ch02RutherfordBlackettCanvas} from "./canvases/ch01-ch02-rutherford-blackett-canvas";
import {Ch03ToCh05PhysicsCanvas} from "./canvases/ch03-ch05-conservation-binding-mass-canvas";
import {Ch06ToCh08FissionFusionCanvas} from "./canvases/ch06-ch08-fission-fusion-finale-canvas";
import {Bai22AlphaRig, Bai22LinhRig, LinhWalkArrivalRig} from "./rigs/bai22-character-rigs";
import {
  Bai22DarkroomStage,
  Bai22GouachePlateStage,
  Bai22SubatomicStage,
} from "./stages/bai22-parallax-stages";

export const Bai22MasterSchema = z.object({
  showSubtitles: z.boolean(),
  startFrameOffset: z.number().int().min(0),
});

export type Bai22MasterProps = z.infer<typeof Bai22MasterSchema>;

// ============================================================================
// CLEAN THEATRICAL SUBTITLE OVERLAY (MATCHES MASTER BÀI 21 — NO KARAOKE)
// ============================================================================
const Bai22TheatricalSubtitle: React.FC<{readonly globalFrame: number}> = ({globalFrame}) => {
  const cue = BAI22_SUBTITLES.find(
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
        bottom: 46,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1260,
          padding: "8px 24px",
          borderRadius: 10,
          backgroundColor: "rgba(8, 12, 20, 0.66)",
          textAlign: "center",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 27.5,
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
// SUBTLE CHAPTER HEADER CARD AT CHAPTER OPENINGS
// ============================================================================
const CHAPTER_SHORT_NAMES: Record<number, string> = {
  1: "NGUYÊN TỐ CÓ THỂ BIẾN ĐỔI KHÔNG?",
  2: "THÍ NGHIỆM PHÁT HIỆN PHẢN ỨNG HẠT NHÂN",
  3: "CÁC LOẠI PHẢN ỨNG VÀ ĐỊNH LUẬT BẢO TOÀN",
  4: "BÍ MẬT LIÊN KẾT HẠT NHÂN",
  5: "KHỐI LƯỢNG ĐÃ ĐI ĐÂU?",
  6: "PHẢN ỨNG PHÂN HẠCH",
  7: "PHẢN ỨNG TỔNG HỢP HẠT NHÂN",
  8: "THỬ THÁCH CUỐI PHIM",
};

const FIRST_SCENE_OF_CHAPTER = new Set([1, 4, 11, 15, 20, 24, 27, 30]);

const ChapterOpeningHeader: React.FC<{
  readonly chapterNum: number;
  readonly localFrame: number;
}> = ({chapterNum, localFrame}) => {
  if (localFrame > 76) return null;
  const op =
    interpolate(localFrame, [4, 16], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) *
    interpolate(localFrame, [58, 76], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 52,
        opacity: op,
        pointerEvents: "none",
        fontFamily: STUDIO_FONTS.sans,
      }}
    >
      <div style={{fontSize: 15, fontWeight: 700, letterSpacing: "0.12em", color: "#FDE68A"}}>
        HÀNH TRÌNH KHÁM PHÁ VẬT LÍ • TẬP 02 • CHƯƠNG {chapterNum}
      </div>
      <div
        style={{
          fontSize: 25,
          fontWeight: 700,
          color: "#FFFBEB",
          textShadow: "0 2px 10px rgba(0,0,0,0.85)",
          marginTop: 2,
        }}
      >
        {CHAPTER_SHORT_NAMES[chapterNum] ?? ""}
      </div>
    </div>
  );
};

// ============================================================================
// 30-SCENE DIRECTOR ENGINE (SCENES 01 -> 30)
// ============================================================================
const Bai22SceneDirector: React.FC<{readonly sc: Bai22SceneTiming}> = ({sc}) => {
  const f = useCurrentFrame();
  const dur = sc.durationFrames;
  const globalFrame = sc.startFrame + f;

  const linhLip = getLinhLipSyncAtGlobalFrame(globalFrame);
  const alphaLip = getAlphaLipSyncAtGlobalFrame(globalFrame);

  const u = f / Math.max(1, dur - 1);
  const camZoomGentle = interpolate(u, [0, 1], [1.015, 1.068], {
    easing: Easing.inOut(Easing.sin),
  });
  const camPanGentle = interpolate(u, [0, 1], [-16, 18], {
    easing: Easing.inOut(Easing.sin),
  });

  const filmBookendBlack =
    sc.scene === 1 && f < 10
      ? 1 - f / 10
      : sc.scene === 30 && f > dur - 16
        ? (f - (dur - 16)) / 16
        : 0;

  let content: React.ReactNode = null;

  switch (sc.scene) {
    // ================= CHƯƠNG 1: NGUYÊN TỐ CÓ THỂ BIẾN ĐỔI KHÔNG? =================
    case 1: {
      const alphaAppear = sc.lines[1] ? sc.lines[1].localStartFrame - 12 : 210;
      const alphaOp = interpolate(f, [alphaAppear, alphaAppear + 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-bai22-vn-lab-bench.jpg"
          panX={interpolate(u, [0, 1], [24, -14])}
          panY={-4}
          zoom={camZoomGentle}
          sunbeams={true}
        >
          {f < 44 ? (
            <LinhWalkArrivalRig localFrame={f} />
          ) : (
            <Bai22LinhRig
              pose={f < 120 ? "notebook" : "ots-question"}
              localFrame={f}
              x={95}
              y={178}
              scale={1.22}
              viseme={linhLip.viseme}
              energy={linhLip.energy}
            />
          )}
          {alphaOp > 0.01 && (
            <Bai22AlphaRig
              pose="wave"
              localFrame={f}
              centerX={965}
              centerY={465}
              scale={0.84}
              viseme={alphaLip.viseme}
              energy={alphaLip.energy}
              opacity={alphaOp}
            />
          )}
          <Ch01Ch02RutherfordBlackettCanvas mode="c01-notebook-recap" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 2: {
      const pushZoom = interpolate(u, [0, 0.55, 1], [1.01, 1.08, 1.13], {
        easing: Easing.inOut(Easing.cubic),
      });
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-bai22-vn-lab-bench.jpg"
          panX={interpolate(u, [0, 1], [-12, 22])}
          panY={-6}
          zoom={pushZoom}
          sunbeams={true}
          dimOverlay={0.22}
        >
          <Bai22LinhRig
            pose={f < 90 ? "ots-ponder" : "ots-question"}
            localFrame={f}
            x={42}
            y={184}
            scale={1.22}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="invite"
            localFrame={f}
            centerX={635}
            centerY={560}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c02-nz-stamp-1971" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 3: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-1919-rutherford-nitrogen-lab.jpg"
          panX={interpolate(u, [0, 1], [-22, 24])}
          panY={-4}
          zoom={interpolate(u, [0, 1], [1.02, 1.08])}
          tone="warm"
        >
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={56}
            y={192}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="timetravel"
            localFrame={f}
            centerX={605}
            centerY={545}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c03-time-travel-1919" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    // ================= CHƯƠNG 2: THÍ NGHIỆM PHÁT HIỆN PHẢN ỨNG HẠT NHÂN =================
    case 4: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-1919-rutherford-nitrogen-lab.jpg"
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={camZoomGentle}
          dimOverlay={0.34}
        >
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={46}
            y={186}
            scale={1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c04-rutherford-h22-1" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 5: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-1919-rutherford-nitrogen-lab.jpg"
          panX={camPanGentle * 0.45}
          panY={-4}
          zoom={camZoomGentle}
          dimOverlay={0.42}
        >
          <Bai22LinhRig
            pose={f < Math.floor(dur * 0.55) ? "microscope" : "notebook"}
            localFrame={f}
            x={48}
            y={184}
            scale={1.22}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            lightSpillColor="emerald"
            lightSpillIntensity={0.45}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c05-rutherford-observation" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 6: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-1919-rutherford-nitrogen-lab.jpg"
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={camZoomGentle}
          dimOverlay={0.38}
        >
          <Bai22LinhRig
            pose="ots-question"
            localFrame={f}
            x={46}
            y={182}
            scale={1.24}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="invite"
            localFrame={f}
            centerX={565}
            centerY={580}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c06-mystery-product" localFrame={f} durationFrames={dur} />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 7: {
      content = (
        <Bai22DarkroomStage
          panX={camPanGentle * 0.5}
          panY={0}
          zoom={camZoomGentle}
          sideBeamIntensity={0.95}
        >
          <Bai22LinhRig
            pose={f < Math.floor(dur * 0.5) ? "ecu-focus" : "ots-question"}
            localFrame={f}
            x={38}
            y={f < Math.floor(dur * 0.5) ? 235 : 186}
            scale={f < Math.floor(dur * 0.5) ? 1.28 : 1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            lightSpillColor="mist-blue"
            lightSpillIntensity={0.5}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c07-blackett-cutaway" localFrame={f} durationFrames={dur} />
        </Bai22DarkroomStage>
      );
      break;
    }

    case 8: {
      content = (
        <Bai22SubatomicStage
          panX={camPanGentle * 0.65}
          panY={0}
          zoom={camZoomGentle}
          scaleNoteText="*Mô hình minh họa khái niệm ion hóa & ngưng tụ vết sương, không theo tỉ lệ kích thước thực"
        >
          <Ch01Ch02RutherfordBlackettCanvas mode="c08-vapor-condensation" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={36}
            y={192}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="wave"
            localFrame={f}
            centerX={465}
            centerY={585}
            scale={0.74}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 9: {
      // Dramatic chiaroscuro close-up + silence before Y-fork discovery!
      const forkShockFrame = 54;
      content = (
        <Bai22DarkroomStage
          panX={0}
          panY={-4}
          zoom={interpolate(u, [0, 0.75, 1], [1.01, 1.09, 1.12])}
          sideBeamIntensity={0.65}
        >
          <Bai22LinhRig
            pose={f < forkShockFrame ? "ecu-focus" : "ecu-startle"}
            localFrame={f}
            x={48}
            y={210}
            scale={1.36}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            lightSpillColor="mist-blue"
            lightSpillIntensity={0.65}
          />
          <Bai22AlphaRig
            pose={f < forkShockFrame + 24 ? "ponder" : "shock"}
            localFrame={f}
            centerX={675}
            centerY={595}
            scale={0.78}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
          <Ch01Ch02RutherfordBlackettCanvas mode="c09-y-fork-evidence" localFrame={f} durationFrames={dur} />
        </Bai22DarkroomStage>
      );
      break;
    }

    case 10: {
      const eurekaFrame = sc.lines[1] ? sc.lines[1].localStartFrame - 6 : Math.floor(dur * 0.6);
      content = (
        <Bai22SubatomicStage
          panX={camPanGentle * 0.4}
          panY={-4}
          zoom={interpolate(u, [0, 1], [1.01, 1.08])}
        >
          <Ch01Ch02RutherfordBlackettCanvas mode="c10-reaction-decoded" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose={f < eurekaFrame ? "notebook" : "ecu-eureka"}
            localFrame={f}
            x={36}
            y={f < eurekaFrame ? 192 : 218}
            scale={f < eurekaFrame ? 1.18 : 1.34}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    // ================= CHƯƠNG 3: CÁC LOẠI PHẢN ỨNG & ĐỊNH LUẬT BẢO TOÀN =================
    case 11: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.45} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c11-chem-vs-nuclear" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={28}
            y={196}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="count22"
            localFrame={f}
            centerX={435}
            centerY={615}
            scale={0.72}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 12: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.45} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c12-stimulated-vs-spontaneous" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={30}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 13: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c13-conserve-mass-number" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={34}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="count22"
            localFrame={f}
            centerX={445}
            centerY={585}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 14: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c14-conserve-charge" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="viewer"
            localFrame={f}
            x={34}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    // ================= CHƯƠNG 4: BÍ MẬT LIÊN KẾT HẠT NHÂN =================
    case 15: {
      content = (
        <Bai22SubatomicStage
          panX={camPanGentle * 0.5}
          zoom={interpolate(u, [0, 1], [1.01, 1.11])}
          scaleNoteText="*Mô hình minh họa lực tương tác vi mô, không theo tỉ lệ thực"
        >
          <Ch03ToCh05PhysicsCanvas mode="c15-coulomb-paradox" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="ots-question"
            localFrame={f}
            x={42}
            y={188}
            scale={1.22}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="invite"
            localFrame={f}
            centerX={575}
            centerY={585}
            scale={0.78}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 16: {
      content = (
        <Bai22SubatomicStage
          panX={camPanGentle * 0.45}
          zoom={camZoomGentle}
          scaleNoteText="*Biểu diễn vùng thế năng tương tác hạt nhân tầm ngắn (~10⁻¹⁵ m), không phải dây liên kết cơ học"
        >
          <Ch03ToCh05PhysicsCanvas mode="c16-strong-nuclear-force" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={40}
            y={192}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 17: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c17-binding-energy" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="ots-marble"
            localFrame={f}
            x={38}
            y={192}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 18: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c18-binding-energy-per-nucleon" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={32}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="ponder"
            localFrame={f}
            centerX={448}
            centerY={590}
            scale={0.74}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 19: {
      content = (
        <Bai22SubatomicStage
          panX={interpolate(u, [0, 1], [-18, 22])}
          zoom={interpolate(u, [0, 1], [1.01, 1.06])}
        >
          <Ch03ToCh05PhysicsCanvas mode="c19-graph-hinh-22-3" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="ecu-eureka"
            localFrame={f}
            x={24}
            y={235}
            scale={1.24}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    // ================= CHƯƠNG 5: KHỐI LƯỢNG ĐÃ ĐI ĐÂU? =================
    case 20: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-bai22-vn-lab-bench.jpg"
          panX={camPanGentle * 0.45}
          zoom={camZoomGentle}
          dimOverlay={0.42}
        >
          <Ch03ToCh05PhysicsCanvas mode="c20-mystery-scale-h22-4" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="ots-question"
            localFrame={f}
            x={38}
            y={186}
            scale={1.2}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="shock"
            localFrame={f}
            centerX={465}
            centerY={585}
            scale={0.74}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 21: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch03ToCh05PhysicsCanvas mode="c21-mass-defect-formula" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={34}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 22: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-1919-rutherford-nitrogen-lab.jpg"
          panX={camPanGentle * 0.45}
          zoom={camZoomGentle}
          dimOverlay={0.48}
        >
          <Ch03ToCh05PhysicsCanvas mode="c22-einstein-relation" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose={f < Math.floor(dur * 0.62) ? "notebook" : "ecu-eureka"}
            localFrame={f}
            x={36}
            y={f < Math.floor(dur * 0.62) ? 194 : 225}
            scale={f < Math.floor(dur * 0.62) ? 1.16 : 1.28}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 23: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-bai22-vn-lab-bench.jpg"
          panX={camPanGentle * 0.35}
          zoom={camZoomGentle}
          dimOverlay={0.46}
        >
          <Ch03ToCh05PhysicsCanvas mode="c23-helium-calculation" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={28}
            y={192}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="count22"
            localFrame={f}
            centerX={435}
            centerY={595}
            scale={0.72}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22GouachePlateStage>
      );
      break;
    }

    // ================= CHƯƠNG 6: PHẢN ỨNG PHÂN HẠCH =================
    case 24: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch06ToCh08FissionFusionCanvas mode="c24-curve-hinh-22-5" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={28}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 25: {
      content = (
        <Bai22SubatomicStage
          panX={camPanGentle * 0.45}
          zoom={camZoomGentle}
          scaleNoteText="*Mô hình giáo dục nguyên lí phân hạch hạt nhân (Hình 22.6 SGK), không theo tỉ lệ thực"
        >
          <Ch06ToCh08FissionFusionCanvas mode="c25-fission-process-h22-6" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={30}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 26: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.35} zoom={camZoomGentle}>
          <Ch06ToCh08FissionFusionCanvas mode="c26-chain-reaction-qualitative" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={24}
            y={196}
            scale={1.14}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    // ================= CHƯƠNG 7: PHẢN ỨNG TỔNG HỢP HẠT NHÂN =================
    case 27: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-solar-core-cosmos.jpg"
          panX={interpolate(u, [0, 1], [-24, 32])}
          panY={-6}
          zoom={interpolate(u, [0, 1], [1.02, 1.12])}
          tone="cosmos"
        >
          <Ch06ToCh08FissionFusionCanvas mode="c27-solar-journey" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="ots-question"
            localFrame={f}
            x={58}
            y={258}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
            lightSpillColor="solar-gold"
            lightSpillIntensity={0.65}
          />
          <Bai22AlphaRig
            pose="timetravel"
            localFrame={f}
            centerX={665}
            centerY={555}
            scale={0.82}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22GouachePlateStage>
      );
      break;
    }

    case 28: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.4} zoom={camZoomGentle}>
          <Ch06ToCh08FissionFusionCanvas mode="c28-fusion-d-d" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="explain"
            localFrame={f}
            x={30}
            y={194}
            scale={1.16}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    case 29: {
      content = (
        <Bai22SubatomicStage panX={camPanGentle * 0.35} zoom={camZoomGentle}>
          <Ch06ToCh08FissionFusionCanvas mode="c29-conditions-and-comparison" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="notebook"
            localFrame={f}
            x={26}
            y={196}
            scale={1.15}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
        </Bai22SubatomicStage>
      );
      break;
    }

    // ================= CHƯƠNG 8: THỬ THÁCH CUỐI PHIM =================
    case 30:
    default: {
      content = (
        <Bai22GouachePlateStage
          plateSrc="art/bai22/plates/bg-bai22-vn-lab-bench.jpg"
          panX={camPanGentle * 0.4}
          zoom={camZoomGentle}
          sunbeams={true}
          dimOverlay={0.34}
        >
          <Ch06ToCh08FissionFusionCanvas mode="c30-finale-challenge" localFrame={f} durationFrames={dur} />
          <Bai22LinhRig
            pose="viewer"
            localFrame={f}
            x={28}
            y={190}
            scale={1.18}
            viseme={linhLip.viseme}
            energy={linhLip.energy}
          />
          <Bai22AlphaRig
            pose="invite"
            localFrame={f}
            centerX={452}
            centerY={585}
            scale={0.76}
            viseme={alphaLip.viseme}
            energy={alphaLip.energy}
          />
        </Bai22GouachePlateStage>
      );
      break;
    }
  }

  return (
    <AbsoluteFill>
      {content}
      {FIRST_SCENE_OF_CHAPTER.has(sc.scene) && (
        <ChapterOpeningHeader chapterNum={sc.chapter} localFrame={f} />
      )}
      {filmBookendBlack > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(4, 7, 14, ${filmBookendBlack.toFixed(3)})`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// TOP-LEVEL COMPOSITION: Bai22NuclearReactionCinematic
// ============================================================================
export const Bai22NuclearReactionCinematic: React.FC<Bai22MasterProps> = ({
  showSubtitles = true,
  startFrameOffset = 0,
}) => {
  const localFrame = useCurrentFrame();
  const globalFrame = startFrameOffset + localFrame;

  return (
    <AbsoluteFill style={{backgroundColor: "#050A14"}}>
      <Sequence from={-startFrameOffset} durationInFrames={BAI22_META.totalFrames}>
        <Track name="Visual-Scenes-01-to-30">
          {BAI22_SCENES.map((sc) => (
            <Sequence
              key={sc.code}
              name={`${sc.code}-${sc.title}`}
              from={sc.startFrame}
              durationInFrames={sc.durationFrames}
            >
              <Bai22SceneDirector sc={sc} />
            </Sequence>
          ))}
        </Track>

        <Track name="Master-48kHz-Audio">
          <Audio src={staticFile(BAI22_META.stems.fullMix)} />
        </Track>
      </Sequence>

      {showSubtitles && <Bai22TheatricalSubtitle globalFrame={globalFrame} />}
    </AbsoluteFill>
  );
};
