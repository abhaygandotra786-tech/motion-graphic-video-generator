import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { enter, slideUp, sceneFade, interpolate, Easing } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// A big number that counts up — great for stats and data points.
export const StatScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const target = scene.statValue ?? 100;
  const progress = interpolate(frame, [8, fps * 1.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const isInt = Number.isInteger(target);
  const current = target * progress;
  const display = isInt
    ? Math.round(current).toLocaleString()
    : current.toFixed(1);

  const pop = enter(frame, fps, 6, { damping: 11, mass: 0.7 });
  const label = slideUp(frame, fps, 22);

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
            fontWeight: 800,
            fontSize: vertical ? 200 : 260,
            lineHeight: 1,
            background: `linear-gradient(135deg, ${palette.accent}, ${palette.accent2})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
          }}
        >
          {display}
          {scene.statSuffix}
        </div>
        <div
          style={{
            ...label,
            fontFamily: template.bodyFont,
            fontWeight: 500,
            color: palette.text,
            fontSize: vertical ? 50 : 52,
            maxWidth: "80%",
            marginTop: 16,
          }}
        >
          {scene.statLabel ?? scene.text}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
