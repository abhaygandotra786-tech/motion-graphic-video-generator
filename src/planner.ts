import { getFamily, type Palette } from "./theme";
import { getTemplate, type Template } from "./templates";
import type { Scene, SceneType, ChartDatum } from "./types";

export const FPS = 30;
const MAX_DURATION_FRAMES = 180 * FPS; // hard cap: 3 minutes

// A tiny deterministic PRNG so a given script always renders the same way.
const makeRng = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const hashString = (str: string): number => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

// Split a raw script into logical blocks. Blank lines separate blocks,
// otherwise we fall back to sentence splitting so a single paragraph
// still becomes multiple scenes.
const splitIntoBlocks = (script: string): string[] => {
  const trimmed = script.trim();
  if (!trimmed) return [];

  const byBlankLine = trimmed
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const blocks: string[] = [];
  for (const block of byBlankLine) {
    const isList = /(^|\n)\s*[-*•]/.test(block);
    if (isList || block.includes("\n")) {
      blocks.push(block);
      continue;
    }
    const sentences = block
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (let i = 0; i < sentences.length; i += 2) {
      blocks.push(sentences.slice(i, i + 2).join(" "));
    }
  }
  return blocks;
};

const countWords = (text: string): number =>
  text.split(/\s+/).filter(Boolean).length;

const extractItems = (block: string): string[] | null => {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const bulletLines = lines.filter((l) => /^[-*•]\s+/.test(l));
  if (bulletLines.length >= 2) {
    return bulletLines.map((l) => l.replace(/^[-*•]\s+/, "").trim());
  }
  return null;
};

// Pull "label value" pairs out of a block for charts. Handles:
//   - Sales: 120
//   - 2021 - 45%
//   - Mobile 60, Desktop 30, Tablet 10
const extractChartData = (block: string): ChartDatum[] | null => {
  const data: ChartDatum[] = [];

  const lines = block
    .split("\n")
    .map((l) => l.replace(/^[-*•]\s+/, "").trim())
    .filter(Boolean);

  // Line-per-datum form: "Label: 42" or "Label - 42" or "Label 42%"
  for (const line of lines) {
    const m = line.match(
      /^(.+?)[\s:–—-]+\$?(\d[\d,]*\.?\d*)\s*([%kKmMxX+]?)\s*$/
    );
    if (m) {
      const label = m[1].replace(/[:–—-]+$/, "").trim();
      const value = parseFloat(m[2].replace(/,/g, ""));
      if (label && !Number.isNaN(value) && label.length <= 24) {
        data.push({ label, value });
      }
    }
  }
  if (data.length >= 2) return data.slice(0, 6);

  // Inline comma form on a single line: "Mobile 60, Desktop 30, Tablet 10"
  if (lines.length === 1) {
    const parts = lines[0].split(/[,;]/).map((p) => p.trim());
    const inline: ChartDatum[] = [];
    for (const part of parts) {
      const m = part.match(/^(.+?)\s+\$?(\d[\d,]*\.?\d*)\s*([%kKmMxX+]?)$/);
      if (m) {
        const value = parseFloat(m[2].replace(/,/g, ""));
        if (!Number.isNaN(value)) {
          inline.push({ label: m[1].trim(), value });
        }
      }
    }
    if (inline.length >= 2) return inline.slice(0, 6);
  }

  return null;
};

// Decide which chart fits the data + wording best.
const pickChartType = (
  block: string,
  data: ChartDatum[]
): "barChart" | "lineChart" | "donut" => {
  const lower = block.toLowerCase();
  const sum = data.reduce((s, d) => s + d.value, 0);
  const looksLikePercents =
    /%/.test(block) && sum >= 90 && sum <= 110 && data.length <= 5;
  const labelsAreSequential = data.every((d) =>
    /^(19|20)\d\d$|^q[1-4]$|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(
      d.label.trim()
    )
  );

  if (/\b(trend|over time|growth|grew|timeline|history|year)\b/.test(lower))
    return "lineChart";
  if (labelsAreSequential) return "lineChart";
  if (
    looksLikePercents ||
    /\b(share|split|breakdown|distribution|percent|proportion|of total)\b/.test(
      lower
    )
  )
    return "donut";
  return "barChart";
};

const extractStat = (
  block: string
): { value: number; suffix: string; label: string } | null => {
  const match = block.match(/^([$€£]?)(\d[\d,]*\.?\d*)\s*([%xX×+]?)/);
  if (!match) return null;
  const raw = match[2].replace(/,/g, "");
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return null;
  if (value < 2 && !match[3] && !match[1]) return null;
  const suffix = (match[1] || "") + (match[3] || "");
  const label = block.slice(match[0].length).trim() || block.trim();
  return { value, suffix, label };
};

const isQuote = (block: string): boolean => {
  const t = block.trim();
  return (
    (t.startsWith('"') && t.includes('"', 1)) ||
    t.startsWith("\u201c") ||
    /\u2014\s*\w/.test(t)
  );
};

