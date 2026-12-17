import { useState } from 'react';
import {
  PRICING_EDITIONS,
  PRICING_SHARED_ITEMS,
  type EditionKey,
} from '../data/siteData';
import { TicketOdometerButton } from './OdometerButton';
import { OdometerNumber } from './OdometerNumber';
import { PixelSeam } from './PixelSeam';
import { SplitLine } from './SplitLine';

const AVATAR_SVGS = [
  { id: 1, shapes: 'M7 26C9 20 23 20 25 26 M16 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10z' },
  { id: 2, shapes: 'M6 27C8 19 24 19 26 27 M16 14a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z' },
  { id: 3, shapes: 'M7 26C10 21 22 21 25 26 M16 15a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6z' },
  { id: 4, shapes: 'M6 26C9 20 23 20 26 26 M16 14.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z' },
  { id: 5, shapes: 'M7 27C9 20 23 20 25 27 M16 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10z' },
];

export function PricingSection() {
  const [edition, setEdition] = useState<EditionKey>('nextjs');
  const [pricePulse, setPricePulse] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const activeEdition = PRICING_EDITIONS[edition];

  const handleSwitchEdition = (next: EditionKey) => {
    if (next === edition) return;
    setEdition(next);
    setCheckoutNotice(null);
    setPricePulse(true);
    setTimeout(() => setPricePulse(false), 380);
  };

  return (
    <section
      id="pricing"
      className="pricing-section-wrap"
      data-minimap="light-panel"
    >
      <PixelSeam direction="dark-to-light" darkColor="#232323" lightColor="#f1eee7" />

      <div className="pricing-section">
        <div className="container">
          <div
            className="text-ui"
            style={{ color: 'var(--color-dark-grey)', marginBottom: '12px' }}
            data-minimap="text"
          >
            04 / LICENSING
          </div>

          <h2 className="text-headline-20" data-minimap="heading">
            <SplitLine>Two editions. One architecture.</SplitLine>
            <SplitLine delayMs={80}>
              <span style={{ color: 'var(--color-dark-grey)' }}>Lifetime updates.</span>
            </SplitLine>
          </h2>

          <div className="pricing-trust-row">
            <div className="pricing-avatars" aria-hidden="true">
              {AVATAR_SVGS.map((av, idx) => (
                <div key={av.id} className="pricing-avatar">
                  <svg viewBox="0 0 32 32" width="100%" height="100%" fill="none">
                    <rect
                      width="32"
                      height="32"
                      fill={idx % 2 === 0 ? '#232323' : '#3a3936'}
                    />
                    <path
                      d={av.shapes}
                      stroke="#f1eee7"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              ))}
            </div>
            <span className="text-ui" style={{ color: 'var(--color-dark-grey)' }}>
              TRUSTED BY 60+ ENGINEERS
            </span>
          </div>

          <div className="pricing-ticket ticket-notches" data-minimap="card">
            {/* Left Price Column */}
            <div className="pricing-ticket-left">
              <div>
                <div className="text-ui" style={{ color: 'rgba(241, 238, 231, 0.58)' }}>
                  ONE-TIME, PER EDITION
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginTop: '24px',
                  }}
                >
                  <span
                    className="text-ui-20"
                    style={{
                      textDecoration: 'line-through',
                      color: 'rgba(241, 238, 231, 0.42)',
                    }}
                  >
                    €549
                  </span>
                  <span className="pricing-save-pill">SAVE €250</span>
                </div>
              </div>

              <div
                className="text-display-10"
                style={{
                  marginTop: '24px',
                  fontSize: 'clamp(96px, 9.5vw, 150px)',
                  transition: 'transform 320ms var(--ease-expo)',
                  transform: pricePulse ? 'scale(1.04)' : 'scale(1)',
                }}
              >
                <OdometerNumber value={pricePulse ? '€549' : '€299'} />
              </div>
            </div>

            {/* Right Features + Bottom-Right Inline Switcher & CTA */}
            <div className="pricing-ticket-right">
              <div className="pricing-list">
                <div className="pricing-list-item" data-minimap="text">
                  <span className="text-ui" style={{ color: 'rgba(241, 238, 231, 0.45)' }}>
                    01
                  </span>
                  <span>{activeEdition.firstFeature}</span>
                </div>

                {PRICING_SHARED_ITEMS.map((item, idx) => (
                  <div key={item} className="pricing-list-item" data-minimap="text">
                    <span className="text-ui" style={{ color: 'rgba(241, 238, 231, 0.45)' }}>
                      {String(idx + 2).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div>
                <div className="pricing-actions-row">
                  <div
                    className="pricing-edition-switch"
                    role="tablist"
                    aria-label="Select kit edition"
                    data-minimap="button"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={edition === 'nextjs'}
                      className={`pricing-edition-btn ${edition === 'nextjs' ? 'is-active' : ''}`}
                      onClick={() => handleSwitchEdition('nextjs')}
                    >
                      NEXT.JS
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={edition === 'astro'}
                      className={`pricing-edition-btn ${edition === 'astro' ? 'is-active' : ''}`}
                      onClick={() => handleSwitchEdition('astro')}
                    >
                      ASTRO
                    </button>
                  </div>

                  <span data-minimap="button" style={{ display: 'inline-flex' }}>
                    <TicketOdometerButton
                      leftLabel="GET"
                      rightLabel="ACCESS"
                      variant="light"
                      showPing
                      notchX="46%"
                      href={`#checkout-${edition}`}
                      onClick={() =>
                        setCheckoutNotice(
                          `${activeEdition.label} Edition (€299) selected — private GitHub invite checkout ready.`
                        )
                      }
                    />
                  </span>
                </div>

                {checkoutNotice && (
                  <div
                    className="text-caption-10"
                    role="status"
                    style={{
                      color: 'var(--color-accent)',
                      marginTop: '12px',
                      textAlign: 'right',
                    }}
                  >
                    {checkoutNotice}
                  </div>
                )}
              </div>
            </div>
          </div>

          <p
            className="text-caption-10"
            style={{
              color: 'var(--color-dark-grey)',
              marginTop: '16px',
            }}
          >
            {activeEdition.footnote}
          </p>
        </div>
      </div>
    </section>
  );
}
