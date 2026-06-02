import React from "react";
import type { Scene } from "../types";
import type { Template } from "../templates";
import { TitleScene } from "./TitleScene";
import { KineticScene } from "./KineticScene";
import { BulletsScene } from "./BulletsScene";
import { StatScene } from "./StatScene";
import { QuoteScene } from "./QuoteScene";
import { SplitScene } from "./SplitScene";
import { OutroScene } from "./OutroScene";
import { BarChartScene } from "./BarChartScene";
import { LineChartScene } from "./LineChartScene";
import { DonutScene } from "./DonutScene";

// Routes a scene to its matching visual component.
export const SceneRenderer: React.FC<{
  scene: Scene;
  vertical: boolean;
  template: Template;
}> = ({ scene, vertical, template }) => {
  const props = { scene, vertical, template };
  switch (scene.type) {
    case "title":
      return <TitleScene {...props} />;
    case "kinetic":
      return <KineticScene {...props} />;
    case "bullets":
      return <BulletsScene {...props} />;
    case "stat":
      return <StatScene {...props} />;
    case "quote":
      return <QuoteScene {...props} />;
    case "split":
      return <SplitScene {...props} />;
    case "barChart":
      return <BarChartScene {...props} />;
    case "lineChart":
      return <LineChartScene {...props} />;
    case "donut":
      return <DonutScene {...props} />;
    case "outro":
      return <OutroScene {...props} />;
    default:
      return <KineticScene {...props} />;
  }
};
