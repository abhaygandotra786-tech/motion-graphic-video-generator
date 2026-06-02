# Motion Graphic Video Generator

Turn plain text into animated motion-graphics videos for **YouTube** (landscape)
and **Reels / Shorts / TikTok** (vertical). Built with [Remotion](https://remotion.dev).

Each scene is visually distinct — different layout, animation, color palette and
background — so a single script becomes a varied, good-looking video up to 3 minutes long.

## Setup after cloning

```bash
npm install
node scripts/fetch-fonts.mjs      # downloads font files to public/fonts/
node scripts/inline-fonts.mjs     # generates src/fonts-data.ts (embedded fonts)
npm run serve                      # starts the web app on http://localhost:3002
```

> `src/fonts-data.ts` is not committed (it's 4.5 MB of base64 font data). Run `inline-fonts.mjs` once after cloning.

## Quick start

```bash
npm install        # already done
npm run dev        # opens Remotion Studio to preview + edit live
```

In the Studio you'll see two compositions:

- **YouTube** — 1920×1080
- **Reel** — 1080×1920

Select either, then edit the `script` prop in the right-hand panel to see your
text turn into a video instantly.

## Web app (generate + download in the browser)

Start the local web server on port 3002:

```bash
npm run serve
```

Then open **http://localhost:3002**. From there you can:

- Type a script and pick **YouTube** or **Reel**
- Click **Generate video** to render on demand (the first render bundles the
  project and takes a bit longer; later renders are fast)
- Preview the result inline and **Download** it
- See and download every previously rendered video

Videos are saved to the `out/` folder. The server binds to `localhost` only,
so it is not exposed to your network. It has no authentication by design — it is
meant for local use. Don't expose it to the public internet as-is.

## Render to a video file (CLI)

```bash
npm run build:youtube       # -> out/youtube.mp4
npm run build:reel          # -> out/reel.mp4
```

Render from your own text file:

```bash
node scripts/render.mjs my-script.txt youtube out/my-video.mp4
node scripts/render.mjs my-script.txt reel
```

## How to write a script

The planner reads plain text and chooses a fitting scene type for each block.
Formatting hints it understands:

| You write | You get |
|-----------|---------|
| Blank line between paragraphs | A new scene |
| First paragraph | Animated **title** scene |
| Last paragraph | **Outro** scene with a call-to-action chip |
| Lines starting with `-` | Animated numbered **bullet list** |
| A line starting with a number, e.g. `90% faster` | Big **counter** that counts up |
| `"A quote here" — Author` | Centered **quote** scene |
| Everything else | Rotates through kinetic typography / split-screen layouts |

Consecutive scenes never use the same layout, and palettes cycle automatically
so the video always feels varied.

Scene length scales with reading time, and the whole video is automatically
capped at 3 minutes.

## Scene types

- **Title** — bold headline, growing accent line, subtitle
- **Kinetic** — words pop in one by one over drifting particles
- **Bullets** — numbered list sliding in over a perspective grid
- **Stat** — giant number counting up inside pulsing rings
- **Quote** — large centered quote with oversized quotation mark
- **Split** — two-panel layout (stacks vertically on Reels)
- **Outro** — closing headline with a gradient call-to-action chip

## Project structure

```
src/
  index.ts            Remotion entry point
  Root.tsx            Registers the YouTube + Reel compositions
  MotionVideo.tsx     Lays scenes out as sequences
  planner.ts          Text -> scenes (the "AI" director)
  theme.ts            Color palettes
  anim.ts             Shared animation helpers
  font.ts             Font stack
  components/
    Background.tsx    Animated gradient + decorative variants
  scenes/             One component per distinct scene type
scripts/
  render.mjs          Render any .txt file from the CLI
```

## Customizing

- **Colors**: edit `src/theme.ts` to add or change palettes.
- **Fonts**: swap the stack in `src/font.ts`, or install `@remotion/google-fonts`.
- **Timing / pacing**: tweak the duration math in `src/planner.ts`.
- **New scene types**: add a component in `src/scenes/`, register it in
  `SceneRenderer.tsx`, and reference it from the planner's `pickType`.
