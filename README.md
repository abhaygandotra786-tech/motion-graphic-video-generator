# Swishly — AI Motion Graphics Generator

A browser-based motion graphics generator inspired by Swishy.ai, Hera.video, and AutoAE.online.
Type a prompt, get an animated motion-graphic reel composed from a library of video clips,
templates, Lottie animations, and 3D scenes — with synthesized sound effects and music.

## Features

- **Text-to-video generation** — describe an idea, get a multi-scene reel
- **4 variations** per prompt (Hera-style pick-your-favorite)
- **30+ hand-coded templates** (kinetic type, charts, 3D scenes, phone mockups, etc.)
- **Asset Reel composer** — sequences your motion-graphic clips with varied per-scene typography
- **8 text style presets** — Anton, Bebas Neue, Cormorant, Playfair, Dancing Script, Caveat, JetBrains Mono, Inter
- **Green-screen removal** via SVG chroma-key filter
- **Three.js 3D scenes** — glass podiums, particle tunnels, holographic spheres
- **Lottie support** — drop `.json` files in `assets/lottie/`
- **Web Audio engine** — synthesized SFX + ambient music (no licensing)
- **Gemini AI integration** — real prompt understanding with caching + queue
- **Editor** — live preview, properties panel, AI chat, brand kit, export

## Run locally

```bash
npx http-server -p 5500 -c-1
```

Then open http://127.0.0.1:5500

## Project structure

```
├── index.html              App shell
├── css/                    Styles (base, app, editor)
├── js/
│   ├── templates.js        Template registry (35+ templates)
│   ├── video-maker.js      Multi-scene composer + asset matching
│   ├── three-engine.js     Three.js runtime
│   ├── three-templates.js  8 premium 3D templates
│   ├── generator.js        Procedural fallback generator
│   ├── llm.js              Gemini integration (cache + queue + Groq fallback)
│   ├── variations.js       4-variation modal
│   ├── chroma-key.js       Green-screen removal
│   ├── audio.js            Web Audio SFX + music
│   ├── animations.js       Reusable text animations + transitions
│   ├── asset-loader.js     Loads /assets manifest
│   ├── lottie-templates.js Lottie support
│   ├── brand.js            Brand kit
│   ├── storage.js          LocalStorage projects
│   ├── ai.js               Local heuristic AI (fallback)
│   ├── editor.js           Editor controller
│   └── app.js              Routing + gallery
└── assets/
    ├── videos/             Motion graphic clips
    ├── transitions/        Glitch/strobe transition clips
    ├── fonts/              Custom fonts
    ├── sounds/             SFX + music
    ├── images/             PNG overlays
    ├── reels/              Reference reels
    └── manifest.json       Asset index (run _build_manifest.js to regenerate)
```

## Regenerate asset manifest

After adding/removing files in `assets/`:

```bash
cd assets
node _build_manifest.js
```
