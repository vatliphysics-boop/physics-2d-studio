/**
 * PHYSICS CINEMATIC 2D ANIMATION STUDIO — REUSABLE SERIES PRESETS (MASTER V1.0)
 * -----------------------------------------------------------------------------
 * Central source of truth for locked art-direction palettes, parallax depth
 * planes, camera movement presets, EBU R128 audio targets, and character rig
 * asset registries across all Grade 12 Physics NCKH episodes (KNTT textbook).
 */

export const SERIES_VIDEO_SPEC = {
  width: 1920,
  height: 1080,
  fps: 24,
  codec: "h264",
  crf: 18,
  audioSampleRate: 48000,
  audioBitrate: "320k",
  referenceMasterVideo: "out/bai-21-phase-c/BAI21-CINEMATIC-MASTER-V1.0.mp4",
} as const;

export const SERIES_COLOR_PALETTES = {
  /** Concept A1: Phòng thí nghiệm THPT Việt Nam nắng chiều ấm (Gouache & Chì màu) */
  sunlitLabA1: {
    wallWarmOchre: "#DFC39D",
    sunbeamGold: "#F7DDA4",
    benchWalnut: "#5B3E29",
    brassChamber: "#C99E52",
    chalkboardSlate: "#2B4A41",
    linhBlouseIvory: "#F5EFE2",
    linhTrouserNavy: "#243044",
    linhInkSepia: "#361D16",
  },
  /** Concept A2: Phòng tối Chiaroscuro & Huỳnh quang ZnS kịch tính */
  darkroomChiaroscuroA2: {
    voidIndigo: "#0B0E17",
    cabinetUmber: "#241914",
    znsScintillationCore: "#D1FAE5",
    znsScintillationBloom: "#34D399",
    znsScintillationDeep: "#065F46",
    brassEyepieceRim: "#B99049",
  },
  /** Concept A3: Vũ trụ hạ nguyên tử giàu chiều sâu hội họa */
  subatomicCosmosA3: {
    deepSpaceAbyss: "#040A12",
    electronVeilCyan: "#7DD3FC",
    goldNucleusCore: "#FDE68A",
    goldNucleusAmber: "#D97706",
    coulombFieldGold: "#FBBF24",
    alphaProtonCrimson: "#DC2626",
    alphaNeutronSlate: "#475569",
  },
  /** Phụ đề điện ảnh tối giản (Cấm dùng karaoke nhiều màu hoặc hộp nền nặng) */
  theatricalSubtitle: {
    linhText: "#FAF6EC",
    alphaText: "#FFF6D6",
    disclaimerItalic: "rgba(244, 238, 225, 0.74)",
    shadowCss: "0 2px 4px rgba(0, 0, 0, 0.92), 0 0 18px rgba(8, 10, 16, 0.82)",
  },
} as const;

export const SERIES_PARALLAX_PLANES = {
  farCosmosBg: 0.35,
  farLabWall: 0.45,
  establishingWall: 0.55,
  midElectronVeil: 0.75,
  midApparatus: 0.85,
  characterHeroPlane: 1.0,
  volumetricLightShafts: 1.12,
  foregroundProps: 1.35,
  fastQuantumMist: 1.45,
} as const;

export const SERIES_CAMERA_PRESETS = {
  establishingFollowWalk: {
    panX: [44, -22] as const,
    panY: [6, -4] as const,
    zoom: [1.015, 1.065] as const,
  },
  intimateOtsPushIn: {
    panX: [-14, 18] as const,
    panY: [8, -6] as const,
    zoom: [1.005, 1.06] as const,
  },
  macroToMicroDive: {
    entryZoom: [1.14, 1.02] as const,
    launchZoom: [1.05, 1.12] as const,
    launchPanX: [8, 92] as const,
  },
  subatomicLateralTrack: {
    panX: [-135, 145] as const,
    zoom: [1.01, 1.095] as const,
  },
  darkroomRecoilRelease: {
    panX: [20, -18] as const,
    zoom: [1.07, 1.0] as const,
  },
} as const;

export const SERIES_AUDIO_PRESETS = {
  sampleRateHz: 48000,
  channels: 2,
  bitDepth: 16,
  masterTargetLufs: -14.0,
  truePeakCeilingDbfs: -1.0,
  dialogueTargetLufs: -13.0,
  musicStemBaseLufs: -22.0,
  foleyStemBaseLufs: -24.0,
  musicPresenceCarveHz: 2500,
  musicPresenceCarveDb: -4.5,
  sidechainDuckRatio: 8.0,
  preClimaxSilenceMinSec: 0.4,
} as const;

export const SERIES_ASSET_PATHS = {
  concepts: {
    a1SunlitGouache: "art-direction/phase-a-concepts/concept-01-warm-gouache-cinema.jpg",
    a2DarkroomInk: "art-direction/phase-a-concepts/concept-02-ink-crosshatch-chiaroscuro.jpg",
    a3SubatomicCosmos: "art-direction/phase-a-concepts/concept-03-atmospheric-pastel-cosmos.jpg",
  },
  characterSheets: {
    linhSheet: "art-direction/phase-b-characters/linh-character-sheet.jpg",
    alphaDualSheet: "art-direction/phase-b-characters/alpha-dual-mode-sheet.jpg",
  },
  masterBackgrounds: {
    rutherfordLab: "art-direction/phase-b-backgrounds/rutherford-lab-master-bg.jpg",
    subatomicVoid: "art-direction/phase-b-backgrounds/gold-foil-subatomic-master-bg.jpg",
    paperGrain1080p: "art-direction/phase-c-sprites/paper-grain-1080p.jpg",
  },
  spritesDir: "art-direction/phase-c-sprites",
  visemesDir: "art-direction/phase-c-sprites/visemes",
} as const;
