# greyscale it.

A tactile, browser-native pixel & greyscale dithering lab built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **`gifenc`**.

## Features

- **7 Custom Greyscale Pixel Aesthetics:**
  - `ATK-84` — Atkinson '84 (1-bit error diffusion)
  - `DMG-ASH` — Pocket Matrix (4-tone LCD + pixel grid)
  - `RISO-4X` — Bayer Risograph (4×4 ordered halftone)
  - `CRNK-1B` — Crank 1-Bit (punchy 2×2 kinetic silhouette)
  - `CRT-TV` — Trinitron Mono (8-tone scanline phosphor)
  - `GLYPH-8` — Teletext Glyph (micro-character pixel blocks)
  - `HP5-400` — Silver Halide (10-tone 35mm mosaic)
- **Photos, Animated GIFs & Short Clips (1s–10s):** Real-time Canvas 2D pixel processing with an interactive **10s Tape Loop Window** trimmer for longer videos.
- **Interactive Compare & Contact Sheet:** Drag the `RAW | PX` split slider live and preview all 7 looks simultaneously on the Darkroom Contact Sheet.
- **Zero-Server Exports:** Export crisp `.png` stills, `.gif` animations, or `.webm` pixel loops directly in the browser.
