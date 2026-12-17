import { useEffect, useRef } from 'react';

interface ScrollMinimapProps {
  onScrollToY: (targetY: number) => void;
}

const MINIMAP_W = 112;
const MINIMAP_H = 63;

export function ScrollMinimap({ onScrollToY }: ScrollMinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cachedNodes: HTMLElement[] = [];
    let rafId = 0;
    let disposed = false;

    const refreshCache = () => {
      cachedNodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-minimap]')
      );
    };

    const syncCanvasDpr = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(MINIMAP_W * dpr);
      const targetH = Math.round(MINIMAP_H * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawWireframe = () => {
      rafId = 0;
      if (disposed) return;

      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const sx = MINIMAP_W / vw;
      const sy = MINIMAP_H / vh;

      syncCanvasDpr();

      // Base dark charcoal backdrop
      ctx.fillStyle = '#1d1d1d';
      ctx.fillRect(0, 0, MINIMAP_W, MINIMAP_H);

      // Check if sticky dive-in hours portal is currently masking hours-sticky
      const portalEl = document.querySelector<HTMLElement>('[data-minimap-portal]');
      const portalPct = portalEl ? Number(portalEl.dataset.minimapPortal ?? '115') : 115;
      const heroRightEl = document.querySelector<HTMLElement>('[data-minimap-clip-left]');
      const heroClipLeftPct = heroRightEl
        ? Number(heroRightEl.dataset.minimapClipLeft ?? '0')
        : 100;
      const heroCoverLeftX = heroRightEl ? (heroClipLeftPct / 100) * vw : vw;

      const panels: Array<{
        role: string;
        rect: DOMRect;
        clipLeftPct: number;
        inPortal: boolean;
      }> = [];
      const containers: Array<{ role: string; rect: DOMRect; inPortal: boolean }> = [];
      const blocks: Array<{ role: string; rect: DOMRect; inPortal: boolean }> = [];

      for (let i = 0; i < cachedNodes.length; i++) {
        const el = cachedNodes[i];
        const role = el.dataset.minimap;
        if (!role) continue;

        const inPortal = portalEl ? portalEl.contains(el) : false;
        if (inPortal && portalPct <= 2) continue;

        const rect = el.getBoundingClientRect();
        if (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.bottom <= 0 ||
          rect.top >= vh ||
          rect.right <= 0 ||
          rect.left >= vw
        ) {
          continue;
        }

        // Hide left-column hero elements once covered by expanding right spiral
        if (
          heroRightEl &&
          heroClipLeftPct < 45 &&
          el !== heroRightEl &&
          !inPortal &&
          el.closest('.hero-left') &&
          rect.right > heroCoverLeftX &&
          rect.left >= heroCoverLeftX - 4
        ) {
          continue;
        }

        if (role === 'dark-panel' || role === 'light-panel') {
          const clipLeftPct = Number(el.dataset.minimapClipLeft ?? '0');
          panels.push({ role, rect, clipLeftPct, inPortal });
        } else if (
          role === 'card' ||
          role === 'receipt' ||
          role === 'ide' ||
          role === 'iris'
        ) {
          containers.push({ role, rect, inPortal });
        } else {
          blocks.push({ role, rect, inPortal });
        }
      }

      const drawClipped = (inPortal: boolean, drawFn: () => void) => {
        if (inPortal && portalPct < 105) {
          ctx.save();
          ctx.beginPath();
          const radius = (portalPct / 100) * Math.hypot(MINIMAP_W * 0.5, MINIMAP_H * 0.5);
          ctx.arc(MINIMAP_W * 0.5, MINIMAP_H * 0.5, radius, 0, Math.PI * 2);
          ctx.clip();
          drawFn();
          ctx.restore();
        } else {
          drawFn();
        }
      };

      // Pass 1: Background panels (dark vs light sections)
      for (let i = 0; i < panels.length; i++) {
        const { role, rect, clipLeftPct, inPortal } = panels[i];

        const rawLeft = rect.left + (rect.width * clipLeftPct) / 100;
        const x = Math.max(0, rawLeft * sx);
        const y = Math.max(0, rect.top * sy);
        const right = Math.min(MINIMAP_W, rect.right * sx);
        const bottom = Math.min(MINIMAP_H, rect.bottom * sy);
        const w = right - x;
        const h = bottom - y;
        if (w <= 0.5 || h <= 0.5) continue;

        const paintPanel = () => {
          ctx.fillStyle =
            role === 'light-panel'
              ? 'rgba(241, 238, 231, 0.14)'
              : 'rgba(18, 18, 18, 0.78)';
          ctx.fillRect(x, y, w, h);
        };

        if (inPortal && portalPct < 105) {
          drawClipped(true, paintPanel);
        } else {
          paintPanel();
        }
      }

      // Pass 2: Structural containers (receipt, ide, cards, iris)
      for (let i = 0; i < containers.length; i++) {
        const { role, rect, inPortal } = containers[i];
        const x = rect.left * sx;
        const y = rect.top * sy;
        const w = Math.max(2, rect.width * sx);
        const h = Math.max(2, rect.height * sy);

        drawClipped(inPortal, () => {
          if (role === 'iris') {
            const cx = x + w * 0.5;
            const cy = y + h * 0.5;
            const r = Math.min(w, h) * 0.48;
            ctx.fillStyle = 'rgba(241, 238, 231, 0.34)';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
            ctx.lineWidth = 0.75;
            ctx.stroke();
          } else {
            ctx.fillStyle =
              role === 'ide' || role === 'receipt'
                ? 'rgba(255, 255, 255, 0.16)'
                : 'rgba(255, 255, 255, 0.18)';
            ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
            ctx.lineWidth = 0.6;
            ctx.strokeRect(x + 0.3, y + 0.3, Math.max(1, w - 0.6), Math.max(1, h - 0.6));
          }
        });
      }

      // Pass 3: Wireframe typography & controls (headings, buttons, text)
      for (let i = 0; i < blocks.length; i++) {
        const { role, rect, inPortal } = blocks[i];
        const x = rect.left * sx;
        const y = rect.top * sy;
        const w = Math.max(2, rect.width * sx);
        const h = Math.max(1.2, rect.height * sy);

        drawClipped(inPortal, () => {
          if (role === 'heading') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.fillRect(x, y, w, Math.min(h, 6));
          } else if (role === 'button') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
            ctx.fillRect(x, y, w, Math.max(2, h));
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
            ctx.fillRect(x, y, w, Math.min(h, 3.5));
          }
        });
      }

      // Subtle architectural corner crosshair ticks
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(3, 3, 3, 0.75);
      ctx.fillRect(3, 3, 0.75, 3);
      ctx.fillRect(MINIMAP_W - 6, 3, 3, 0.75);
      ctx.fillRect(MINIMAP_W - 3.75, 3, 0.75, 3);
    };

    const scheduleDraw = () => {
      if (disposed || rafId !== 0) return;
      rafId = window.requestAnimationFrame(drawWireframe);
    };

    refreshCache();
    scheduleDraw();

    const resizeObserver = new ResizeObserver(() => {
      refreshCache();
      scheduleDraw();
    });
    resizeObserver.observe(document.body);

    window.addEventListener('scroll', scheduleDraw, { passive: true });
    window.addEventListener('resize', scheduleDraw);

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleDraw);
      window.removeEventListener('resize', scheduleDraw);
    };
  }, []);

  const handleClick = () => {
    const winH = window.innerHeight;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - winH);
    if (window.scrollY >= maxScroll - 48) {
      onScrollToY(0);
    } else {
      onScrollToY(Math.min(maxScroll, window.scrollY + winH * 0.92));
    }
  };

  return (
    <button
      type="button"
      className="scroll-minimap"
      aria-label="Live viewport wireframe minimap — click to advance one screen"
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      <div className="scroll-minimap-scanline" aria-hidden="true" />
    </button>
  );
}
