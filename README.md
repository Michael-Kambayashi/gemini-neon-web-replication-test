# Content Architecture Clone — Gemini Neon Replication Test

> [!NOTE]
> **Experimental Replication Test — Not a Portfolio or Product**  
> This repository is a **test of the Gemini Neon model's website replication, motion engineering, and design-loop capabilities**. It is **not** an actual portfolio, agency site, or commercial product.  
> All visual direction, copy concepts, and reference interactions are studied from [contentarchitecture.dev](https://www.contentarchitecture.dev/) solely for technical learning and UI replication practice.

---

## What Was Built

A Vite + React + TypeScript recreation studying the visual craft, scroll choreography, and procedural `<canvas>` systems of the reference site:

- **Pre-Baked GPU Ring-Blitting (`src/utils/orbitalSpiral.ts`)**: Eliminates Skia rotated-text glyph-cache misses by pre-baking 13 concentric text rings onto offscreen canvases and blitting via 14 `ctx.drawImage()` calls per frame (`< 0.4ms/frame`).
- **Scroll-Choreographed Dive-In Portal (`src/components/HeroSection.tsx`)**: Interactive `CLICK & HOLD` spiral compression + `250vh` sticky scroll expansion (`clip-path: inset()` -> `scale(3.2)` + circular portal reveal).
- **Thermal-Printer Scroll-Scrubbed ASCII Receipt (`src/components/HoursBreakdownSection.tsx`)**: Scroll-driven `ESTIMATE / NEVER QUOTED` receipt unrolling with single-row active inversion and giant `OdometerNumber` drum (`~00` -> `~40`).
- **Offscreen-Cached 3D SDF Glyph Field (`src/components/FeaturesSection.tsx`)**: Two-layer offscreen background cache + bounding-box 3D glyph sculpture morphing across 3 forms with radial glitch shockwaves on click.
- **FAQ-to-Eye Resurface Iris (`src/components/FaqSection.tsx`, `src/components/PreFooterEyeSection.tsx`)**: Sticky `"Before you buy"` rail, dark pixel-block curtain, and `195vh` sticky Resurface Iris expanding from an `8px` pinhole dot to `370px`.
- **Live Viewport Wireframe Mini-Screen (`src/components/ScrollMinimap.tsx`)**: `112×63` `<canvas>` mirroring `[data-minimap]` DOM elements in real time with a CSS scanline sweep.
- **Interactive Repo IDE, Showcase ASCII Halftones & Ticket Card (`RepoIdeSection.tsx`, `ShowcaseSection.tsx`, `PricingSection.tsx`, `ReadmeDrawer.tsx`, `ReelModal.tsx`)**.

## Technical Replication Playbook

- **PDF Monograph**: [`docs/content-architecture-design-techniques.pdf`](./docs/content-architecture-design-techniques.pdf)
- **HTML Source**: [`docs/guide.html`](./docs/guide.html)

Documents the design tokens, CSS mask/checkerboard recipes, GPU canvas engines, scroll choreography, AI design-loop workflows, and an architecture blueprint for building a local Wix-style 3D/transition visual editor.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
