# Asset folders

Drop your downloaded files into the folders below. The app will auto-discover them on next reload.

## Folder structure

```
assets/
├── lottie/      → .json animation files (LottieFiles, etc.)
├── videos/      → .mp4 / .webm / .mov clips (with or without alpha)
├── images/      → .png / .jpg / .webp / .svg static images
├── sounds/      → .mp3 / .wav / .ogg sound effects + music
├── fonts/       → .woff2 / .ttf / .otf font files
└── README.md
```

## Where to drop what

| File type        | Folder         | Used as                                       |
|------------------|----------------|-----------------------------------------------|
| `.json` (Lottie) | `lottie/`      | Animated icons / illustrations in scenes      |
| `.mp4 / .webm`   | `videos/`      | Background loops, transitions, hero clips     |
| `.png` (alpha)   | `images/`      | Logos, decorative overlays, mockup elements   |
| `.svg`           | `images/`      | Crisp vector icons + illustrations            |
| `.mp3 / .wav`    | `sounds/`      | SFX (whoosh, impact, pop) + bg music tracks   |
| `.woff2 / .ttf`  | `fonts/`       | Custom typography                             |

## What works without you doing anything else

After dropping files in the right folders and **hard-refreshing the page** (`Ctrl+Shift+R`):

- **Lottie .json** files → automatically appear in the Templates gallery as new templates, AND get used by the AI video composer
- **Videos** → can be inserted as scene backgrounds in the editor
- **Images** → can be used as overlays in the editor
- **Sounds** → added to the SFX picker (overrides synthesized defaults if same name)
- **Fonts** → available in the font picker on every text-based template

## Tips

- For Lottie files, use the original `.json` from LottieFiles (don't rename — the original name becomes the template name)
- For videos, prefer `.mp4` H.264 for compatibility, or `.webm` with VP9+alpha for transparent overlays
- For sounds, keep them under 200KB if possible (they load on every scene)
- Filenames become user-visible labels (e.g. `phone-charging.json` shows as "phone charging")
