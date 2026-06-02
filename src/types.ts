import type { Palette } from "./theme";
import type { Template } from "./templates";

// The kinds of visually distinct scenes we can render.
export type SceneType =
  | "title"
  | "kinetic"
  | "bullets"
  | "stat"
  | "quote"
  | "split"
  | "barChart"
  | "lineChart"
  | "donut"
  | "outro";

export type ChartDatum = {
  label: string;
  value: number;
};

export type Scene = {
  type: SceneType;
  // Primary text (heading / quote / big word group).
  text: string;
  // Optional secondary text (subtitle / author / label).
  subtitle?: string;
  // For bullets / split scenes.
  items?: string[];
  // For stat scenes: the number to count up to and its label.
  statValue?: number;
  statLabel?: string;
  statSuffix?: string;
  // For chart scenes.
  chartData?: ChartDatum[];
  chartUnit?: string;
  // Duration of this scene in frames (filled in by the planner).
  durationInFrames: number;
  // Palette + a per-scene seed for deterministic variety.
  palette: Palette;
  background: "blobs" | "grid" | "rings" | "particles" | "waves";
  seed: number;
};

export type VideoFormat = "youtube" | "reel";

export type VideoProps = {
  script: string;
  format: VideoFormat;
  template: string;
};

export type { Template };
