import { useEffect, useState } from 'react';
import { MARQUEE_TEXT, NAV_ITEMS, type NavItem } from '../data/siteData';
import { FingerprintMark } from './FingerprintMark';

interface FloatingNavProps {
  onNavigate: (href: string) => void;
  onOpenReadme: () => void;
}

export function FloatingNav({ onNavigate, onOpenReadme }: FloatingNavProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const ids = NAV_ITEMS.filter((n) => n.action === 'scroll').map((n) => n.id);
    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleItemClick = (item: NavItem) => {
    setMobileOpen(false);
    if (item.action === 'readme') {
      onOpenReadme();
      return;
    }
    onNavigate(item.href);
  };

  return (
    <header className="floating-nav-wrap">
      <nav className="floating-nav checkerboard-surface" aria-label="Primary">
        <div className="floating-nav-top">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('#top');
            }}
            aria-label="Scroll to top"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '2px 4px',
              borderRadius: '6px',
              color: 'var(--color-off-white)',
            }}
          >
            <FingerprintMark size={24} />
          </button>

          <div className="floating-nav-links">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item)}
                className={`floating-nav-link ${activeId === item.id ? 'is-active' : ''}`}
              >
                <span>{item.label}</span>
                {item.hasPing && (
                  <span className="status-dot-wrap floating-nav-sup-dot" aria-hidden="true">
                    <span className="status-dot-ping" />
                    <span className="status-dot-core" />
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="floating-nav-mobile-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            <span>Menu</span>
            <span>{mobileOpen ? '−' : '+'}</span>
          </button>
        </div>

        <div className={`floating-nav-mobile-drawer ${mobileOpen ? 'is-open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              className={`floating-nav-link ${activeId === item.id ? 'is-active' : ''}`}
              style={{ justifyContent: 'space-between', width: '100%' }}
            >
              <span>{item.label}</span>
              {item.hasPing && (
                <span className="status-dot-wrap" aria-hidden="true">
                  <span className="status-dot-ping" />
                  <span className="status-dot-core" />
                </span>
              )}
            </button>
          ))}
        </div>

        <div
          className="floating-nav-marquee"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('#pricing')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('#pricing');
            }
          }}
          aria-label="Jump to Black Friday pricing"
        >
          <div className="floating-nav-marquee-inner">
            <div className="floating-nav-marquee-track">
              {[0, 1, 2, 3].map((idx) => (
                <span key={idx} className="floating-nav-marquee-item">
                  <span>{MARQUEE_TEXT}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
