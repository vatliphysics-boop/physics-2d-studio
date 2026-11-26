import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const beVietnam = loadBeVietnamPro("normal", {
  weights: ["400", "600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

const jetBrains = loadJetBrainsMono("normal", {
  weights: ["500", "700"],
  subsets: ["vietnamese", "latin"],
});

export const STUDIO_FONTS = {
  sans: beVietnam.fontFamily,
  mono: jetBrains.fontFamily,
} as const;

export const STUDIO_PALETTE = {
  ink: "#1D2436",
  wallLight: "#F5EFE2",
  wallWarm: "#EAE0CC",
  chalkboard: "#1E3F35",
  chalkboardFrame: "#8C5E3C",
  benchTop: "#C8935A",
  benchEdge: "#8F5E32",
  benchBody: "#2B3548",
  copper: "#D97736",
  copperHighlight: "#F6AD6D",
  magnetNorth: "#E5484D",
  magnetSouth: "#3B82F6",
  phosphor: "#34F5C5",
  phosphorGlow: "#10B981",
  accentGold: "#FBBF24",
} as const;
