import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import { Background } from "../components/Background";
import { slideUp, sceneFade } from "../anim";
import type { Scene } from "../types";
import type { Template } from "../templates";

// Animated donut/segments chart with an animated legend.
export const DonutScene: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { palette } = scene;
  const opacity = sceneFade(frame, scene.durationInFrames, fps);

  const data = scene.chartData ?? [];
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const heading = slideUp(frame, fps, 2);

  // Segment colors derived from the palette.
  const colors = [
    palette.accent,
    palette.accent2,
    palette.text,
    palette.textDim,
    "#ffffff88",
    "#00000055",
  ];

  const sweep = interpolate(frame, [12, fps * 1.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const radius = 150;
  const stroke = 56;
  const circ = 2 * Math.PI * radius;

  let acc = 0;
  const segments = data.map((d, i) => {
    const frac = d.value / total;
    const seg = {
      color: colors[i % colors.length],
      dash: frac * circ,
      offset: acc * circ,
      label: d.label,
      value: d.value,
      pct: Math.round(frac * 100),
    };
    acc += frac;
    return seg;
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <Background palette={palette} seed={scene.seed} variant={scene.background} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: vertical ? "0 9%" : "0 11%",
        }}
      >
        <div
          style={{
            ...heading,
            fontFamily: template.headingFont,
            fontWeight: 800,
            color: palette.text,
            fontSize: vertical ? 60 : 64,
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
            flexDirection: vertical ? "column" : "row",
            alignItems: "center",
            gap: vertical ? 36 : 70,
          }}
        >
          <svg width={radius * 2 + stroke} height={radius * 2 + stroke}>
            <g
              transform={`translate(${(radius * 2 + stroke) / 2}, ${
                (radius * 2 + stroke) / 2
              }) rotate(-90)`}
            >
              <circle
                r={radius}
                fill="none"
                stroke={palette.textDim}
                strokeOpacity={0.15}
                strokeWidth={stroke}
              />
              {segments.map((s, i) => (
                <circle
                  key={i}
                  r={radius}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${s.dash * sweep} ${circ}`}
                  strokeDashoffset={-s.offset * sweep}
                  strokeLinecap="butt"
                />
              ))}
            </g>
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              fill={palette.text}
              fontFamily={template.headingFont}
              fontWeight={800}
              fontSize={64}
            >
              {data.length}
            </text>
          </svg>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {segments.map((s, i) => {
              const e = interpolate(
                frame,
                [20 + i * 6, 32 + i * 6],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    opacity: e,
                    transform: `translateX(${interpolate(e, [0, 1], [30, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      background: s.color,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: template.bodyFont,
                      color: palette.text,
                      fontSize: vertical ? 36 : 38,
                      fontWeight: 600,
                    }}
                  >
                    {s.label}{" "}
                    <span style={{ color: palette.textDim }}>
                      {scene.chartUnit === "%" ? `${s.value}%` : `${s.pct}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
