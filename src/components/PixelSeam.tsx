import { useEffect, useRef } from 'react';
import { attachCanvasLoop } from '../utils/canvasSetup';

interface PixelSeamProps {
  direction: 'light-to-dark' | 'dark-to-light';
  darkColor?: string;
  lightColor?: string;
  height?: number;
}

const TOKENS = [
  'AGENTS.MD',
  'LLMS.TXT',
  'NEXT 16.X',
  'ASTRO 7.X',
  'SANITY 7',
  'TYPEGEN',
  'DRIFT: 0',
];

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function PixelSeam({
  direction,
  darkColor = '#191919',
  lightColor = '#f1eee7',
  height = 136,
}: PixelSeamProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const LIGHT_ON_DARK = 'rgba(241, 238, 231, 0.36)';
    const DARK_ON_LIGHT = 'rgba(35, 35, 35, 0.38)';

    return attachCanvasLoop(
      canvas,
      (ctx, { width, height: h }, timeMs) => {
        const topBg = direction === 'light-to-dark' ? lightColor : darkColor;
        const botBg = direction === 'light-to-dark' ? darkColor : lightColor;

        ctx.fillStyle = topBg;
        ctx.fillRect(0, 0, width, h);

        const cell = 10;
        const cols = Math.ceil(width / cell);
        const rows = Math.ceil(h / cell);
        const t = timeMs * 0.0011;

        ctx.font = '8.5px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < rows; r++) {
          const progress = r / Math.max(1, rows - 1);
          const yCenter = r * cell + cell * 0.5;
          const isSnippetRow = r >= 2 && r <= rows - 3 && r % 3 === 1;

          for (let c = 0; c < cols; c++) {
            const noise = hash2D(c, r);
            const wave = Math.sin(c * 0.32 + t + r * 0.48) * 0.14;
            const threshold = progress + wave;
            const isBotCell = noise < threshold;

            if (isBotCell) {
              ctx.fillStyle = botBg;
              ctx.fillRect(c * cell, r * cell, cell, cell);
            }

            // Crisp horizontal monochrome token snippets in transition band
            if (isSnippetRow && Math.abs(noise - progress) < 0.24) {
              const blockCol = Math.floor(c / 14);
              const localIdx = c % 14;
              const tokenIdx =
                Math.floor(
                  Math.abs(Math.sin(blockCol * 2.3 + r * 1.7 + Math.floor(t * 0.35))) *
                    TOKENS.length
                ) % TOKENS.length;
              const token = TOKENS[tokenIdx];

              if (localIdx < token.length) {
                const char = token[localIdx];
                if (char !== ' ') {
                  ctx.fillStyle = isBotCell
                    ? direction === 'light-to-dark'
                      ? LIGHT_ON_DARK
                      : DARK_ON_LIGHT
                    : direction === 'light-to-dark'
                      ? DARK_ON_LIGHT
                      : LIGHT_ON_DARK;
                  ctx.fillText(char, c * cell + cell * 0.5, yCenter);
                }
              }
            }
          }
        }
      },
      { fpsCap: 18, dprCap: 1.5, pauseOffscreen: true }
    );
  }, [direction, darkColor, lightColor]);

  return (
    <div
      style={{
        width: '100%',
        height: `${height}px`,
        overflow: 'hidden',
        lineHeight: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}
