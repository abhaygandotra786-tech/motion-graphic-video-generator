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

// Animated line/area chart that draws itself left-to-right with a moving dot.
export const LineChartScene: React.FC<{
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
  const min = Math.min(...data.map((d) => d.value), 0);
  const heading = slideUp(frame, fps, 2);
  const unit = scene.chartUnit ?? "";

  // Chart geometry in a normalized viewBox.
  const W = 1000;
  const H = 460;
  const padX = 60;
  const padY = 50;
  const n = data.length;

  const points = data.map((d, i) => {
    const x = padX + (i / Math.max(1, n - 1)) * (W - padX * 2);
    const norm = (d.value - min) / Math.max(1, max - min);
    const y = H - padY - norm * (H - padY * 2);
    return { x, y, ...d };
  });

  const draw = interpolate(frame, [12, fps * 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Build the path and compute its length progressively via dasharray.
  let linePath = "";
  points.forEach((p, i) => {
    linePath += `${i === 0 ? "M" : "L"} ${p.x} ${p.y} `;
  });
  const areaPath =
    linePath + `L ${points[points.length - 1]?.x ?? padX} ${H - padY} L ${padX} ${
      H - padY
    } Z`;

  // Position of the leading dot along the polyline.
  const segIndex = Math.min(n - 1, Math.floor(draw * (n - 1)));
  const segFrac = draw * (n - 1) - segIndex;
  const cur = points[segIndex];
  const nxt = points[Math.min(n - 1, segIndex + 1)];
  const dotX = cur ? cur.x + (nxt.x - cur.x) * segFrac : padX;
  const dotY = cur ? cur.y + (nxt.y - cur.y) * segFrac : H - padY;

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
            marginBottom: 30,
            textTransform: template.uppercase ? "uppercase" : "none",
            letterSpacing: template.letterSpacing ?? 0,
          }}
        >
          {scene.text}
        </div>

        <svg
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          style={{ overflow: "visible" }}
        >
          <defs>
            <linearGradient id={`area-${scene.seed}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.accent} stopOpacity="0.45" />
              <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((g, i) => (
            <line
              key={i}
              x1={padX}
              x2={W - padX}
              y1={padY + g * (H - padY * 2)}
              y2={padY + g * (H - padY * 2)}
              stroke={palette.textDim}
              strokeOpacity={0.18}
              strokeWidth={1}
            />
          ))}

          {/* area fill, revealed by a sweeping clip */}
          <clipPath id={`clip-${scene.seed}`}>
            <rect x="0" y="0" width={padX + draw * (W - padX * 2)} height={H} />
          </clipPath>
          <g clipPath={`url(#clip-${scene.seed})`}>
            <path d={areaPath} fill={`url(#area-${scene.seed})`} />
            <path
              d={linePath}
              fill="none"
              stroke={palette.accent}
              strokeWidth={5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>

          {/* moving dot */}
          <circle cx={dotX} cy={dotY} r={10} fill={palette.accent2} />
          <circle
            cx={dotX}
            cy={dotY}
            r={18}
            fill={palette.accent2}
            opacity={0.3}
          />

          {/* x labels */}
          {points.map((p, i) => (
            <text
              key={i}
              x={p.x}
              y={H - 12}
              fill={palette.textDim}
              fontSize={24}
              fontFamily={template.bodyFont}
              textAnchor="middle"
            >
              {p.label}
            </text>
          ))}
        </svg>

        <div
          style={{
            fontFamily: template.bodyFont,
            fontWeight: 700,
            color: palette.text,
            fontSize: vertical ? 40 : 44,
            marginTop: 18,
          }}
        >
          {Math.round((cur ? cur.value : 0) + (nxt && cur ? (nxt.value - cur.value) * segFrac : 0))}
          {unit}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
