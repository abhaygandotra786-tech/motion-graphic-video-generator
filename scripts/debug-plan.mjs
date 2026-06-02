// Quick sanity check of the planner: prints scene types + chart detection.
import { build } from "esbuild";
import { join } from "node:path";

const SCRIPT = `The Future of Creativity. How AI is reshaping the way we tell stories.

Every great idea starts with a single spark.

Here is what makes it powerful:
- No design skills required
- Every scene looks different
- Charts that match your content

Revenue growth over the years:
2021: 12
2022: 28
2023: 47
2024: 76

Where our viewers watch:
Mobile: 64%
Desktop: 26%
Tablet: 10%

Top channels:
YouTube: 120
Instagram: 95
TikTok: 140

90% faster than editing by hand.

"Creativity is intelligence having fun." — Albert Einstein

Start creating today. Your story is waiting.`;

// Output into the project dir so 'remotion' etc. resolve from node_modules.
const file = join(process.cwd(), "out", "_plan-bundle.mjs");
await build({
  entryPoints: ["src/planner.ts"],
  bundle: true,
  format: "esm",
  outfile: file,
  platform: "node",
  external: ["remotion", "react", "react/jsx-runtime"],
});

const { planScenes } = await import("file://" + file.replace(/\\/g, "/"));

for (const tpl of ["corporate", "bold"]) {
  const scenes = planScenes(SCRIPT, tpl);
  let prev = null;
  let repeats = 0;
  console.log(`\n=== template: ${tpl} ===`);
  for (const s of scenes) {
    const chart = s.chartData
      ? ` data=[${s.chartData.map((d) => d.label + ":" + d.value).join(", ")}]`
      : "";
    console.log(
      `${String(s.type).padEnd(10)} bg=${String(s.background).padEnd(9)} pal=${s.palette.name.padEnd(8)} "${s.text.slice(0, 36)}"${chart}`
    );
    if (s.type === prev && s.type !== "title" && s.type !== "outro") repeats++;
    prev = s.type;
  }
  console.log(`Scenes: ${scenes.length} | consecutive-type repeats: ${repeats}`);
}
