import { useEffect, useRef, useState } from 'react';
import { HOURS_BREAKDOWN, HOURS_FLAT_ROWS } from '../data/siteData';
import { OdometerNumber } from './OdometerNumber';
import { SplitLine } from './SplitLine';

const TOTAL_ROWS = HOURS_FLAT_ROWS.length;

function AsciiRule() {
  return (
    <div className="hours-ascii-rule" aria-hidden="true">
      <span className="hours-ascii-plus">+</span>
      <span className="hours-ascii-dashes" />
      <span className="hours-ascii-plus">+</span>
    </div>
  );
}

export function HoursBreakdownSection() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  // -1 = ~00 (pre-unroll), 0..TOTAL_ROWS-1 = single active task row
  const [activeRowIndex, setActiveRowIndex] = useState(-1);
  const [manualLock, setManualLock] = useState(false);

  const prevRowRef = useRef(-1);
  const manualLockRef = useRef(false);
  manualLockRef.current = manualLock;

  useEffect(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    if (!trackEl || !stickyEl) return;

    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const isDesktop = window.innerWidth >= 960;
      const reducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!isDesktop || reducedMotion) {
        stickyEl.style.clipPath = '';
        stickyEl.style.pointerEvents = 'auto';
        stickyEl.dataset.minimapPortal = '115';
        if (paperRef.current) paperRef.current.style.transform = '';
        if (thumbRef.current) thumbRef.current.style.transform = '';
        const settledRow = TOTAL_ROWS - 1;
        if (!manualLockRef.current && prevRowRef.current !== settledRow) {
          prevRowRef.current = settledRow;
          setActiveRowIndex(settledRow);
        }
        return;
      }

      const trackRect = trackEl.getBoundingClientRect();
      const heroStageEl =
        trackEl.parentElement?.querySelector<HTMLElement>('.dive-hero-stage') ?? null;
      const heroScrollSpan = heroStageEl
        ? Math.max(1, heroStageEl.offsetHeight - window.innerHeight)
        : Math.max(1, window.innerHeight * 1.5);

      const diveProgress = Math.max(0, Math.min(1, -trackRect.top / heroScrollSpan));

      // Portal opens during diveProgress 0.38 -> 1.0
      const portalT = diveProgress <= 0.38 ? 0 : (diveProgress - 0.38) / 0.62;
      const portalRadiusPct = portalT * 115;

      stickyEl.dataset.minimapPortal = portalRadiusPct.toFixed(1);
      if (portalRadiusPct >= 114) {
        stickyEl.style.clipPath = 'none';
      } else {
        stickyEl.style.clipPath = `circle(${portalRadiusPct.toFixed(2)}% at 50% 50%)`;
      }
      stickyEl.style.pointerEvents = diveProgress >= 0.98 ? 'auto' : 'none';

      // Hours receipt scrub runs after diveProgress reaches 1.0
      const totalTrackScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const hoursScrollSpan = Math.max(1, totalTrackScroll - heroScrollSpan);
      const hoursProgress = Math.max(
        0,
        Math.min(1, (-trackRect.top - heroScrollSpan) / hoursScrollSpan)
      );

      // Update baseline sliding thumb directly on DOM ref (zero React re-renders)
      if (thumbRef.current) {
        const travelPct = hoursProgress * 316; // thumb width is 24% -> 76/24 * 100 = 316.6%
        thumbRef.current.style.transform = `translate3d(${travelPct.toFixed(2)}%, 0, 0)`;
      }

      // Feed ASCII receipt paper upward from baseline
      if (paperRef.current && viewportRef.current) {
        if (manualLockRef.current) {
          paperRef.current.style.transform = 'translate3d(0, 0px, 0)';
        } else {
          const paperH = paperRef.current.scrollHeight;
          const headerKeep = 78;
          const maxOffset = Math.max(0, paperH - headerKeep);
          const unrollT = Math.min(1, hoursProgress / 0.9);
          const offsetY = (1 - unrollT) * maxOffset;
          paperRef.current.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
        }
      }

      // Discrete odometer + single active task row step (triggers React state only on row change)
      if (!manualLockRef.current) {
        let nextRow = -1;
        if (hoursProgress >= 0.05) {
          const norm = Math.min(1, (hoursProgress - 0.05) / 0.88);
          nextRow = Math.min(TOTAL_ROWS - 1, Math.floor(norm * TOTAL_ROWS));
        }

        if (nextRow !== prevRowRef.current) {
          prevRowRef.current = nextRow;
          setActiveRowIndex(nextRow);
        }
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const currentHours =
    activeRowIndex < 0
      ? 0
      : HOURS_FLAT_ROWS[Math.min(TOTAL_ROWS - 1, activeRowIndex)].cumulativeHours;

  const selectRow = (rowIdx: number) => {
    setManualLock(true);
    prevRowRef.current = rowIdx;
    setActiveRowIndex(rowIdx);
    if (paperRef.current) {
      paperRef.current.style.transform = 'translate3d(0, 0px, 0)';
    }
  };

  let runningRowIdx = 0;

  return (
    <section ref={trackRef} id="hours" className="hours-track">
      <div
        ref={stickyRef}
        className="hours-sticky hours-section"
        data-minimap="light-panel"
        data-minimap-portal="0"
      >
        <div className="container hours-container">
          <div className="hours-grid">
            <div className="hours-left-col">
              <h2 className="text-headline-10" data-minimap="heading">
                <SplitLine>The page builder alone</SplitLine>
                <SplitLine delayMs={80}>costs you days.</SplitLine>
                <SplitLine delayMs={160}>Every single time.</SplitLine>
              </h2>

              <p
                className="text-body-10"
                data-minimap="text"
                style={{
                  color: 'var(--color-dark-grey)',
                  maxWidth: '42ch',
                  marginTop: '18px',
                }}
              >
                This is the part nobody quotes for and everybody rebuilds. Days gone
                before the real work starts.
              </p>

              <div className="hours-counter-row text-display-10" data-minimap="heading">
                <OdometerNumber
                  value={`~${String(currentHours).padStart(2, '0')}`}
                />
              </div>

              <div className="hours-meta-row" data-minimap="text">
                <span className="text-caption-10" style={{ color: 'var(--color-dark-grey)' }}>
                  HOURS LOST PER PROJECT
                </span>
                <span className="hours-pill">5 FULL DAYS</span>
              </div>
            </div>

            <div className="hours-receipt-col" data-minimap="receipt">
              <div className="hours-receipt-card">
                <div ref={viewportRef} className="hours-receipt-viewport">
                  <div ref={paperRef} className="hours-receipt-paper">
                    <AsciiRule />

                    <div className="hours-receipt-header">
                      <span className="hours-ascii-pipe" aria-hidden="true">
                        |
                      </span>
                      <span className="hours-receipt-header-inner">
                        <span>ESTIMATE</span>
                        <span>NEVER QUOTED</span>
                      </span>
                      <span className="hours-ascii-pipe" aria-hidden="true">
                        |
                      </span>
                    </div>

                    <AsciiRule />

                    <div
                      className="hours-receipt-body"
                      role="listbox"
                      aria-label="Setup breakdown by task"
                      onMouseLeave={() => setManualLock(false)}
                    >
                      {HOURS_BREAKDOWN.map((group) => (
                        <div key={group.day} className="hours-day-group">
                          <div className="hours-day-head">
                            <span className="hours-ascii-pipe" aria-hidden="true">
                              |
                            </span>
                            <span className="hours-day-head-inner">
                              <span>{group.day}</span>
                              <span>{group.summary}</span>
                            </span>
                            <span className="hours-ascii-pipe" aria-hidden="true">
                              |
                            </span>
                          </div>

                          <div className="hours-day-items">
                            {group.items.map((item) => {
                              const rowIdx = runningRowIdx;
                              runningRowIdx += 1;
                              const isActive = rowIdx === activeRowIndex;
                              return (
                                <div
                                  key={item.label}
                                  role="option"
                                  aria-selected={isActive}
                                  tabIndex={0}
                                  className={`hours-sub-row ${isActive ? 'is-active' : ''}`}
                                  onMouseEnter={() => selectRow(rowIdx)}
                                  onClick={() => selectRow(rowIdx)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      selectRow(rowIdx);
                                    }
                                  }}
                                >
                                  <span className="hours-ascii-pipe" aria-hidden="true">
                                    |
                                  </span>
                                  <span className="hours-sub-content">
                                    <span className="hours-sub-label">{item.label}</span>
                                    <span className="hours-row-leader" aria-hidden="true" />
                                    <span className="hours-sub-hours">{item.hours}</span>
                                  </span>
                                  <span className="hours-ascii-pipe" aria-hidden="true">
                                    |
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="hours-progress-track" aria-hidden="true">
                  <div ref={thumbRef} className="hours-progress-thumb" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
