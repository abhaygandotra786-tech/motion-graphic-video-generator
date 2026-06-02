// Color palettes grouped into families. Templates pick a family so every
// video has a cohesive look, while scenes rotate through the palettes inside
// that family for per-scene variety.

export type Palette = {
  name: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  accent2: string;
  text: string;
  textDim: string;
};

export const FAMILIES: Record<string, Palette[]> = {
  vibrant: [
    {
      name: "midnight",
      bgFrom: "#0f0c29",
      bgTo: "#302b63",
      accent: "#7f5af0",
      accent2: "#2cb67d",
      text: "#fffffe",
      textDim: "#a9b4c9",
    },
    {
      name: "grape",
      bgFrom: "#41295a",
      bgTo: "#2f0743",
      accent: "#e056fd",
      accent2: "#686de0",
      text: "#ffffff",
      textDim: "#cdbce6",
    },
    {
      name: "ocean",
      bgFrom: "#0b486b",
      bgTo: "#0f2027",
      accent: "#00d2ff",
      accent2: "#3a7bd5",
      text: "#ffffff",
      textDim: "#aacbdb",
    },
  ],
  warm: [
    {
      name: "sunset",
      bgFrom: "#2b1055",
      bgTo: "#7597de",
      accent: "#ff8e3c",
      accent2: "#ff5470",
      text: "#fffffe",
      textDim: "#e3e9f5",
    },
    {
      name: "ember",
      bgFrom: "#1a1a2e",
      bgTo: "#3d1635",
      accent: "#e94560",
      accent2: "#ffbd69",
      text: "#ffffff",
      textDim: "#d7b8c4",
    },
    {
      name: "coral",
      bgFrom: "#2d0b1a",
      bgTo: "#7a1f3d",
      accent: "#ff6b6b",
      accent2: "#ffd93d",
      text: "#ffffff",
      textDim: "#f0c4cc",
    },
  ],
  cool: [
    {
      name: "forest",
      bgFrom: "#093028",
      bgTo: "#1d4d3e",
      accent: "#a8e063",
      accent2: "#56ab2f",
      text: "#ffffff",
      textDim: "#c4e0c0",
    },
    {
      name: "arctic",
      bgFrom: "#0a2540",
      bgTo: "#13315c",
      accent: "#4cc9f0",
      accent2: "#4361ee",
      text: "#ffffff",
      textDim: "#aac4dd",
    },
    {
      name: "teal",
      bgFrom: "#042f2e",
      bgTo: "#0b6157",
      accent: "#2dd4bf",
      accent2: "#5eead4",
      text: "#ffffff",
      textDim: "#a7d8d0",
    },
  ],
  mono: [
    {
      name: "ink",
      bgFrom: "#0a0a0a",
      bgTo: "#1f1f1f",
      accent: "#f5d020",
      accent2: "#f53803",
      text: "#ffffff",
      textDim: "#9a9a9a",
    },
    {
      name: "slate",
      bgFrom: "#0f172a",
      bgTo: "#1e293b",
      accent: "#38bdf8",
      accent2: "#818cf8",
      text: "#f8fafc",
      textDim: "#94a3b8",
    },
    {
      name: "charcoal",
      bgFrom: "#18181b",
      bgTo: "#27272a",
      accent: "#fafafa",
      accent2: "#a1a1aa",
      text: "#ffffff",
      textDim: "#a1a1aa",
    },
  ],
  pastelDark: [
    {
      name: "plum",
      bgFrom: "#1e1b2e",
      bgTo: "#2d2640",
      accent: "#c084fc",
      accent2: "#f0abfc",
      text: "#faf5ff",
      textDim: "#c4b5d4",
    },
    {
      name: "rose",
      bgFrom: "#2a1721",
      bgTo: "#3f1d2e",
      accent: "#fb7185",
      accent2: "#fda4af",
      text: "#fff1f2",
      textDim: "#d8b4be",
    },
    {
      name: "sky",
      bgFrom: "#11212d",
      bgTo: "#1c3b4d",
      accent: "#7dd3fc",
      accent2: "#a5b4fc",
      text: "#f0f9ff",
      textDim: "#a8c5d6",
    },
  ],
};

export const getFamily = (name: string): Palette[] =>
  FAMILIES[name] ?? FAMILIES.vibrant;
