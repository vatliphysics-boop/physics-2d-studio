import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { STUDIO_FONTS } from "../theme/typography";

type SpeakerAwareCaption = Caption & {
  readonly speaker?: string;
};

type CaptionPage = {
  readonly speaker: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly tokens: readonly SpeakerAwareCaption[];
};

function groupCaptionsIntoPages(
  captions: readonly SpeakerAwareCaption[],
  defaultSpeaker: string,
): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let buffer: SpeakerAwareCaption[] = [];

  for (const cap of captions) {
    buffer.push(cap);
    if (cap.pageBreakAfter || buffer.length >= 22) {
      pages.push({
        speaker: buffer[0].speaker || defaultSpeaker,
        startMs: buffer[0].startMs,
        endMs: buffer[buffer.length - 1].endMs,
        tokens: buffer,
      });
      buffer = [];
    }
  }
  if (buffer.length > 0) {
    pages.push({
      speaker: buffer[0].speaker || defaultSpeaker,
      startMs: buffer[0].startMs,
      endMs: buffer[buffer.length - 1].endMs,
      tokens: buffer,
    });
  }
  return pages;
}

function getSpeakerAccentColor(speaker: string): string {
  if (speaker === "Alpha") return "#FB7185";
  if (speaker === "Dẫn chuyện") return "#FBBF24";
  return "#38F8C6";
}

export const SubtitleBar: React.FC<{
  readonly captions: readonly SpeakerAwareCaption[];
  readonly speakerLabel?: string;
}> = ({ captions, speakerLabel = "Linh" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = (frame / fps) * 1000;

  const pages = useMemo(
    () => groupCaptionsIntoPages(captions, speakerLabel),
    [captions, speakerLabel],
  );
  const activePage = pages.find(
    (p) => currentTimeMs >= p.startMs - 70 && currentTimeMs <= p.endMs + 240,
  );

  if (!activePage) return null;

  const enterOpacity = interpolate(
    currentTimeMs,
    [activePage.startMs - 70, activePage.startMs + 80],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const exitOpacity = interpolate(
    currentTimeMs,
    [activePage.endMs + 50, activePage.endMs + 240],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const opacity = Math.min(enterOpacity, exitOpacity);
  const speakerColor = getSpeakerAccentColor(activePage.speaker);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 44,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1360,
          padding: "14px 28px",
          borderRadius: 18,
          backgroundColor: "rgba(15, 23, 42, 0.82)",
          border: "1.5px solid rgba(148, 163, 184, 0.28)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.35)",
          fontFamily: STUDIO_FONTS.sans,
          fontSize: 34,
          fontWeight: 600,
          lineHeight: 1.38,
          color: "#F8FAFC",
          textAlign: "center",
          letterSpacing: "-0.01em",
        }}
      >
        <span
          style={{
            color: speakerColor,
            fontWeight: 800,
            marginRight: 10,
          }}
        >
          {activePage.speaker}:
        </span>
        {activePage.tokens.map((token, idx) => {
          const isSpoken =
            currentTimeMs >= token.startMs - 30 && currentTimeMs <= token.endMs + 120;
          return (
            <span
              key={`${token.startMs}-${idx}`}
              style={{
                color: isSpoken ? "#FDE047" : "#F8FAFC",
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
