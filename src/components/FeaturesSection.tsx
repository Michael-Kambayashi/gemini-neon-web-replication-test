import { useEffect, useRef } from 'react';
import { FEATURES_LIST } from '../data/siteData';
import { attachCanvasLoop } from '../utils/canvasSetup';
import { PixelSeam } from './PixelSeam';
import { SplitLine } from './SplitLine';

const BG_COPY =
  'EVERY DECISION ALREADY MADE · SCHEMA AS A SYSTEM · THE HARD FIELDS ALREADY BUILT · A LINK FIELD THAT HANDLES EVERYTHING · ONE MEDIA FIELD ONE SHAPE · A PAGE BUILDER WITH GUARDRAILS · FETCH LAYER SOLVED · WEBHOOKS INVALIDATE ON PUBLISH · DRAFT MODE WIRED IN · A STUDIO EDITORS ACTUALLY USE · SEO DONE NOT DEFERRED · AGENT NATIVE NO DRIFT · WIRED UP NOT JUST CLONED · ';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·+/:';

const DIM_SHADES = ['#282828', '#2b2b2b', '#2e2e2e', '#313131'];

const WHITE_ALPHAS = [
  'rgba(241, 238, 231, 0.16)',
  'rgba(241, 238, 231, 0.25)',
  'rgba(241, 238, 231, 0.34)',
  'rgba(241, 238, 231, 0.44)',
  'rgba(241, 238, 231, 0.54)',
  'rgba(241, 238, 231, 0.64)',
  'rgba(241, 238, 231, 0.74)',
  'rgba(241, 238, 231, 0.84)',
  'rgba(241, 238, 231, 0.92)',
  'rgba(241, 238, 231, 0.98)',
];

const CELL_W = 10;
const CELL_H = 14;

interface ShapeSample {
  lum: number;
  mask: boolean;
}

function evalSculptedShape(
  shapeIdx: number,
  nx: number,
  ny: number,
  t: number
): ShapeSample {
  const r = Math.hypot(nx, ny);
  const a = Math.atan2(ny, nx);

  if (shapeIdx === 0) {
    // Organic Crescent / Torus Wave with hollow dark center cavity
    const wave =
      0.07 * Math.sin(a * 3 + t * 1.1) + 0.04 * Math.cos(a * 2 - t * 0.8);
    const rInner = 0.36 + wave * 0.55;
    const rOuter = 0.96 + wave;

    if (r < rInner) {
      return { lum: 0, mask: true };
    }
    if (r > rOuter) {
      return { lum: 0, mask: false };
    }

    const u = ((r - rInner) / Math.max(0.05, rOuter - rInner)) * 2 - 1;
    const nz = Math.sqrt(Math.max(0, 1 - u * u));
    const dot = Math.max(
      0,
      Math.cos(a) * u * 0.62 - Math.sin(a) * u * 0.54 + nz * 0.56
    );
    const crescent =
      0.42 + 0.58 * Math.max(0, Math.cos(a - 0.6 - Math.sin(t * 0.5) * 0.18));
    const lum = Math.min(1, (0.16 + dot * 0.84) * crescent + nz * 0.14);
    return { lum, mask: false };
  }

  if (shapeIdx === 1) {
    // Twisted Sculptural Ribbon / Mobius Ring
    const rot = t * 0.25;
    const cR = Math.cos(rot);
    const sR = Math.sin(rot);
    const rx = nx * cR - ny * sR;
    const ry = nx * sR + ny * cR;
    const ang = Math.atan2(ry, rx);

    if (r < 0.26) {
      return { lum: 0, mask: true };
    }

    const strandA = 0.62 + 0.25 * Math.sin(ang * 2 + t * 0.85);
    const strandB = 0.62 - 0.25 * Math.sin(ang * 2 + t * 0.85);
    const band = 0.19;
    const dA = Math.abs(r - strandA) / band;
    const dB = Math.abs(r - strandB) / band;
    const d = Math.min(dA, dB);

    if (d >= 1) {
      return { lum: 0, mask: r < 0.34 };
    }

    const nz = Math.sqrt(Math.max(0, 1 - d * d));
    const frontFactor =
      (dA < dB ? 1 : -1) * Math.cos(ang * 2 + t * 0.85) * 0.18;
    const keyLight = Math.max(0, rx * 0.45 - ry * 0.52 + nz * 0.72);
    const lum = Math.min(1, 0.22 + nz * 0.54 + keyLight * 0.28 + frontFactor);
    return { lum, mask: false };
  }

  // Shape 2: Tilted 3D Sphere with Glowing Meridian & Rim Shading
  const radius = 0.94;
  if (r > radius) {
    return { lum: 0, mask: false };
  }
  if (r < 0.22) {
    return { lum: 0, mask: true };
  }

  const sx = nx / radius;
  const sy = ny / radius;
  const sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));

  const yaw = t * 0.55;
  const cy = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const rx = sx * cy + sz * syaw;
  const rz0 = -sx * syaw + sz * cy;

  const pitch = 0.42;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const ry = sy * cp - rz0 * sp;
  const rz = sy * sp + rz0 * cp;

  const lon = Math.atan2(rz, rx);
  const lat = Math.asin(Math.max(-1, Math.min(1, ry)));
  const meridian = Math.pow(Math.max(0, Math.cos(lon * 6)), 10);
  const parallel = Math.pow(Math.max(0, Math.cos(lat * 6)), 10);
  const gridGlow = Math.max(meridian, parallel);

  const rim = Math.pow(1 - sz, 2.1);
  const diff = Math.max(0, sx * 0.55 - sy * 0.5 + sz * 0.66);
  const lum = Math.min(1, 0.14 + diff * 0.42 + rim * 0.46 + gridGlow * 0.54);
  return { lum, mask: false };
}

