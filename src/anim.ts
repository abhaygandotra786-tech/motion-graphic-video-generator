import { interpolate, spring, Easing } from "remotion";

// Spring-based entrance value (0 -> 1) starting at a given delay.
export const enter = (
  frame: number,
  fps: number,
  delay = 0,
  config: Parameters<typeof spring>[0]["config"] = { damping: 14, mass: 0.6 }
): number =>
  spring({
    frame: frame - delay,
    fps,
    config,
  });

// Fade + slide a value into place, then hold.
export const slideUp = (frame: number, fps: number, delay = 0) => {
  const e = enter(frame, fps, delay);
  return {
    opacity: e,
    transform: `translateY(${interpolate(e, [0, 1], [40, 0])}px)`,
  };
};

// Fade the whole scene out near its end to ease transitions.
export const sceneFade = (
  frame: number,
  durationInFrames: number,
  fps: number
): number => {
  const fadeIn = interpolate(frame, [0, fps * 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fps * 0.4, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );
  return Math.min(fadeIn, fadeOut);
};

export { interpolate, Easing };
