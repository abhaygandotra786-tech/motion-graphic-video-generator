import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, slideUp, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

export const TitleScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;

  const opacity = sceneFade(frame, scene.durationInFrames, fps);
  const title = slideUp(frame, fps, 4);
  const sub = slideUp(frame, fps, 16);
  const lineGrow = enter(frame, fps, 10);

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: vertical ? "0 8%" : "0 12%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            ...title,
            fontFamily: template.headingFont,
            fontWeight: 800,
            color: palette.text,
            fontSize: vertical ? 96 : 110,
            lineHeight: 1.05,
            letterSpacing: template.letterSpacing ?? -2,
            textTransform: template.uppercase ? "uppercase" : "none",
            textShadow: "0 8px 40px rgba(0,0,0,0.35)",
          }}
        >
          {scene.text}
        </div>
        <div
          style={{
            height: 6,
            width: interpolate(lineGrow, [0, 1], [0, vertical ? 220 : 300]),
            background: `linear-gradient(90deg, ${palette.accent}, ${palette.accent2})`,
            borderRadius: 4,
            margin: "36px 0",
          }}
        />
        {scene.subtitle && (
          <div
            style={{
              ...sub,
              fontFamily: template.bodyFont,
              fontWeight: 400,
              color: palette.textDim,
              fontSize: vertical ? 42 : 40,
              maxWidth: "85%",
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
