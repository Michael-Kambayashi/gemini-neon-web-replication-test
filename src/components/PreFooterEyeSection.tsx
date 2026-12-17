import { useEffect, useRef } from 'react';
import { attachCanvasLoop } from '../utils/canvasSetup';
import { createOrbitalSpiralRenderer } from '../utils/orbitalSpiral';
import { TicketOdometerButton } from './OdometerButton';
import { PixelSeam } from './PixelSeam';

interface PreFooterEyeSectionProps {
  onGetAccess: () => void;
}

const IRIS_BASE_DIAMETER = 370;
const PINHOLE_SCALE = 8 / IRIS_BASE_DIAMETER;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function PreFooterEyeSection({ onGetAccess }: PreFooterEyeSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const irisRef = useRef<HTMLDivElement>(null);
  const irisContentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const animStateRef = useRef({
    spiralScale: 1,
    innerCutoffR: 0,
    phase: 0,
    lastTimeMs: 0,
  });

  useEffect(() => {
    const trackEl = trackRef.current;
    const irisEl = irisRef.current;
    const contentEl = irisContentRef.current;
    if (!trackEl || !irisEl || !contentEl) return;

    let rafId = 0;

    const updateIris = () => {
      rafId = 0;
      const isDesktop = window.innerWidth >= 960;
      const reducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!isDesktop || reducedMotion) {
        irisEl.style.transform = 'scale(1)';
        contentEl.style.opacity = '1';
        contentEl.style.pointerEvents = 'auto';
        animStateRef.current.spiralScale = 1.12;
        animStateRef.current.innerCutoffR = IRIS_BASE_DIAMETER * 0.45;
        return;
      }

      const rect = trackEl.getBoundingClientRect();
      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const progress = clamp01(-rect.top / maxScroll);

      // 0.0 -> 0.12: 8px centered pinhole dot; 0.12 -> 0.85: smooth expansion to 370px iris
      const expandT = clamp01((progress - 0.12) / 0.73);
      const easedExpand = 1 - Math.pow(1 - expandT, 2.2);
      const irisScale = PINHOLE_SCALE + easedExpand * (1 - PINHOLE_SCALE);

      // Spiral rings open subtly 1.0 -> 1.24 alongside iris expansion
      const spiralScale = 1 + easedExpand * 0.24;

      // Content fades in across progress 0.42 -> 0.82
      const contentOpacity = clamp01((progress - 0.42) / 0.4);

      irisEl.style.transform = `scale(${irisScale.toFixed(4)})`;
      contentEl.style.opacity = contentOpacity.toFixed(3);
      contentEl.style.pointerEvents = contentOpacity > 0.5 ? 'auto' : 'none';

      animStateRef.current.spiralScale = spiralScale;
      animStateRef.current.innerCutoffR =
        (IRIS_BASE_DIAMETER * 0.5 * irisScale) - 6;
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateIris);
    };

    updateIris();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const spiral = createOrbitalSpiralRenderer({
      ringCount: 13,
      minRadiusRatio: 0.11,
      maxRadiusRatio: 0.68,
      innerBase: 'min',
    });

    const detachLoop = attachCanvasLoop(
      canvas,
      (ctx, { width, height, dpr }, timeMs) => {
        const state = animStateRef.current;
        const dt =
          state.lastTimeMs > 0
            ? Math.min(0.05, Math.max(0.001, (timeMs - state.lastTimeMs) * 0.001))
            : 0.016;
        state.lastTimeMs = timeMs;
        state.phase += dt * 0.22;

        spiral.draw(
          ctx,
          width * 0.5,
          height * 0.5,
          width,
          height,
          dpr,
          state.phase,
          1,
          state.spiralScale,
          Math.max(0, state.innerCutoffR)
        );
      },
      {
        dprCap: 1.5,
        fpsCap: 60,
        pauseOffscreen: true,
        onResize: ({ width, height, dpr }) => {
          spiral.rebuild(width, height, dpr);
        },
      }
    );

    return () => {
      detachLoop();
      spiral.destroy();
    };
  }, []);

  return (
    <section className="eye-section" data-minimap="dark-panel">
      <PixelSeam
        direction="light-to-dark"
        lightColor="#1b1b1b"
        darkColor="#232323"
        height={110}
      />

      <div ref={trackRef} className="eye-track">
        <div className="eye-sticky">
          <div className="eye-canvas-backdrop" aria-hidden="true">
            <canvas
              ref={canvasRef}
              style={{ display: 'block', width: '100%', height: '100%' }}
            />
          </div>

          <div ref={irisRef} className="eye-iris" data-minimap="iris">
            <div ref={irisContentRef} className="eye-iris-content">
              <h2
                className="text-headline-10"
                style={{ marginBottom: '22px', opacity: 1, color: 'var(--color-black)' }}
                data-minimap="heading"
              >
                The next 5 days are yours.
              </h2>
              <span data-minimap="button" style={{ display: 'inline-flex' }}>
                <TicketOdometerButton
                  leftLabel="GET"
                  rightLabel="ACCESS"
                  variant="dark"
                  showPing
                  notchX="46%"
                  href="#pricing"
                  onClick={onGetAccess}
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <PixelSeam
        direction="dark-to-light"
        darkColor="#232323"
        lightColor="#f1eee7"
        height={140}
      />
    </section>
  );
}
