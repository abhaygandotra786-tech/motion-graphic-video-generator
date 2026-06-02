import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// A two-panel layout: a big bold statement next to an accent panel.
// Adapts to a stacked layout when vertical (reels).
export const SplitScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const panel = enter(frame, fps, 4, { damping: 16 });
  const textE = enter(frame, fps, 12);

  // First sentence as headline, rest as supporting text.
  const sentences = scene.text.split(/(?<=[.!?])\s+/);
  const headline = sentences[0];
  const support = sentences.slice(1).join(" ");

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          flexDirection: vertical ? "column" : "row",
          alignItems: "stretch",
        }}
      >
        {/* Accent panel */}
        <div
          style={{
            flex: vertical ? "0 0 38%" : "0 0 42%",
            background: `linear-gradient(160deg, ${palette.accent}, ${palette.accent2})`,
            transform: vertical
              ? `translateY(${interpolate(panel, [0, 1], [-200, 0])}px)`
              : `translateX(${interpolate(panel, [0, 1], [-300, 0])}px)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontFamily: template.headingFont,
              fontWeight: 900,
              fontSize: vertical ? 220 : 280,
              color: "rgba(255,255,255,0.85)",
              transform: `rotate(-8deg) scale(${interpolate(
                panel,
                [0, 1],
                [0.7, 1]
              )})`,
            }}
          >
            {scene.text.trim().charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Text panel */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: vertical ? "6% 9%" : "0 7%",
            opacity: textE,
            transform: `translateY(${interpolate(textE, [0, 1], [40, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: template.headingFont,
              fontWeight: 800,
              color: palette.text,
              fontSize: vertical ? 64 : 76,
              lineHeight: 1.1,
              textTransform: template.uppercase ? "uppercase" : "none",
              letterSpacing: template.letterSpacing ?? 0,
            }}
          >
            {headline}
          </div>
          {support && (
            <div
              style={{
                fontFamily: template.bodyFont,
                fontWeight: 400,
                color: palette.textDim,
                fontSize: vertical ? 40 : 42,
                lineHeight: 1.35,
                marginTop: 26,
              }}
            >
              {support}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
