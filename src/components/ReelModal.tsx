import { useEffect, useRef, useState } from 'react';
import { attachCanvasLoop } from '../utils/canvasSetup';

interface ReelModalProps {
  open: boolean;
  onClose: () => void;
}

const SCENES = [
  'SCENE 01 // ORBITAL SYSTEM & AGENTS.MD',
  'SCENE 02 // GLYPH APERTURE & TYPEGEN',
  'SCENE 03 // HALFTONE SHOWCASE PIPELINE',
];

export function ReelModal({ open, onClose }: ReelModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      setPlaying(true);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let elapsed = 0;
    let lastTime = performance.now();

    return attachCanvasLoop(canvas, (ctx, { width, height }, now) => {
      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      if (playingRef.current) {
        elapsed = (elapsed + dt) % 12;
      }

      const norm = elapsed / 12;
      setProgress(norm);

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const sceneIndex = Math.floor(norm * 3) % 3;

      if (sceneIndex === 0) {
        // Spiral / Orbital scene
        const maxR = Math.min(width, height) * 0.36;
        const text = 'THE CONTENT ARCHITECTURE • ';
        ctx.font = '12px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let ring = 0; ring < 5; ring++) {
          const r = maxR * (0.28 + ring * 0.18);
          const count = 36 + ring * 12;
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2 + elapsed * (ring % 2 === 0 ? 0.5 : -0.4);
            const x = cx + Math.cos(ang) * r;
            const y = cy + Math.sin(ang) * r;
            ctx.fillStyle = i % 15 === 0 ? '#ff9100' : 'rgba(241, 238, 231, 0.72)';
            ctx.fillText(text[i % text.length], x, y);
          }
        }
      } else if (sceneIndex === 1) {
        // Glyph matrix wave
        const step = 18;
        const cols = Math.floor(width / step);
        const rows = Math.floor(height / step);
        const copy = 'TYPEGEN//DRIFT:0//SANITY7//NEXT16//ASTRO7//';
        ctx.font = '11px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * step + step * 0.5;
            const y = r * step + step * 0.5;
            const dist = Math.hypot(x - cx, y - cy);
            if (Math.abs(dist - ((elapsed * 140) % (width * 0.5))) < 34) {
              ctx.fillStyle = '#ff9100';
            } else {
              ctx.fillStyle = 'rgba(241, 238, 231, 0.28)';
            }
            ctx.fillText(copy[(c + r) % copy.length], x, y);
          }
        }
      } else {
        // ASCII halftone terrain
        const ramp = ' .:-=+*#%@';
        const step = 12;
        const cols = Math.floor(width / step);
        const rows = Math.floor(height / step);
        ctx.font = '12px "Geist Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = c / cols;
            const ny = r / rows;
            const lum = 0.5 + 0.45 * Math.sin(nx * 14 + Math.cos(ny * 10 + elapsed * 2) * 2);
            const ch = ramp[Math.floor(lum * (ramp.length - 1))];
            ctx.fillStyle = lum > 0.85 ? '#ff9100' : `rgba(241, 238, 231, ${0.2 + lum * 0.7})`;
            ctx.fillText(ch, c * step + 6, r * step + 6);
          }
        }
      }
    });
  }, [open]);

  const activeScene = SCENES[Math.floor(progress * 3) % 3];

  return (
    <dialog
      ref={dialogRef}
      className="reel-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div className="text-ui" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: 'var(--color-accent)' }}>&gt; CALIBRATING</span>
          <span style={{ opacity: 0.6 }}>{activeScene}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-ui"
          style={{
            padding: '8px 14px',
            borderRadius: '6px',
            border: '1px solid rgba(241, 238, 231, 0.25)',
            color: 'var(--color-off-white)',
          }}
        >
          X CLOSE
        </button>
      </div>

      <div
        style={{
          position: 'relative',
          flex: 1,
          marginBlock: '18px',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid rgba(241, 238, 231, 0.14)',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="text-ui"
          style={{
            padding: '8px 14px',
            borderRadius: '6px',
            backgroundColor: 'var(--color-off-white)',
            color: 'var(--color-black)',
            fontWeight: 600,
          }}
        >
          {playing ? 'PAUSE' : 'PLAY'}
        </button>

        <div
          style={{
            flex: 1,
            height: '4px',
            backgroundColor: 'rgba(241, 238, 231, 0.18)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress * 100}%`,
              backgroundColor: 'var(--color-accent)',
            }}
          />
        </div>

        <span className="text-ui" style={{ opacity: 0.65 }}>
          {(progress * 12).toFixed(1)}S / 12.0S
        </span>
      </div>
    </dialog>
  );
}