export function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    pointerX: 0.68,
    pointerY: 0.52,
    smoothCursorX: -1,
    smoothCursorY: -1,
    hovered: false,
    fromShape: 0,
    toShape: 0,
    morphStartMs: -10000,
    shockX: 0.68,
    shockY: 0.52,
    shockStartMs: -10000,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Offscreen Cache Layer for dense dim monospace grid
    const bgCache = document.createElement('canvas');
    const bgCtx = bgCache.getContext('2d');
    let cachedW = 0;
    let cachedH = 0;
    let cachedDpr = 0;

    const rebuildBgCache = (width: number, height: number, dpr: number) => {
      if (!bgCtx) return;
      if (cachedW === width && cachedH === height && cachedDpr === dpr) return;
      cachedW = width;
      cachedH = height;
      cachedDpr = dpr;

      bgCache.width = Math.max(1, Math.floor(width * dpr));
      bgCache.height = Math.max(1, Math.floor(height * dpr));
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgCtx.fillStyle = '#191919';
      bgCtx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / CELL_W);
      const rows = Math.ceil(height / CELL_H);

      bgCtx.font = '9.5px "Geist Mono", monospace';
      bgCtx.textAlign = 'center';
      bgCtx.textBaseline = 'middle';

      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H + CELL_H * 0.5;
        const rowOffset = r * 17;
        for (let c = 0; c < cols; c++) {
          const ch = BG_COPY[(c + rowOffset) % BG_COPY.length];
          if (ch === ' ') continue;
          const shadeIdx = (c * 3 + r * 5) & 3;
          bgCtx.fillStyle = DIM_SHADES[shadeIdx];
          bgCtx.fillText(ch, c * CELL_W + CELL_W * 0.5, y);
        }
      }
    };

    return attachCanvasLoop(
      canvas,
      (ctx, { width, height, dpr }, timeMs) => {
        rebuildBgCache(width, height, dpr);

        // 1. Blit pre-rendered dim monospace matrix in 1 call
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(bgCache, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const st = stateRef.current;
        const t = timeMs * 0.001;
        const isDesktop = width >= 900;

        const cx = isDesktop ? width * 0.68 : width * 0.58;
        const cy = height * 0.52;
        const R = Math.min(width, height) * 0.34;

        // Morph easing (0.75s)
        const morphAge = (timeMs - st.morphStartMs) * 0.001;
        const rawMorph = Math.max(0, Math.min(1, morphAge / 0.75));
        const morphEased =
          rawMorph < 0.5
            ? 4 * rawMorph * rawMorph * rawMorph
            : 1 - Math.pow(-2 * rawMorph + 2, 3) / 2;
        const isMorphing = st.fromShape !== st.toShape && rawMorph < 1;

        // Click shockwave (0 -> maxDim over 0.85s)
        const shockAge = (timeMs - st.shockStartMs) * 0.001;
        const shockDuration = 0.85;
        const shockActive = shockAge >= 0 && shockAge < shockDuration;
        const maxDim = Math.hypot(width, height);
        const shockX = st.shockX * width;
        const shockY = st.shockY * height;
        const shockRadius = (shockAge / shockDuration) * maxDim;
        const shockFade = shockActive ? 1 - shockAge / shockDuration : 0;

        const cols = Math.ceil(width / CELL_W);
        const rows = Math.ceil(height / CELL_H);

        ctx.font = '9.5px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 2. Bounded loop over the 3D sculpted shape bounding box ONLY
        const boxPad = R * 1.12;
        const minC = Math.max(0, Math.floor((cx - boxPad) / CELL_W));
        const maxC = Math.min(cols - 1, Math.ceil((cx + boxPad) / CELL_W));
        const minR = Math.max(0, Math.floor((cy - boxPad) / CELL_H));
        const maxR = Math.min(rows - 1, Math.ceil((cy + boxPad) / CELL_H));

        for (let r = minR; r <= maxR; r++) {
          const y = r * CELL_H + CELL_H * 0.5;
          const ny = (y - cy) / R;
          const rowOffset = r * 17;

          for (let c = minC; c <= maxC; c++) {
            const x = c * CELL_W + CELL_W * 0.5;
            const nx = (x - cx) / R;

            let sample: ShapeSample;
            if (isMorphing) {
              const a = evalSculptedShape(st.fromShape, nx, ny, t);
              const b = evalSculptedShape(st.toShape, nx, ny, t);
              const lum = a.lum * (1 - morphEased) + b.lum * morphEased;
              const mask =
                (morphEased < 0.5 ? a.mask : b.mask) && lum < 0.08;
              sample = { lum, mask };
            } else {
              sample = evalSculptedShape(st.toShape, nx, ny, t);
            }

            if (sample.mask) {
              ctx.fillStyle = '#191919';
              ctx.fillRect(c * CELL_W, r * CELL_H, CELL_W, CELL_H);
              continue;
            }

            if (sample.lum <= 0.06) continue;

            // Mask dim glyph beneath before painting crisp sculpted glyph
            ctx.fillStyle = '#191919';
            ctx.fillRect(c * CELL_W, r * CELL_H, CELL_W, CELL_H);

            const ch = BG_COPY[(c + rowOffset) % BG_COPY.length];
            const drawChar = ch === ' ' ? '·' : ch;
            const alphaIdx = Math.min(
              WHITE_ALPHAS.length - 1,
              Math.floor(sample.lum * (WHITE_ALPHAS.length - 1))
            );
            ctx.fillStyle = WHITE_ALPHAS[alphaIdx];
            ctx.fillText(drawChar, x, y);
          }
        }

        // 3. Bounded shockwave ring pass (only when active)
        if (shockActive) {
          const bandHalf = 42;
          const rOuter = shockRadius + bandHalf;
          const rInner = Math.max(0, shockRadius - bandHalf);
          const sMinC = Math.max(0, Math.floor((shockX - rOuter) / CELL_W));
          const sMaxC = Math.min(cols - 1, Math.ceil((shockX + rOuter) / CELL_W));
          const sMinR = Math.max(0, Math.floor((shockY - rOuter) / CELL_H));
          const sMaxR = Math.min(rows - 1, Math.ceil((shockY + rOuter) / CELL_H));
          const scrambleTick = Math.floor(shockAge * 26);

          for (let r = sMinR; r <= sMaxR; r++) {
            const y = r * CELL_H + CELL_H * 0.5;
            const dy = y - shockY;
            for (let c = sMinC; c <= sMaxC; c++) {
              const x = c * CELL_W + CELL_W * 0.5;
              const dist = Math.hypot(x - shockX, dy);
              if (dist < rInner || dist > rOuter) continue;

              const band = (1 - Math.abs(dist - shockRadius) / bandHalf) * shockFade;
              if (band <= 0.12) continue;

              ctx.fillStyle = '#191919';
              ctx.fillRect(c * CELL_W, r * CELL_H, CELL_W, CELL_H);

              const glyphIdx = (c * 13 + r * 7 + scrambleTick) % SCRAMBLE_CHARS.length;
              const alphaIdx = Math.min(
                WHITE_ALPHAS.length - 1,
                Math.floor(band * (WHITE_ALPHAS.length - 1))
              );
              ctx.fillStyle = WHITE_ALPHAS[alphaIdx];
              ctx.fillText(SCRAMBLE_CHARS[glyphIdx], x, y);
            }
          }
        }

        // 4. Crisp white CLICK cursor pill (no stroked circle border)
        const targetBadgeX = st.hovered ? st.pointerX * width : cx;
        const targetBadgeY = st.hovered ? st.pointerY * height : cy;

        if (st.smoothCursorX < 0) {
          st.smoothCursorX = targetBadgeX;
          st.smoothCursorY = targetBadgeY;
        } else {
          st.smoothCursorX += (targetBadgeX - st.smoothCursorX) * 0.22;
          st.smoothCursorY += (targetBadgeY - st.smoothCursorY) * 0.22;
        }

        const badgeW = 54;
        const badgeH = 22;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(
          st.smoothCursorX - badgeW * 0.5,
          st.smoothCursorY - badgeH * 0.5,
          badgeW,
          badgeH,
          4
        );
        ctx.fill();

        ctx.fillStyle = '#191919';
        ctx.font = '600 10px "Geist Mono", monospace';
        ctx.fillText('CLICK', st.smoothCursorX, st.smoothCursorY + 0.5);
      },
      { dprCap: 1.5, fpsCap: 60, pauseOffscreen: true }
    );
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    stateRef.current.pointerX = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
    );
    stateRef.current.pointerY = Math.max(
      0,
      Math.min(1, (clientY - rect.top) / Math.max(1, rect.height))
    );
    stateRef.current.hovered = true;
  };

  return (
    <section
      ref={sectionRef}
      id="features"
      className="features-section"
      data-minimap="dark-panel"
      onMouseMove={(e) => updatePointer(e.clientX, e.clientY)}
      onMouseLeave={() => {
        stateRef.current.hovered = false;
      }}
      onClick={(e) => {
        updatePointer(e.clientX, e.clientY);
        const now = performance.now();
        stateRef.current.shockX = stateRef.current.pointerX;
        stateRef.current.shockY = stateRef.current.pointerY;
        stateRef.current.shockStartMs = now;
        stateRef.current.fromShape = stateRef.current.toShape;
        stateRef.current.toShape = (stateRef.current.toShape + 1) % 3;
        stateRef.current.morphStartMs = now;
      }}
    >
      <PixelSeam direction="light-to-dark" darkColor="#191919" lightColor="#f1eee7" />

      <div className="features-sticky-canvas-wrap" aria-hidden="true">
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>

      <div className="features-content-overlay">
        <div className="container">
          <div className="features-rail">
            <div className="features-header">
              <h2 className="text-headline-20" data-minimap="heading">
                <SplitLine>Every decision already made.</SplitLine>
                <SplitLine delayMs={90}>So you can skip to the actual work.</SplitLine>
              </h2>
              <p className="features-lead text-body-20" data-minimap="text">
                Schema architecture, TypeGen, preview overlays, cache tags, and agent
                contracts — solved once and wired end to end.
              </p>
            </div>

            <div className="features-list">
              {FEATURES_LIST.map((feat) => (
                <article
                  key={feat.index}
                  className="feature-item"
                  data-offset={feat.offset}
                  data-minimap="text"
                >
                  <div className="feature-index text-ui">
                    {feat.index} / {feat.tag}
                  </div>
                  <h3 className="feature-title">{feat.title}</h3>
                  <p className="feature-desc text-body-10">{feat.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
