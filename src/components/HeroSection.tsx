import { useEffect, useRef } from 'react';
import { attachCanvasLoop } from '../utils/canvasSetup';
import { createOrbitalSpiralRenderer } from '../utils/orbitalSpiral';
import { SplitLine } from './SplitLine';
import { SolidOdometerButton, TicketOdometerButton } from './OdometerButton';

interface HeroSectionProps {
  onGetAccess: () => void;
  onOpenReel: () => void;
  onScrollDown: () => void;
}

export function HeroSection({
  onGetAccess,
  onOpenReel,
  onScrollDown,
}: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const spiralScaleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const badgeTextRef = useRef<HTMLSpanElement>(null);

  // Shared mutable state read by canvas loop with zero React re-renders
  const animStateRef = useRef({
    diveProgress: 0,
    isHolding: false,
    holdIntensity: 0,
    phase: 0,
    lastTimeMs: 0,
    pointerHovered: false,
  });

  useEffect(() => {
    const stageEl = stageRef.current;
    const stickyEl = stickyRef.current;
    const rightEl = rightPanelRef.current;
    const scaleEl = spiralScaleRef.current;
    if (!stageEl || !stickyEl || !rightEl || !scaleEl) return;

    let rafId = 0;

    const updateDivePortal = () => {
      rafId = 0;
      const isDesktop = window.innerWidth >= 960;
      const reducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!isDesktop || reducedMotion) {
        animStateRef.current.diveProgress = 0;
        rightEl.style.clipPath = '';
        rightEl.dataset.minimapClipLeft = '0';
        scaleEl.style.transform = '';
        stickyEl.style.pointerEvents = '';
        stickyEl.style.visibility = '';
        return;
      }

      const rect = stageEl.getBoundingClientRect();
      const maxScroll = Math.max(1, stageEl.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));
      animStateRef.current.diveProgress = progress;

      // Phase 1 (0 -> 0.38): right spiral expands from 50% width to 100% full-viewport width
      const expandT = Math.min(1, progress / 0.38);
      const clipLeftPct = (1 - expandT) * 50;
      rightEl.style.clipPath = `inset(0 0 0 ${clipLeftPct.toFixed(3)}%)`;
      rightEl.dataset.minimapClipLeft = clipLeftPct.toFixed(1);

      // Phase 2 (0.38 -> 1.0): spiral scales up 1.0 -> 3.2 as central portal opens
      const scaleT = progress <= 0.38 ? 0 : (progress - 0.38) / 0.62;
      const scale = 1 + scaleT * 2.2;
      scaleEl.style.transform = `scale(${scale.toFixed(4)})`;

      // Disable pointer events on overlaid Hero spiral layer once portal reaches 98%
      if (progress >= 0.98) {
        stickyEl.style.pointerEvents = 'none';
      } else {
        stickyEl.style.pointerEvents = 'auto';
      }
      stickyEl.style.visibility = progress >= 1 ? 'hidden' : 'visible';
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateDivePortal);
    };

    updateDivePortal();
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
      minRadiusRatio: 0.1,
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

        // Smooth damping on holdIntensity (0 -> 1 on hold, springs back on release)
        const targetHold = state.isHolding ? 1 : 0;
        const damping = state.isHolding ? 4.5 : 3.2;
        state.holdIntensity +=
          (targetHold - state.holdIntensity) * (1 - Math.exp(-damping * dt));

        // Integrate phase smoothly so velocity changes have zero jumps
        const speedMultiplier = 1 + state.holdIntensity * 3.6;
        state.phase += dt * 0.24 * speedMultiplier;

        const isDesktop = window.innerWidth >= 960;
        const reducedMotion =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // On desktop, canvas spans full viewport while clip-path starts at 50% right;
        // glide cx from 75% (center of right half) to 50% (center of viewport) during 0 -> 0.38
        const expandT =
          isDesktop && !reducedMotion
            ? Math.min(1, state.diveProgress / 0.38)
            : 1;
        const cx =
          isDesktop && !reducedMotion
            ? width * (0.75 - 0.25 * expandT)
            : width * 0.5;
        const cy = height * 0.5;

        const radialCompression = 1 - state.holdIntensity * 0.38;
        const scaleMultiplier =
          isDesktop && !reducedMotion ? 0.72 + 0.28 * expandT : 1;

        spiral.draw(
          ctx,
          cx,
          cy,
          width,
          height,
          dpr,
          state.phase,
          radialCompression,
          scaleMultiplier,
          0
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

  useEffect(() => {
    let holdTimer: number | null = null;

    const setBadgeLabel = (label: string) => {
      if (badgeTextRef.current) {
        badgeTextRef.current.textContent = label;
      }
    };

    const handleRelease = () => {
      if (!animStateRef.current.isHolding) return;
      animStateRef.current.isHolding = false;
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      badgeRef.current?.classList.remove('is-holding');
      setBadgeLabel('CLICK & HOLD');
    };

    const rightEl = rightPanelRef.current;
    if (!rightEl) return;

    const onPointerEnter = (e: PointerEvent) => {
      animStateRef.current.pointerHovered = true;
      if (badgeRef.current) {
        const rect = rightEl.getBoundingClientRect();
        badgeRef.current.style.opacity = '1';
        badgeRef.current.style.transform = `translate3d(${e.clientX - rect.left}px, ${
          e.clientY - rect.top
        }px, 0) translate(-50%, -50%)`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!badgeRef.current) return;
      const rect = rightEl.getBoundingClientRect();
      badgeRef.current.style.opacity = '1';
      badgeRef.current.style.transform = `translate3d(${e.clientX - rect.left}px, ${
        e.clientY - rect.top
      }px, 0) translate(-50%, -50%)`;
    };

    const onPointerLeave = () => {
      animStateRef.current.pointerHovered = false;
      if (!animStateRef.current.isHolding && badgeRef.current) {
        badgeRef.current.style.opacity = '0';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      animStateRef.current.isHolding = true;
      badgeRef.current?.classList.add('is-holding');
      setBadgeLabel('KEEP HOLDING');
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        if (animStateRef.current.isHolding) {
          setBadgeLabel('RELEASE');
        }
      }, 600);
    };

    rightEl.addEventListener('pointerenter', onPointerEnter);
    rightEl.addEventListener('pointermove', onPointerMove);
    rightEl.addEventListener('pointerleave', onPointerLeave);
    rightEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', handleRelease);
    window.addEventListener('pointercancel', handleRelease);

    return () => {
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      rightEl.removeEventListener('pointerenter', onPointerEnter);
      rightEl.removeEventListener('pointermove', onPointerMove);
      rightEl.removeEventListener('pointerleave', onPointerLeave);
      rightEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', handleRelease);
      window.removeEventListener('pointercancel', handleRelease);
    };
  }, []);

  return (
    <div ref={stageRef} id="top" className="dive-hero-stage">
      <div ref={stickyRef} className="dive-sticky">
        <section className="hero-section">
          <div className="hero-left" data-minimap="light-panel">
            <div className="hero-content">
              <div className="hero-eyebrow text-ui" data-minimap="text">
                <span>FULL-STACK KIT FOR NEXT.JS AND ASTRO.</span>
              </div>

              <h1 className="hero-h1 text-headline-20" data-minimap="heading">
                <SplitLine immediate>The stack agents</SplitLine>
                <SplitLine immediate>don&apos;t reinvent.</SplitLine>
              </h1>

              <p className="hero-subcopy text-body-20" data-minimap="text">
                A production-hardened Sanity CMS + Next.js &amp; Astro architecture with
                AGENTS.md invariants, TypeGen, modular page builders, and Visual Editing
                wired before your first commit.
              </p>

              <div className="hero-actions">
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
                <span data-minimap="button" style={{ display: 'inline-flex' }}>
                  <SolidOdometerButton
                    label="WATCH REEL"
                    showPlayIcon
                    onClick={onOpenReel}
                  />
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onScrollDown}
              className="hero-scroll-cue text-ui"
              data-minimap="button"
            >
              <span className="hero-cue-rings" aria-hidden="true">
                <span className="hero-cue-ring-outer" />
                <span className="hero-cue-ring-inner" />
              </span>
              <span>SCROLL TO DIVE IN</span>
            </button>
          </div>

          <div
            ref={rightPanelRef}
            className="hero-right"
            data-minimap="dark-panel"
            data-minimap-clip-left="50"
            aria-label="Interactive orbital typography spiral — click and hold to accelerate"
          >
            <div ref={spiralScaleRef} className="hero-spiral-scale">
              <canvas
                ref={canvasRef}
                style={{ display: 'block', width: '100%', height: '100%' }}
              />
            </div>

            <div ref={badgeRef} className="hero-hold-pill" aria-hidden="true">
              <span ref={badgeTextRef}>CLICK &amp; HOLD</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
