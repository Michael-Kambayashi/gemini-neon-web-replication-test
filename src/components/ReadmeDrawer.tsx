import { useEffect, useRef, useState } from 'react';
import { README_SECTIONS } from '../data/siteData';

interface ReadmeDrawerProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function ReadmeDrawer({ open, onOpen, onClose }: ReadmeDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDrawerScroll = () => {
    const el = drawerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / max)));
  };

  const jumpToSection = (id: string) => {
    const el = drawerRef.current?.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <button
        type="button"
        className="readme-trigger text-ui"
        onClick={onOpen}
        aria-label="Open README maintainer note"
      >
        <span className="readme-trigger-label">LEARN MORE</span>
        <span className="readme-trigger-plus" aria-hidden="true">
          +
        </span>
      </button>

      {open && (
        <div
          className="readme-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="README Maintainer Note"
          onClick={onClose}
        >
          <div
            ref={drawerRef}
            className="readme-drawer"
            onClick={(e) => e.stopPropagation()}
            onScroll={handleDrawerScroll}
            data-lenis-prevent
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                paddingBottom: '18px',
                borderBottom: '1px solid rgba(35, 35, 35, 0.16)',
              }}
            >
              <div>
                <div className="text-ui" style={{ color: 'var(--color-dark-grey)' }}>
                  README / THE CONTENT ARCHITECTURE
                </div>
                <h2 className="text-headline-10" style={{ marginTop: '6px' }}>
                  A personal note from the maintainer
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-ui"
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-black)',
                  color: 'var(--color-off-white)',
                  whiteSpace: 'nowrap',
                }}
              >
                X CLOSE
              </button>
            </div>

            <div className="readme-drawer-grid">
              <nav className="readme-toc" aria-label="README sections">
                <div
                  className="text-ui"
                  style={{ color: 'var(--color-dark-grey)', marginBottom: '4px' }}
                >
                  CONTENTS
                </div>
                {README_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="text-ui"
                    style={{
                      textAlign: 'left',
                      padding: '6px 8px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(35, 35, 35, 0.06)',
                    }}
                    onClick={() => jumpToSection(sec.id)}
                  >
                    {sec.code}
                  </button>
                ))}
              </nav>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '42px' }}>
                {README_SECTIONS.map((sec, secIdx) => {
                  const threshold = secIdx / README_SECTIONS.length;
                  const revealOpacity = Math.max(
                    0.74,
                    Math.min(1, 0.74 + (scrollProgress + 0.35 - threshold) * 0.65)
                  );

                  return (
                    <article
                      key={sec.id}
                      id={sec.id}
                      style={{
                        opacity: revealOpacity,
                        transition: 'opacity 240ms ease',
                      }}
                    >
                      <div
                        className="text-ui"
                        style={{ color: 'var(--color-dark-grey)', marginBottom: '8px' }}
                      >
                        {sec.code}
                      </div>
                      <h3 style={{ fontSize: '26px', fontWeight: 500, marginBottom: '12px' }}>
                        {sec.title}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx} className="text-body-20">
                            {p}
                          </p>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
