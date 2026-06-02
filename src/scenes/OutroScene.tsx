import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, slideUp, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// Closing scene with a scaling headline and a call-to-action chip.
export const OutroScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const pop = enter(frame, fps, 4, { damping: 13, mass: 0.7 });
  const chip = slideUp(frame, fps, 20);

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
            fontFamily: template.headingFont,
            fontWeight: 900,
            color: palette.text,
            fontSize: vertical ? 92 : 120,
            lineHeight: 1.05,
            letterSpacing: template.letterSpacing ?? -2,
            textTransform: template.uppercase ? "uppercase" : "none",
            transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
            opacity: pop,
          }}
        >
          {scene.text}
        </div>
        {scene.subtitle && (
          <div
            style={{
              ...chip,
              fontFamily: template.bodyFont,
              fontWeight: 600,
              color: "#fff",
              fontSize: vertical ? 38 : 40,
              marginTop: 40,
              padding: "18px 44px",
              borderRadius: 999,
              background: `linear-gradient(90deg, ${palette.accent}, ${palette.accent2})`,
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
