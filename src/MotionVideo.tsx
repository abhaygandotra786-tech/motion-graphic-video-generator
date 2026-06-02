import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { planScenes } from "./planner";
import { getTemplate } from "./templates";
import { SceneRenderer } from "./scenes/SceneRenderer";
import { FontLoader } from "./components/FontLoader";
import type { VideoProps } from "./types";

// Top-level composition: plans scenes from the script and lays them out
// back-to-back as sequences. Each scene handles its own in/out fade so
// transitions feel smooth without overlapping logic here.
export const MotionVideo: React.FC<VideoProps> = ({ script, template }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const tpl = getTemplate(template);
  const scenes = planScenes(script, template);

  let from = 0;

  return (
    <FontLoader template={tpl}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {scenes.map((scene, i) => {
          const start = from;
          from += scene.durationInFrames;
          return (
            <Sequence
              key={i}
              from={start}
              durationInFrames={scene.durationInFrames}
              name={`${i + 1}-${scene.type}`}
            >
              <SceneRenderer scene={scene} vertical={vertical} template={tpl} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </FontLoader>
  );
};
