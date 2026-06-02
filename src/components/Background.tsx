import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import type { Palette } from "../theme";

// Deterministic pseudo-random helper for placing floating shapes.
const rand = (seed: number, i: number): number => {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Props = {
  palette: Palette;
  seed: number;
  variant?: "blobs" | "grid" | "rings" | "particles" | "waves";
};

// An animated gradient background with drifting decorative shapes.
// The variant changes the decoration so different scene types feel distinct.
export const Background: React.FC<Props> = ({
  palette,
  seed,
  variant = "blobs",
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 6;

  const gradient = `linear-gradient(${135 + drift}deg, ${palette.bgFrom} 0%, ${palette.bgTo} 100%)`;

  return (
    <AbsoluteFill style={{ background: gradient, overflow: "hidden" }}>
      {variant === "blobs" &&
        new Array(5).fill(0).map((_, i) => {
          const size = 220 + rand(seed, i) * 420;
          const x = rand(seed, i + 10) * 100;
          const y = rand(seed, i + 20) * 100;
          const float = Math.sin(frame / (40 + i * 12) + i) * 40;
          const color = i % 2 === 0 ? palette.accent : palette.accent2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${y}%`,
                width: size,
                height: size,
                borderRadius: "50%",
                background: color,
                opacity: 0.18,
                filter: "blur(70px)",
                transform: `translate(-50%, calc(-50% + ${float}px))`,
              }}
            />
          );
        })}

      {variant === "rings" &&
        new Array(4).fill(0).map((_, i) => {
          const base = 300 + i * 220;
          const pulse = interpolate(
            Math.sin(frame / 50 + i),
            [-1, 1],
            [0.92, 1.08]
          );
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: base * pulse,
                height: base * pulse,
                marginLeft: -(base * pulse) / 2,
                marginTop: -(base * pulse) / 2,
                borderRadius: "50%",
                border: `2px solid ${i % 2 ? palette.accent2 : palette.accent}`,
                opacity: 0.15,
              }}
            />
          );
        })}

      {variant === "grid" && (
        <div
          style={{
            position: "absolute",
            inset: -200,
            backgroundImage: `linear-gradient(${palette.accent}22 1px, transparent 1px), linear-gradient(90deg, ${palette.accent}22 1px, transparent 1px)`,
            backgroundSize: "80px 80px",
            transform: `perspective(600px) rotateX(60deg) translateY(${
              (frame * 1.5) % 80
            }px)`,
            opacity: 0.5,
          }}
        />
      )}

      {variant === "particles" &&
        new Array(28).fill(0).map((_, i) => {
          const x = rand(seed, i) * 100;
          const speed = 12 + rand(seed, i + 5) * 30;
          const y = (rand(seed, i + 3) * 100 + (frame / speed) * 10) % 110;
          const size = 4 + rand(seed, i + 7) * 10;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${y}%`,
                width: size,
                height: size,
                borderRadius: "50%",
                background: i % 3 === 0 ? palette.accent2 : palette.accent,
                opacity: 0.5,
              }}
            />
          );
        })}

      {variant === "waves" && (
        <AbsoluteFill style={{ opacity: 0.3 }}>
          <svg
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            viewBox="0 0 1000 1000"
          >
            {new Array(4).fill(0).map((_, i) => {
              const amp = 60 + i * 20;
              const yBase = 320 + i * 150;
              const phase = frame / (30 + i * 10) + i;
              let d = `M 0 ${yBase}`;
              for (let x = 0; x <= 1000; x += 50) {
                const y =
                  yBase + Math.sin(x / 120 + phase) * amp * Math.cos(phase / 3);
                d += ` L ${x} ${y}`;
              }
              d += " L 1000 1000 L 0 1000 Z";
              return (
                <path
                  key={i}
                  d={d}
                  fill={i % 2 === 0 ? palette.accent : palette.accent2}
                  opacity={0.3}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* subtle vignette for depth */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
