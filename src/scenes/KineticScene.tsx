import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// Kinetic typography: words pop in one after another.
export const KineticScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const words = scene.text.split(/\s+/).filter(Boolean);
  const perWord = Math.max(2, Math.floor(fps * 0.18));

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: vertical ? "0 8%" : "0 14%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: vertical ? "10px 22px" : "12px 26px",
            textAlign: "center",
          }}
        >
          {words.map((word, i) => {
            const delay = 6 + i * perWord;
            const e = enter(frame, fps, delay, { damping: 12, mass: 0.5 });
            const highlight = word.length > 6 || i % 4 === 0;
            return (
              <span
                key={i}
                style={{
                  fontFamily: template.headingFont,
                  fontWeight: 800,
                  fontSize: vertical ? 76 : 88,
                  lineHeight: 1.05,
                  letterSpacing: template.letterSpacing ?? 0,
                  textTransform: template.uppercase ? "uppercase" : "none",
                  color: highlight ? palette.accent : palette.text,
                  opacity: e,
                  transform: `translateY(${interpolate(
                    e,
                    [0, 1],
                    [50, 0]
                  )}px) scale(${interpolate(e, [0, 1], [0.7, 1])})`,
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
