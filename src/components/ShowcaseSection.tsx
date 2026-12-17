import { useEffect, useRef, useState } from 'react';
import {
  SHOWCASE_ITEMS,
  TESTIMONIALS,
  type ShowcasePatternMode,
} from '../data/siteData';
import {
  attachCanvasController,
  attachCanvasLoop,
  type CanvasLoopController,
} from '../utils/canvasSetup';
import { OdometerNumber } from './OdometerNumber';
import { PixelSeam } from './PixelSeam';
import { SplitLine } from './SplitLine';

const ASCII_RAMP = ' .,:;ox%#@';

const MONO_ALPHAS = [
  'rgba(241, 238, 231, 0.18)',
  'rgba(241, 238, 231, 0.27)',
  'rgba(241, 238, 231, 0.35)',
  'rgba(241, 238, 231, 0.44)',
  'rgba(241, 238, 231, 0.53)',
  'rgba(241, 238, 231, 0.61)',
  'rgba(241, 238, 231, 0.70)',
  'rgba(241, 238, 231, 0.79)',
  'rgba(241, 238, 231, 0.87)',
  'rgba(241, 238, 231, 0.96)',
];

function samplePatternLuminance(
  mode: ShowcasePatternMode,
  nx: number,
  ny: number,
  t: number
): number {
  const dx = nx - 0.5;
  const dy = ny - 0.5;
  const r = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);

  switch (mode) {
    case 'monolith': {
      const tower = Math.abs(dx) < 0.14 && ny > 0.16 && ny < 0.88;
      const base = ny > 0.82 && Math.abs(dx) < 0.36;
      const beam = Math.max(0, 1 - Math.abs(dx * 0.8 - (ny - 0.45) * 0.5) * 4);
      if (tower) return 0.72 + (0.14 - dx) * 1.4 + Math.sin(ny * 28 + t) * 0.08;
      if (base) return 0.42;
      return 0.12 + beam * 0.25 + Math.sin(nx * 14 + t * 0.4) * 0.05;
    }
    case 'arch': {
      const archA = Math.abs(r - 0.3) < 0.055 && ny < 0.52;
      const cols = ny >= 0.5 && Math.abs(Math.abs(dx) - 0.3) < 0.055;
      const inner = Math.abs(dx) < 0.14 && ny > 0.36 && ny < 0.86;
      if (archA || cols) return 0.88;
      if (inner) return 0.35 + (1 - ny) * 0.42 + Math.sin(t + ny * 10) * 0.06;
      return 0.14 + Math.sin(nx * 16 + ny * 12 + t * 0.5) * 0.08;
    }
    case 'bracket': {
      const leftBar = Math.abs(dx + 0.25) < 0.045 && Math.abs(dy) < 0.32;
      const rightBar = Math.abs(dx - 0.25) < 0.045 && Math.abs(dy) < 0.32;
      const caps =
        Math.abs(dy) > 0.26 &&
        Math.abs(dy) < 0.32 &&
        Math.abs(dx) > 0.13 &&
        Math.abs(dx) < 0.29;
      const core = Math.exp(-r * r * 32) * (0.65 + 0.25 * Math.sin(t * 1.5));
      return leftBar || rightBar || caps ? 0.92 : 0.12 + core;
    }
    case 'mountain': {
      const r1 = 0.62 - Math.abs(dx) * 0.78 - Math.sin(nx * 18 + t * 0.3) * 0.04;
      const r2 = 0.78 - Math.abs(dx - 0.12) * 0.6 - Math.cos(nx * 14) * 0.03;
      if (ny > r2) return 0.85 - (ny - r2) * 0.9;
      if (ny > r1) return 0.55 - (ny - r1) * 0.8;
      return 0.1 + (1 - ny) * 0.14;
    }
    case 'grid': {
      const gx = Math.pow(Math.abs(Math.sin(nx * 22 + t * 0.35)), 4);
      const gy = Math.pow(Math.abs(Math.sin(ny * 14 - t * 0.25)), 4);
      const frame = Math.abs(dx) < 0.28 && Math.abs(dy) < 0.28 ? 0.35 : 0;
      return Math.min(0.95, 0.12 + gx * 0.45 + gy * 0.45 + frame);
    }
    case 'orbit': {
      const rings = 0.5 + 0.45 * Math.sin(r * 34 - t * 1.2 + Math.cos(a * 4) * 0.6);
      const mask = Math.exp(-r * 1.6);
      return 0.12 + rings * mask * 0.88;
    }
    case 'bot': {
      const chassis = Math.abs(dx) < 0.28 && Math.abs(dy) < 0.24;
      const visor = Math.abs(dx) < 0.2 && Math.abs(dy + 0.04) < 0.07;
      const eyes =
        Math.abs(dy + 0.04) < 0.035 &&
        (Math.abs(dx + 0.09) < 0.035 || Math.abs(dx - 0.09) < 0.035);
      if (eyes) return 0.98;
      if (visor) return 0.22;
      if (chassis) return 0.62 + Math.sin(nx * 26 + t) * 0.08;
      return 0.14 + Math.max(0, 0.3 - r) * 0.5;
    }
    case 'prism': {
      const tri = Math.abs(dx) * 1.35 + (ny - 0.22);
      const edge = Math.abs(tri - 0.52) < 0.045;
      const rays = Math.sin((ny - nx * 0.6) * 28 - t) * 0.25 + 0.25;
      return edge ? 0.96 : tri < 0.52 && ny > 0.22 ? 0.42 + rays : 0.12;
    }
    case 'wave':
      return (
        0.16 +
        0.78 *
          Math.pow(0.5 + 0.5 * Math.sin(nx * 14 + Math.sin(ny * 9 + t) * 2.4), 1.6)
      );
    case 'pulse': {
      const wave = Math.sin(r * 26 - t * 2.2) * 0.5 + 0.5;
      return 0.14 + wave * Math.exp(-r * 1.4) * 0.85;
    }
    case 'spiral':
      return (
        0.16 +
        0.8 * Math.pow(0.5 + 0.5 * Math.sin(a * 5 + r * 24 - t * 1.5), 1.4)
      );
    case 'fingerprint':
      return (
        0.16 +
        0.8 *
          Math.pow(
            0.5 +
              0.5 *
                Math.sin((r + dx * 0.28 + Math.sin(ny * 6) * 0.06) * 42 - t * 0.7),
            1.5
          )
      );
  }
}