// Choose a non-content "filler" layout for prose blocks that have no list,
// stat, quote or chart data. These layouts work with arbitrary text. We avoid
// repeating the previous type so consecutive prose scenes look different.
const pickFillerType = (
  prev: SceneType | null,
  rng: () => number
): SceneType => {
  const pool: SceneType[] = ["kinetic", "split"];
  const candidates = pool.filter((t) => t !== prev);
  const choices = candidates.length ? candidates : pool;
  return choices[Math.floor(rng() * choices.length)];
};

// Build the full scene list from a script + chosen template.
export const planScenes = (script: string, templateId?: string): Scene[] => {
  const template: Template = getTemplate(templateId);
  const family: Palette[] = getFamily(template.family);
  const blocks = splitIntoBlocks(script);

  const seed = hashString(script + template.id) || 1;
  const rng = makeRng(seed);

  if (blocks.length === 0) {
    return [
      {
        type: "title",
        text: "Your text goes here",
        subtitle: "Type a script to generate a video",
        durationInFrames: 3 * FPS,
        palette: family[0],
        background: template.backgrounds[0],
        seed: 1,
      },
    ];
  }

  const scenes: Scene[] = [];
  let prevType: SceneType | null = null;
  let prevBg: Scene["background"] | null = null;
  const paletteOffset = seed % family.length;
  let bgRotation = seed % template.backgrounds.length;

  blocks.forEach((block, i) => {
    const isFirst = i === 0;
    const isLast = i === blocks.length - 1;

    const items = extractItems(block);
    const chart = extractChartData(block);
    const stat = extractStat(block);

    let type: SceneType;
    let isContentDriven = true;
    if (isFirst) {
      type = "title";
    } else if (isLast) {
      type = "outro";
    } else if (chart) {
      type = pickChartType(block, chart);
    } else if (items) {
      type = "bullets";
    } else if (stat) {
      type = "stat";
    } else if (isQuote(block)) {
      type = "quote";
    } else {
      type = pickFillerType(prevType, rng);
      isContentDriven = false;
    }

    // Only re-roll when the duplicate is a filler layout. Content-driven types
    // (charts, bullets, stats, quotes) always reflect the text, so we keep them
    // even if the previous scene happened to share the type.
    if (!isContentDriven && type === prevType) {
      type = pickFillerType(prevType, rng);
    }
    prevType = type;

    // Pick a background that differs from the previous scene.
    let background = template.backgrounds[bgRotation % template.backgrounds.length];
    if (background === prevBg && template.backgrounds.length > 1) {
      bgRotation++;
      background = template.backgrounds[bgRotation % template.backgrounds.length];
    }
    bgRotation++;
    prevBg = background;

    // Duration scales with reading time; charts get a little extra to animate.
    const words = countWords(block);
    let seconds = Math.min(9, Math.max(2.4, words / 2.2 + 1.2));
    if (type === "barChart" || type === "lineChart" || type === "donut") {
      seconds = Math.max(seconds, 4.5);
    }
    const durationInFrames = Math.round(seconds * FPS);

    const palette = family[(paletteOffset + i) % family.length];

    const scene: Scene = {
      type,
      text: block.replace(/^[-*•]\s+/gm, "").trim(),
      durationInFrames,
      palette,
      background,
      seed: hashString(block) + i + 1,
      items: items ?? undefined,
    };

    if ((type === "barChart" || type === "lineChart" || type === "donut") && chart) {
      scene.chartData = chart;
      if (/%/.test(block)) scene.chartUnit = "%";
      // Use the leading sentence (without the data lines) as the heading.
      const firstLine = block.split("\n")[0].trim();
      const headingMatch = firstLine.match(/^[^:0-9]+/);
      scene.text =
        (headingMatch && headingMatch[0].trim().length > 3
          ? headingMatch[0].trim()
          : "By the numbers");
    }

    if (type === "stat" && stat) {
      scene.statValue = stat.value;
      scene.statLabel = stat.label;
      scene.statSuffix = stat.suffix;
    }

    if (type === "title" || type === "outro") {
      const sentences = block.split(/(?<=[.!?])\s+/);
      if (sentences.length > 1) {
        scene.text = sentences[0].trim();
        scene.subtitle = sentences.slice(1).join(" ").trim();
      }
    }

    if (type === "quote") {
      const dashSplit = block.split(/\s[\u2014-]\s/);
      if (dashSplit.length > 1) {
        scene.text = dashSplit[0].replace(/^["\u201c]|["\u201d]$/g, "").trim();
        scene.subtitle = dashSplit[1].trim();
      } else {
        scene.text = block.replace(/^["\u201c]|["\u201d]$/g, "").trim();
      }
    }

    scenes.push(scene);
  });

  // Enforce the 3-minute hard cap by trimming durations proportionally.
  const total = scenes.reduce((s, sc) => s + sc.durationInFrames, 0);
  if (total > MAX_DURATION_FRAMES) {
    const ratio = MAX_DURATION_FRAMES / total;
    scenes.forEach((sc) => {
      sc.durationInFrames = Math.max(
        Math.round(1.5 * FPS),
        Math.floor(sc.durationInFrames * ratio)
      );
    });
  }

  return scenes;
};

export const totalDuration = (scenes: Scene[]): number =>
  scenes.reduce((sum, s) => sum + s.durationInFrames, 0);
