import React from "react";
import { Composition } from "remotion";
import { MotionVideo } from "./MotionVideo";
import { planScenes, totalDuration, FPS } from "./planner";
import { SAMPLE_SCRIPT } from "./sampleScript";
import { DEFAULT_TEMPLATE } from "./templates";
import type { VideoProps } from "./types";

// Computes the exact total duration for a script so the timeline always
// matches the planned scenes (and respects the 3-minute cap).
const calcDuration = (script: string, template: string): number =>
  Math.max(FPS, totalDuration(planScenes(script, template)));

const defaultProps = {
  script: SAMPLE_SCRIPT,
  template: DEFAULT_TEMPLATE,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Landscape video for YouTube */}
      <Composition
        id="YouTube"
        component={MotionVideo}
        durationInFrames={calcDuration(SAMPLE_SCRIPT, DEFAULT_TEMPLATE)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ ...defaultProps, format: "youtube" } as VideoProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calcDuration(props.script, props.template),
        })}
      />

      {/* Vertical video for Reels / Shorts / TikTok */}
      <Composition
        id="Reel"
        component={MotionVideo}
        durationInFrames={calcDuration(SAMPLE_SCRIPT, DEFAULT_TEMPLATE)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...defaultProps, format: "reel" } as VideoProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calcDuration(props.script, props.template),
        })}
      />
    </>
  );
};