function AsciiShowcaseCanvas({
  mode,
  hovered,
}: {
  mode: ShowcasePatternMode;
  hovered: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<CanvasLoopController | null>(null);
  const phaseRef = useRef(0);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    phaseRef.current = 0;
    lastTimeRef.current = 0;

    const controller = attachCanvasController(
      canvas,
      (ctx, { width, height }, timeMs) => {
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, 0, width, height);

        if (lastTimeRef.current > 0) {
          const dt = Math.min(0.08, Math.max(0, (timeMs - lastTimeRef.current) * 0.001));
          phaseRef.current += dt * 2.2;
        }
        lastTimeRef.current = timeMs;
        const t = phaseRef.current;

        const cols = Math.max(64, Math.min(92, Math.floor(width / 6.8)));
        const rows = Math.max(24, Math.min(36, Math.floor(height / 9.2)));
        const cellW = width / cols;
        const cellH = height / rows;

        ctx.font = '8.5px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < rows; r++) {
          const ny = (r + 0.5) / rows;
          const cy = r * cellH + cellH * 0.5;
          for (let c = 0; c < cols; c++) {
            const nx = (c + 0.5) / cols;
            const lum = Math.max(
              0,
              Math.min(1, samplePatternLuminance(mode, nx, ny, t))
            );
            const charIdx = Math.min(
              ASCII_RAMP.length - 1,
              Math.floor(lum * (ASCII_RAMP.length - 1))
            );
            const ch = ASCII_RAMP[charIdx];
            if (ch === ' ') continue;

            const monoIdx = Math.min(
              MONO_ALPHAS.length - 1,
              Math.floor(lum * (MONO_ALPHAS.length - 1))
            );
            ctx.fillStyle = MONO_ALPHAS[monoIdx];
            ctx.fillText(ch, c * cellW + cellW * 0.5, cy);
          }
        }
      },
      {
        fpsCap: 24,
        dprCap: 1.5,
        pauseOffscreen: true,
        staticUntilActive: true,
      }
    );

    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    if (!hovered) {
      lastTimeRef.current = 0;
    }
    controllerRef.current?.setActive(hovered);
  }, [hovered]);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}

function AsciiPortraitCanvas({ seed }: { seed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return attachCanvasLoop(
      canvas,
      (ctx, { width, height }, timeMs) => {
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, 0, width, height);

        const t = timeMs * 0.001;
        const step = 7;
        const cols = Math.floor(width / step);
        const rows = Math.floor(height / step);

        ctx.font = '8.5px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < rows; r++) {
          const ny = (r + 0.5) / rows;
          for (let c = 0; c < cols; c++) {
            const nx = (c + 0.5) / cols;
            const headDist = Math.hypot(nx - 0.5, (ny - 0.4) * 0.85);
            const shoulder = ny > 0.64 && Math.abs(nx - 0.5) < 0.36;
            const inSilhouette = headDist < 0.24 || shoulder;

            if (!inSilhouette) {
              if ((c + r + seed) % 6 === 0) {
                ctx.fillStyle = MONO_ALPHAS[0];
                ctx.fillText('.', c * step + 3.5, r * step + 3.5);
              }
              continue;
            }

            const shade =
              0.5 +
              0.45 *
                Math.sin(
                  nx * (8 + seed * 3) + ny * 6 + Math.sin(t + seed) * 0.8
                );
            const chIdx = Math.min(
              ASCII_RAMP.length - 1,
              Math.floor(shade * (ASCII_RAMP.length - 1))
            );
            const ch = ASCII_RAMP[chIdx];
            const monoIdx = Math.min(
              MONO_ALPHAS.length - 1,
              Math.floor(shade * (MONO_ALPHAS.length - 1))
            );
            ctx.fillStyle = MONO_ALPHAS[monoIdx];
            ctx.fillText(ch, c * step + 3.5, r * step + 3.5);
          }
        }
      },
      { fpsCap: 20, dprCap: 1.5, pauseOffscreen: true }
    );
  }, [seed]);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}

