import { useState } from 'react';
import { FAQ_ITEMS } from '../data/siteData';
import { TicketOdometerButton } from './OdometerButton';
import { PixelSeam } from './PixelSeam';
import { SplitLine } from './SplitLine';

interface FaqSectionProps {
  onGetAccess: () => void;
}

export function FaqSection({ onGetAccess }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>('q1');

  return (
    <section
      id="faq"
      style={{ backgroundColor: '#1b1b1b' }}
      data-minimap="dark-panel"
    >
      <PixelSeam direction="light-to-dark" darkColor="#1b1b1b" lightColor="#f1eee7" />

      <div className="faq-section" style={{ paddingTop: 'clamp(44px, 5vw, 72px)' }}>
        <div className="container">
          <div className="faq-grid">
            <div className="faq-sticky">
              <h2 className="text-headline-20" style={{ color: '#ffffff' }} data-minimap="heading">
                <SplitLine>Before you buy</SplitLine>
              </h2>

              <div className="faq-sticky-cta" data-minimap="button">
                <TicketOdometerButton
                  leftLabel="GET"
                  rightLabel="ACCESS"
                  variant="light"
                  showPing
                  notchX="46%"
                  href="#pricing"
                  onClick={onGetAccess}
                />
              </div>
            </div>

            <div>
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`faq-item ${isOpen ? 'is-open' : ''}`}
                    data-minimap="text"
                  >
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                    >
                      <span className="text-ui" style={{ color: 'rgba(241, 238, 231, 0.45)' }}>
                        {item.code}
                      </span>
                      <span style={{ fontSize: '18px', fontWeight: 500 }}>
                        {item.question}
                      </span>
                      <span className="faq-toggle-box text-ui-20" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>

                    <div className="faq-answer-panel">
                      <div className="faq-answer-inner">
                        <p className="faq-answer-copy text-body-10">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
