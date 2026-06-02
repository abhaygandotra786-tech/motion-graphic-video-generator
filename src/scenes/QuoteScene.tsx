import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, slideUp, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// A large centered quote with an oversized quotation mark.
export const QuoteScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const mark = enter(frame, fps, 2, { damping: 12 });
  const body = slideUp(frame, fps, 10);
  const author = slideUp(frame, fps, 24);

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: vertical ? "0 9%" : "0 16%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: template.headingFont,
            fontWeight: 800,
            fontSize: vertical ? 260 : 300,
            lineHeight: 0.6,
            color: palette.accent,
            opacity: interpolate(mark, [0, 1], [0, 0.5]),
            transform: `scale(${interpolate(mark, [0, 1], [0.5, 1])})`,
            marginBottom: 10,
          }}
        >
          &ldquo;
        </div>
        <div
          style={{
            ...body,
            fontFamily: template.headingFont,
            fontWeight: 600,
            color: palette.text,
            fontSize: vertical ? 64 : 72,
            lineHeight: 1.25,
            maxWidth: "92%",
          }}
        >
          {scene.text}
        </div>
        {scene.subtitle && (
          <div
            style={{
              ...author,
              fontFamily: template.bodyFont,
              fontWeight: 500,
              color: palette.textDim,
              fontSize: vertical ? 40 : 42,
              marginTop: 34,
            }}
          >
            — {scene.subtitle}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
