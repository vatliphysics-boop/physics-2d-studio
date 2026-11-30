import React from "react";
import { Composition, Folder, Still } from "remotion";
import {
  PhaseAConceptsBoard,
  PhaseBStoryboardBoard,
  SinglePlateStill,
} from "./art-direction/ArtDirectionReviewStills";
import {
  Bai21CauTrucHatNhan,
  Bai21DemoSchema,
} from "./lessons/bai-21-cau-truc-hat-nhan/Bai21CauTrucHatNhan";
import { BAI21_TIMING } from "./lessons/bai-21-cau-truc-hat-nhan/timeline-data";
import {
  Bai21PhaseCCinematic,
  Bai21PhaseCSchema,
} from "./lessons/bai-21-phase-c/Bai21PhaseCCinematic";
import { PHASE_C_TIMING } from "./lessons/bai-21-phase-c/phase-c-audio-data";
import {
  Bai21MasterCinematic,
  Bai21MasterSchema,
} from "./lessons/bai-21-master/Bai21MasterCinematic";
import {
  Bai21MasterCharacterSheetStill,
  Bai21OfficialPosterStill,
} from "./lessons/bai-21-master/MasterDeliverableStills";
import {
  MASTER26_CHAPTERS,
  MASTER26_META,
} from "./lessons/bai-21-master/master26-timeline-data";
import {
  PhysicsLabPilot10s,
  PhysicsLabPilotSchema,
} from "./lessons/pilot-cam-ung-dien-tu/PhysicsLabPilot10s";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ========================================================================= */}
      {/* MASTER STANDARD V1.0 — CHUẨN THAM CHIẾU CHÍNH THỨC CHO SERIES NCKH        */}
      {/* ========================================================================= */}
      <Folder name="Master-Standard-V1-0">
        <Composition
          id="BAI21-CINEMATIC-MASTER-V1-0"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "full",
            showSubtitles: true,
          }}
        />
        <Composition
          id="BAI21-MASTER-V1-0-NoMusic"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "dialogue-only",
            showSubtitles: true,
          }}
        />
        <Composition
          id="BAI21-MASTER-V1-0-VisualOnly"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "muted",
            showSubtitles: false,
          }}
        />
      </Folder>
      {/* ========================================================================= */}
      {/* MASTER PRODUCTION — TẬP 01: BÍ MẬT BÊN TRONG NGUYÊN TỬ (26 CẢNH • 24 FPS)  */}
      {/* ========================================================================= */}
      <Folder name="Master-Production-Bai21-Full-And-Chapters">
        <Composition
          id="BAI21-CINEMATIC-FULL"
          component={Bai21MasterCinematic}
          durationInFrames={MASTER26_META.totalFrames}
          fps={MASTER26_META.fps}
          width={1920}
          height={1080}
          schema={Bai21MasterSchema}
          defaultProps={{
            showSubtitles: true,
            startFrameOffset: 0,
          }}
        />
        {MASTER26_CHAPTERS.map((ch) => (
          <Composition
            key={ch.chapter}
            id={`Bai21-Ch0${ch.chapter}`}
            component={Bai21MasterCinematic}
            durationInFrames={ch.durationFrames}
            fps={MASTER26_META.fps}
            width={1920}
            height={1080}
            schema={Bai21MasterSchema}
            defaultProps={{
              showSubtitles: true,
              startFrameOffset: ch.startFrame,
            }}
          />
        ))}
        <Still
          id="Bai21-Official-Poster"
          component={Bai21OfficialPosterStill}
          width={1920}
          height={1080}
        />
        <Still
          id="Bai21-Master-Character-Sheet"
          component={Bai21MasterCharacterSheetStill}
          width={1920}
          height={1080}
        />
      </Folder>
      {/* ========================================================================= */}
      {/* GIAI ĐOẠN C: PHIM HOẠT HÌNH KHOA HỌC 2D ĐIỆN ẢNH (24 FPS • 1920x1080)      */}
      {/* ========================================================================= */}
      <Folder name="Phase-C-Cinematic-Character-Animation">
        <Composition
          id="Bai21-PhaseC-Full"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "full",
            showSubtitles: true,
          }}
        />
        <Composition
          id="Bai21-PhaseC-NoMusic"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "dialogue-only",
            showSubtitles: true,
          }}
        />
        <Composition
          id="Bai21-PhaseC-VisualOnly"
          component={Bai21PhaseCCinematic}
          durationInFrames={PHASE_C_TIMING.totalFrames}
          fps={PHASE_C_TIMING.fps}
          width={1920}
          height={1080}
          schema={Bai21PhaseCSchema}
          defaultProps={{
            audioMode: "muted",
            showSubtitles: false,
          }}
        />
      </Folder>
      {/* ========================================================================= */}
      {/* HỒ SƠ MỸ THUẬT MỚI (ART DIRECTION RESET — GIAI ĐOẠN A & GIAI ĐOẠN B)      */}
      {/* Dừng tại Giai đoạn B chờ nghiệm thu mỹ thuật trước khi dựng Giai đoạn C   */}
      {/* ========================================================================= */}
      <Folder name="Phase-A-Concept-Art">
        <Still
          id="PhaseA-3-Concepts-Overview"
          component={PhaseAConceptsBoard}
          width={1920}
          height={1080}
        />
        <Still
          id="Concept-A1-Warm-Gouache-Cinema"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-a-concepts/concept-01-warm-gouache-cinema.jpg",
          }}
        />
        <Still
          id="Concept-A2-Ink-Chiaroscuro"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-a-concepts/concept-02-ink-crosshatch-chiaroscuro.jpg",
          }}
        />
        <Still
          id="Concept-A3-Painterly-Pastel-Cosmos"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-a-concepts/concept-03-atmospheric-pastel-cosmos.jpg",
          }}
        />
      </Folder>

      <Folder name="Phase-B-Characters-And-Backgrounds">
        <Still
          id="CharacterSheet-Linh-THPT"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-characters/linh-character-sheet.jpg",
          }}
        />
        <Still
          id="CharacterSheet-Alpha-DualForm"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-characters/alpha-dual-mode-sheet.jpg",
            scientificNote: "Trái: Nhân cách hóa kể chuyện • Phải: Mô hình vật lí hạt α (2p + 2n) & quỹ đạo tán xạ tĩnh điện",
          }}
        />
        <Still
          id="Background-Rutherford-Physics-Lab"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-backgrounds/rutherford-lab-master-bg.jpg",
          }}
        />
        <Still
          id="Background-GoldFoil-Subatomic-Cosmos"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-backgrounds/gold-foil-subatomic-master-bg.jpg",
            scientificNote: "*Mô hình không theo tỉ lệ thực (bán kính nguyên tử lớn gấp ~10.000–100.000 lần hạt nhân)",
          }}
        />
      </Folder>

      <Folder name="Phase-B-Storyboard-6-Frames">
        <Still
          id="PhaseB-Storyboard-6Frames-Overview"
          component={PhaseBStoryboardBoard}
          width={1920}
          height={1080}
        />
        <Still
          id="SB-01-Establishing-Lab"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-01-establishing-lab.jpg",
          }}
        />
        <Still
          id="SB-02-OverTheShoulder-Hypothesis"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-02-ots-marble-hypothesis.jpg",
          }}
        />
        <Still
          id="SB-03-PushIn-Alpha-Collimator"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-03-pushin-alpha-collimator.jpg",
          }}
        />
        <Still
          id="SB-04-Tracking-Subatomic-Void"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-04-tracking-subatomic-void.jpg",
            scientificNote: "*Mô hình khái niệm, không theo tỉ lệ kích thước thực",
          }}
        />
        <Still
          id="SB-05-CloseUp-Coulomb-Deflection"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-05-closeup-coulomb-deflection.jpg",
            scientificNote: "*Tán xạ do lực đẩy tĩnh điện Coulomb từ xa, không va chạm cơ học trực tiếp với hạt nhân",
          }}
        />
        <Still
          id="SB-06-ECU-Scintillation-Eureka"
          component={SinglePlateStill}
          width={1920}
          height={1080}
          defaultProps={{
            src: "art-direction/phase-b-storyboard/sb-06-ecu-scintillation-eureka.jpg",
          }}
        />
      </Folder>

      {/* ========================================================================= */}
      {/* LƯU TRỮ CÁC BẢN CŨ ĐỂ ĐỐI CHIẾU (GIỮ NGUYÊN THEO RÀNG BUỘC 10)           */}
      {/* ========================================================================= */}
      <Folder name="Archive-Legacy-Comparison">
        <Composition
          id="Legacy-Bai21-Vector-V1"
          component={Bai21CauTrucHatNhan}
          durationInFrames={BAI21_TIMING.totalFrames}
          fps={30}
          width={1920}
          height={1080}
          schema={Bai21DemoSchema}
          defaultProps={{
            lessonBadge: "VẬT LÍ 12 • BÀI 21: CẤU TRÚC HẠT NHÂN",
            showSubtitles: true,
            musicGain: 1,
            sfxGain: 1,
          }}
        />
        <Composition
          id="PhysicsLabPilot10s"
          component={PhysicsLabPilot10s}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          schema={PhysicsLabPilotSchema}
          defaultProps={{
            studentName: "MINH ANH",
            lessonTitle: "CẢM ỨNG ĐIỆN TỪ • VẬT LÍ 12",
            showSubtitles: true,
            ambientVolume: 0.35,
          }}
        />
      </Folder>
    </>
  );
};
