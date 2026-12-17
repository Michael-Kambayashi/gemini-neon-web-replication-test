export interface OrbitalSpiralOptions {
  /** Uppercase orbital text repeated along each ring. */
  text?: string;
  /** Number of concentric text rings. */
  ringCount?: number;
  /** Innermost ring radius ratio relative to min/max viewport dimension. */
  minRadiusRatio?: number;
  /** Outermost ring radius ratio relative to max viewport dimension. */
  maxRadiusRatio?: number;
  /** Which viewport dimension minRadiusRatio is multiplied against. */
  innerBase?: 'min' | 'max';
}

export interface OrbitalSpiralRenderer {
  /** Pre-bakes the dotted grid backdrop and all concentric ring canvases for (width, height, dpr). */
  rebuild: (width: number, height: number, dpr: number) => void;
  /** Blits pre-baked background + rings using only GPU drawImage calls (zero fillText per frame). */
  draw: (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    viewWidth: number,
    viewHeight: number,
    dpr: number,
    phase: number,
    radialCompression?: number,
    scaleMultiplier?: number,
    innerCutoffR?: number
  ) => void;
  /** Releases all offscreen canvas allocations cleanly. */
  destroy: () => void;
}

interface BakedRing {
  canvas: HTMLCanvasElement;
  radius: number;
  logicalSize: number;
  halfLogical: number;
  speed: number;
  dir: 1 | -1;
}

const DEFAULT_TEXT = 'THE CONTENT ARCHITECTURE ';

/**
 * Deterministic 2D hash in [0, 1) for organic character dropout gaps.
 */