export function ShowcaseSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);

  const activeTestimonial = TESTIMONIALS[slide];
  const prevSlide = () =>
    setSlide((s) => (s - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const nextSlide = () => setSlide((s) => (s + 1) % TESTIMONIALS.length);

  return (
    <section
      id="showcase"
      className="showcase-section"
      data-minimap="dark-panel"
    >
      <PixelSeam direction="light-to-dark" darkColor="#232323" lightColor="#f1eee7" />

      <div className="showcase-inner">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '20px',
            }}
          >
            <div>
              <div
                className="text-ui"
                style={{ color: 'rgba(241, 238, 231, 0.5)', marginBottom: '12px' }}
                data-minimap="text"
              >
                03 / PRODUCTION SHOWCASE
              </div>
              <h2 className="text-headline-20" data-minimap="heading">
                <SplitLine>The work that</SplitLine>
                <SplitLine delayMs={90}>gets remembered.</SplitLine>
              </h2>
            </div>

            <div
              className="text-caption-10"
              style={{ color: 'rgba(241, 238, 231, 0.65)' }}
              data-minimap="text"
            >
              AWWWARDS, FWA, CSSDA — BUILT ON THIS ARCHITECTURE
            </div>
          </div>

          <div className="showcase-grid">
            {SHOWCASE_ITEMS.map((item) => (
              <article
                key={item.id}
                className="showcase-card"
                data-minimap="card"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="showcase-canvas-box">
                  <AsciiShowcaseCanvas
                    mode={item.pattern}
                    hovered={hoveredId === item.id}
                  />
                </div>
                <div className="showcase-card-meta">
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 500 }}>{item.title}</h3>
                    <div
                      className="text-ui"
                      style={{ color: 'rgba(241, 238, 231, 0.5)', marginTop: '2px' }}
                    >
                      {item.studio}
                    </div>
                  </div>
                  <span
                    className="text-ui"
                    style={{ color: 'rgba(241, 238, 231, 0.58)' }}
                  >
                    {item.recognition}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Testimonials Carousel */}
          <div className="testimonials-block">
            <div
              className="text-ui"
              style={{ color: 'rgba(241, 238, 231, 0.5)' }}
              data-minimap="text"
            >
              ENGINEER TESTIMONIALS
            </div>

            <div className="testimonial-grid">
              <div className="testimonial-portrait-box" data-minimap="card">
                <AsciiPortraitCanvas seed={activeTestimonial.patternSeed} />
              </div>

              <div>
                <blockquote
                  className="text-body-30"
                  style={{ maxWidth: '46ch' }}
                  data-minimap="text"
                >
                  &ldquo;{activeTestimonial.quote}&rdquo;
                </blockquote>

                <div style={{ marginTop: '20px' }} data-minimap="text">
                  <div style={{ fontWeight: 500, fontSize: '17px' }}>
                    {activeTestimonial.name}
                  </div>
                  <div
                    className="text-caption-10"
                    style={{ color: 'rgba(241, 238, 231, 0.58)', marginTop: '2px' }}
                  >
                    {activeTestimonial.role}
                  </div>
                </div>

                <div className="testimonial-controls">
                  <button
                    type="button"
                    className="testimonial-pager-btn"
                    data-minimap="button"
                    onClick={prevSlide}
                    aria-label="Previous testimonial"
                  >
                    &lt;
                  </button>
                  <div className="text-ui-20" style={{ display: 'inline-flex', gap: '6px' }}>
                    <OdometerNumber value={String(slide + 1).padStart(2, '0')} />
                    <span style={{ opacity: 0.45 }}>/</span>
                    <span style={{ opacity: 0.45 }}>
                      {String(TESTIMONIALS.length).padStart(2, '0')}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="testimonial-pager-btn"
                    data-minimap="button"
                    onClick={nextSlide}
                    aria-label="Next testimonial"
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
