export interface CanvasSize {
  width: number;
  height: number;
  dpr: number;
}

export interface CanvasLoopOptions {
  /** Maximum target frames per second. Omit for native display refresh rate. */
  fpsCap?: number;
  /** Maximum devicePixelRatio multiplier (default: 1.5). */
  dprCap?: number;
  /** Cancel RAF completely when canvas is outside viewport + 140px margin (default: true). */
  pauseOffscreen?: boolean;
  /** Render a single static frame on mount/resize without continuous RAF (default: true). */
  animated?: boolean;
  /** Start paused after rendering 1 frame until controller.setActive(true) is called (default: false). */
  staticUntilActive?: boolean;
  /** Optional callback fired whenever canvas dimensions or DPR change. */
  onResize?: (size: CanvasSize) => void;
}

export interface CanvasLoopController {
  /** Dynamically enable or pause continuous animation (renders 1 settled frame on pause). */
  setActive: (active: boolean) => void;
  /** Force a single immediate render pass. */
  renderOnce: () => void;
  /** Tear down observers, listeners, and any pending animation frame. */
  destroy: () => void;
}

/**
 * Attaches a ResizeObserver, IntersectionObserver, visibilitychange, reduced-motion,
 * DPR-aware sizing, and delta-gated requestAnimationFrame controller to a canvas.
 */
export function attachCanvasController(
  canvas: HTMLCanvasElement,
  renderFrame: (
    ctx: CanvasRenderingContext2D,
    size: CanvasSize,
    timeMs: number
  ) => void,
  options: CanvasLoopOptions = {}
): CanvasLoopController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setActive: () => {},
      renderOnce: () => {},
      destroy: () => {},
    };
  }

  const {
    fpsCap,
    dprCap = 1.5,
    pauseOffscreen = true,
    animated = true,
    staticUntilActive = false,
    onResize,
  } = options;

  const minFrameMs = fpsCap && fpsCap > 0 ? Math.max(0, 1000 / fpsCap - 1.5) : 0;

  const size: CanvasSize = {
    width: Math.max(1, canvas.clientWidth || 1),
    height: Math.max(1, canvas.clientHeight || 1),
    dpr: Math.min(window.devicePixelRatio || 1, dprCap),
  };

  let disposed = false;
  let rafId = 0;
  let lastRenderTime = -Infinity;
  let isVisibleInViewport = !pauseOffscreen;
  let isDocHidden = typeof document !== 'undefined' ? document.hidden : false;
  let isActive = animated && !staticUntilActive;

  const motionQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let prefersReducedMotion = motionQuery ? motionQuery.matches : false;

  const syncSize = (): boolean => {
    const parent = canvas.parentElement;
    const width = Math.max(
      1,
      Math.floor(parent ? parent.clientWidth : canvas.clientWidth)
    );
    const height = Math.max(
      1,
      Math.floor(parent ? parent.clientHeight : canvas.clientHeight)
    );
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);

    const changed =
      size.width !== width || size.height !== height || size.dpr !== dpr;

    size.width = width;
    size.height = height;
    size.dpr = dpr;

    const targetW = Math.max(1, Math.floor(width * dpr));
    const targetH = Math.max(1, Math.floor(height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    if (changed && onResize) {
      onResize(size);
    }

    return changed;
  };

  const drawNow = (timeMs: number) => {
    if (disposed) return;
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    renderFrame(ctx, size, timeMs);
    lastRenderTime = timeMs;
  };

  const shouldRunLoop = () =>
    !disposed &&
    isActive &&
    !prefersReducedMotion &&
    !isDocHidden &&
    isVisibleInViewport;

  const stopLoop = () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (timeMs: number) => {
    rafId = 0;
    if (!shouldRunLoop()) return;

    if (minFrameMs === 0 || timeMs - lastRenderTime >= minFrameMs) {
      drawNow(timeMs);
    }

    if (shouldRunLoop()) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const ensureLoop = (renderImmediately = false) => {
    if (disposed) return;
    if (!shouldRunLoop()) {
      stopLoop();
      if (renderImmediately) {
        drawNow(performance.now());
      }
      return;
    }
    if (renderImmediately) {
      drawNow(performance.now());
    }
    if (rafId === 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  syncSize();
  if (onResize) {
    onResize(size);
  }
  drawNow(performance.now());

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const changed = syncSize();
    if (changed || !shouldRunLoop()) {
      drawNow(performance.now());
    }
  });
  resizeObserver.observe(canvas.parentElement ?? canvas);

  let intersectionObserver: IntersectionObserver | null = null;
  if (pauseOffscreen && typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisibleInViewport = entry.isIntersecting;
        }
        ensureLoop(isVisibleInViewport);
      },
      { rootMargin: '140px 0px' }
    );
    intersectionObserver.observe(canvas);
  }

  const handleVisibilityChange = () => {
    isDocHidden = document.hidden;
    ensureLoop(!isDocHidden && isVisibleInViewport);
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const handleMotionChange = (e: MediaQueryListEvent) => {
    prefersReducedMotion = e.matches;
    ensureLoop(true);
  };
  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    } else {
      motionQuery.addListener(handleMotionChange);
    }
  }

  if (shouldRunLoop()) {
    rafId = window.requestAnimationFrame(tick);
  }

  return {
    setActive(nextActive: boolean) {
      if (disposed || isActive === nextActive) return;
      isActive = nextActive;
      ensureLoop(true);
    },
    renderOnce() {
      drawNow(performance.now());
    },
    destroy() {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', handleMotionChange);
        } else {
          motionQuery.removeListener(handleMotionChange);
        }
      }
    },
  };
}

/**
 * Convenience wrapper around attachCanvasController returning a cleanup function.
 */
export function attachCanvasLoop(
  canvas: HTMLCanvasElement,
  renderFrame: (
    ctx: CanvasRenderingContext2D,
    size: CanvasSize,
    timeMs: number
  ) => void,
  options?: CanvasLoopOptions
): () => void {
  const controller = attachCanvasController(canvas, renderFrame, options);
  return () => controller.destroy();
}
