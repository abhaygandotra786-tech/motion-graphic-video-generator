import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, slideUp, sceneFade, interpolate } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// Animated checklist / bullet points that slide in sequentially.
export const BulletsScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const items =
    scene.items && scene.items.length
      ? scene.items
      : scene.text.split(/[.•\n]/).map((s) => s.trim()).filter(Boolean);

  const heading = slideUp(frame, fps, 2);

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: vertical ? "0 9%" : "0 12%",
        }}
      >
        <div
          style={{
            ...heading,
            fontFamily: template.headingFont,
            fontWeight: 800,
            color: palette.text,
            fontSize: vertical ? 60 : 64,
            marginBottom: 44,
            textTransform: template.uppercase ? "uppercase" : "none",
            letterSpacing: template.letterSpacing ?? 0,
          }}
        >
          <span style={{ color: palette.accent }}>#</span> Key points
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {items.slice(0, 6).map((item, i) => {
            const delay = 10 + i * 7;
            const e = enter(frame, fps, delay);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  opacity: e,
                  transform: `translateX(${interpolate(e, [0, 1], [-60, 0])}px)`,
                }}
              >
                <div
                  style={{
                    minWidth: vertical ? 56 : 60,
                    height: vertical ? 56 : 60,
                    borderRadius: 16,
                    background: `linear-gradient(135deg, ${palette.accent}, ${palette.accent2})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: template.headingFont,
                    fontWeight: 800,
                    color: "#fff",
                    fontSize: vertical ? 30 : 32,
                  }}
                >
                  {i + 1}
                </div>
                <div
                  style={{
                    fontFamily: template.bodyFont,
                    fontWeight: 500,
                    color: palette.text,
                    fontSize: vertical ? 44 : 46,
                    lineHeight: 1.2,
                  }}
                >
                  {item}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
