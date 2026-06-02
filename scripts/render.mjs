#!/usr/bin/env node
// Render a video from a plain text file.
//
// Usage:
//   node scripts/render.mjs <path-to-text> [youtube|reel] [output.mp4]
//
// Examples:
//   node scripts/render.mjs my-script.txt youtube out/my-video.mp4
//   node scripts/render.mjs my-script.txt reel
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [, , file, format = "youtube", output] = process.argv;

if (!file) {
  console.error("Usage: node scripts/render.mjs <text-file> [youtube|reel] [output.mp4]");
  process.exit(1);
}

const comp = format === "reel" ? "Reel" : "YouTube";
const out = output || `out/${format}.mp4`;
const script = readFileSync(file, "utf8");

// Pass the script through --props as JSON so the planner uses your text.
const props = JSON.stringify({ script, format });

// Write props to a temp file to avoid shell-escaping issues with long text.
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "mgvg-"));
const propsFile = join(dir, "props.json");
writeFileSync(propsFile, props, "utf8");

const cmd = `npx remotion render ${comp} ${out} --props="${propsFile}"`;
console.log(`> ${cmd}`);
execSync(cmd, { stdio: "inherit" });
console.log(`\nDone. Saved to ${out}`);