function seededUnit(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Creates a pre-baked offscreen orbital spiral renderer.
 * All glyph rasterization happens once per resize/DPR change in `rebuild()`;
 * `draw()` performs only 1 background blit + N ring `drawImage()` blits.
 */
export function createOrbitalSpiralRenderer(
  options: OrbitalSpiralOptions = {}
): OrbitalSpiralRenderer {
  const {
    text = DEFAULT_TEXT,
    ringCount = 13,
    minRadiusRatio = 0.1,
    maxRadiusRatio = 0.68,
    innerBase = 'min',
  } = options;

  const cleanText = text.length > 0 ? text.toUpperCase() : DEFAULT_TEXT;

  let bgCanvas: HTMLCanvasElement | null = null;
  let rings: BakedRing[] = [];
  let cachedW = 0;
  let cachedH = 0;
  let cachedDpr = 0;
  let disposed = false;
  let fontRefreshPending = false;

  const clearRings = () => {
    for (let i = 0; i < rings.length; i++) {
      rings[i].canvas.width = 0;
      rings[i].canvas.height = 0;
    }
    rings = [];
  };

  const bakeAll = (width: number, height: number, dpr: number) => {
    if (disposed) return;

    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    const bakeDpr = Math.min(Math.max(1, dpr), 1.5);

    cachedW = w;
    cachedH = h;
    cachedDpr = bakeDpr;

    // 1. Pre-bake static #232323 background canvas with subtle 28px dotted orbital grid
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
    }
    bgCanvas.width = Math.max(1, Math.floor(w * bakeDpr));
    bgCanvas.height = Math.max(1, Math.floor(h * bakeDpr));

    const bgCtx = bgCanvas.getContext('2d');
    if (bgCtx) {
      bgCtx.setTransform(bakeDpr, 0, 0, bakeDpr, 0, 0);
      bgCtx.fillStyle = '#232323';
      bgCtx.fillRect(0, 0, w, h);

      const dotGrid = 28;
      bgCtx.fillStyle = 'rgba(241, 238, 231, 0.08)';
      for (let gx = (w % dotGrid) * 0.5; gx < w; gx += dotGrid) {
        for (let gy = (h % dotGrid) * 0.5; gy < h; gy += dotGrid) {
          bgCtx.fillRect(gx - 0.5, gy - 0.5, 1.2, 1.2);
        }
      }
    }

    // 2. Pre-bake each concentric ring onto its own tightly-sized offscreen canvas
    clearRings();

    const minDim = Math.min(w, h);
    const maxDim = Math.max(w, h);
    const minRadius = (innerBase === 'max' ? maxDim : minDim) * minRadiusRatio;
    const maxRadius = maxDim * maxRadiusRatio;
    const count = Math.max(1, ringCount);

    for (let r = 0; r < count; r++) {
      const ratio = count > 1 ? r / (count - 1) : 0;
      const radius = minRadius + ratio * (maxRadius - minRadius);
      const fontSize = Math.max(9.5, Math.min(13.5, 9.5 + ratio * 4));
      const logicalSize = Math.ceil((radius + fontSize + 10) * 2);
      const halfLogical = logicalSize * 0.5;
      const pixelSize = Math.max(1, Math.ceil(logicalSize * bakeDpr));

      const ringCanvas = document.createElement('canvas');
      ringCanvas.width = pixelSize;
      ringCanvas.height = pixelSize;
      const rCtx = ringCanvas.getContext('2d');

      if (rCtx) {
        rCtx.setTransform(bakeDpr, 0, 0, bakeDpr, 0, 0);

        // Faint dotted circular track
        rCtx.strokeStyle = 'rgba(241, 238, 231, 0.14)';
        rCtx.lineWidth = 1;
        rCtx.setLineDash([1.5, 5]);
        rCtx.beginPath();
        rCtx.arc(halfLogical, halfLogical, radius, 0, Math.PI * 2);
        rCtx.stroke();
        rCtx.setLineDash([]);

        // Tangent uppercase characters with natural deterministic dropout gaps
        const circumference = 2 * Math.PI * radius;
        const stepPx = 11.2;
        const charSlots = Math.max(28, Math.floor(circumference / stepPx));

        rCtx.font = `500 ${fontSize.toFixed(2)}px "Geist Mono", ui-monospace, monospace`;
        rCtx.textAlign = 'center';
        rCtx.textBaseline = 'middle';

        const phaseOffset = seededUnit(r, 17.3) * Math.PI * 2;

        for (let i = 0; i < charSlots; i++) {
          const ch = cleanText[i % cleanText.length];
          if (ch === ' ') continue;

          // Natural organic clusters/gaps so the dotted orbital track shows through
          const wave =
            Math.sin(i * 0.31 + phaseOffset) * 0.55 +
            Math.cos(i * 0.13 - r * 1.15) * 0.45;
          const jitter = (seededUnit(i, r) - 0.5) * 0.35;
          if (wave + jitter < -0.22) continue;

          const alphaNorm = Math.max(0, Math.min(1, 0.45 + (wave + 0.22) * 0.55));
          const alpha = 0.78 + alphaNorm * 0.18;
          rCtx.fillStyle = `rgba(241, 238, 231, ${alpha.toFixed(3)})`;

          const angle = (i / charSlots) * Math.PI * 2;
          const x = halfLogical + Math.cos(angle) * radius;
          const y = halfLogical + Math.sin(angle) * radius;
          const rot = angle + Math.PI * 0.5;

          const cos = Math.cos(rot) * bakeDpr;
          const sin = Math.sin(rot) * bakeDpr;
          rCtx.setTransform(cos, sin, -sin, cos, x * bakeDpr, y * bakeDpr);
          rCtx.fillText(ch, 0, 0);
        }
      }

      rings.push({
        canvas: ringCanvas,
        radius,
        logicalSize,
        halfLogical,
        speed: 0.24 + r * 0.055,
        dir: r % 2 === 0 ? 1 : -1,
      });
    }
  };

  // Re-bake once if Geist Mono finishes loading after initial mount
  if (
    typeof document !== 'undefined' &&
    document.fonts &&
    document.fonts.status !== 'loaded'
  ) {
    fontRefreshPending = true;
    document.fonts.ready.then(() => {
      if (disposed || !fontRefreshPending) return;
      fontRefreshPending = false;
      if (cachedW > 0 && cachedH > 0) {
        bakeAll(cachedW, cachedH, cachedDpr);
      }
    });
  }

  const rebuild = (width: number, height: number, dpr: number) => {
    if (disposed) return;
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    const bakeDpr = Math.min(Math.max(1, dpr), 1.5);
    if (bgCanvas && cachedW === w && cachedH === h && cachedDpr === bakeDpr) {
      return;
    }
    bakeAll(w, h, bakeDpr);
  };

  const draw = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    viewWidth: number,
    viewHeight: number,
    dpr: number,
    phase: number,
    radialCompression = 1,
    scaleMultiplier = 1,
    innerCutoffR = 0
  ) => {
    if (disposed) return;
    rebuild(viewWidth, viewHeight, dpr);

    // 1. Blit pre-baked dotted background (1 GPU drawImage)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bgCanvas) {
      ctx.drawImage(bgCanvas, 0, 0, viewWidth, viewHeight);
    }

    // 2. Blit each concentric ring with a single affine transform (0 fillText calls)
    const ringScale = radialCompression * scaleMultiplier;
    if (ringScale <= 0.001) return;

    const scaledDpr = ringScale * dpr;

    for (let r = 0; r < rings.length; r++) {
      const ring = rings[r];
      if (ring.radius * ringScale < innerCutoffR) continue;

      const angle = phase * ring.speed * ring.dir;
      const cos = Math.cos(angle) * scaledDpr;
      const sin = Math.sin(angle) * scaledDpr;

      ctx.setTransform(cos, sin, -sin, cos, cx * dpr, cy * dpr);
      ctx.drawImage(
        ring.canvas,
        -ring.halfLogical,
        -ring.halfLogical,
        ring.logicalSize,
        ring.logicalSize
      );
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const destroy = () => {
    disposed = true;
    fontRefreshPending = false;
    clearRings();
    if (bgCanvas) {
      bgCanvas.width = 0;
      bgCanvas.height = 0;
      bgCanvas = null;
    }
    cachedW = 0;
    cachedH = 0;
    cachedDpr = 0;
  };

  return { rebuild, draw, destroy };
}
