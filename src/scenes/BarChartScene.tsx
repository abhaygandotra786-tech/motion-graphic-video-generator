import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";
import { Background } from "../components/Background";
import { slideUp, sceneFade } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// Animated bar chart. Bars grow from the baseline and values count up.
export const BarChartScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const data = scene.chartData ?? [];
  const max = Math.max(...data.map((d) => d.value), 1);
  const heading = slideUp(frame, fps, 2);

  const chartHeight = vertical ? 620 : 540;
  const unit = scene.chartUnit ?? "";

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: vertical ? "0 8%" : "0 9%",
        }}
      >
        <div
          style={{
            ...heading,
            fontFamily: template.headingFont,
            fontWeight: 800,
            color: palette.text,
            fontSize: vertical ? 62 : 66,
            marginBottom: 40,
            textTransform: template.uppercase ? "uppercase" : "none",
            letterSpacing: template.letterSpacing ?? 0,
          }}
        >
          {scene.text}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: vertical ? 22 : 34,
            height: chartHeight,
          }}
        >
          {data.map((d, i) => {
            const delay = 12 + i * 6;
            const grow = spring({
              frame: frame - delay,
              fps,
              config: { damping: 14, mass: 0.7 },
            });
            const barH = (d.value / max) * (chartHeight - 90) * grow;
            const shown = Math.round(d.value * grow);
            const color = i % 2 === 0 ? palette.accent : palette.accent2;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    fontFamily: template.bodyFont,
                    fontWeight: 700,
                    color: palette.text,
                    fontSize: vertical ? 34 : 36,
                    marginBottom: 10,
                    opacity: grow,
                  }}
                >
                  {shown}
                  {unit}
                </div>
                <div
                  style={{
                    width: "100%",
                    maxWidth: vertical ? 130 : 150,
                    height: Math.max(2, barH),
                    background: `linear-gradient(180deg, ${color}, ${color}aa)`,
                    borderRadius: "12px 12px 0 0",
                    boxShadow: `0 0 40px ${color}55`,
                  }}
                />
                <div
                  style={{
                    fontFamily: template.bodyFont,
                    fontWeight: 500,
                    color: palette.textDim,
                    fontSize: vertical ? 28 : 30,
                    marginTop: 16,
                    textAlign: "center",
                    height: 70,
                  }}
                >
                  {d.label}
                </div>
              </div>
            );
          })}
        </div>
        {/* baseline */}
        <div
          style={{
            height: 3,
            background: palette.textDim,
            opacity: 0.4,
            marginTop: -70,
            transform: `scaleX(${interpolate(
              spring({ frame: frame - 6, fps, config: { damping: 18 } }),
              [0, 1],
              [0, 1]
            )})`,
            transformOrigin: "left",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
