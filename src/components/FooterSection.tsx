import { useRef, useState, type FormEvent } from 'react';
import { FingerprintMark } from './FingerprintMark';
import { TicketOdometerButton } from './OdometerButton';

interface FooterSectionProps {
  onOpenReadme: () => void;
  onNavigate: (href: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FooterSection({ onOpenReadme, onNavigate }: FooterSectionProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [legalNote, setLegalNote] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur();

    const cleaned = email.trim();
    if (!cleaned || !EMAIL_RE.test(cleaned)) {
      setSubscribed(false);
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setErrorMsg(null);
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="footer-section" data-minimap="light-panel">
      <div className="container">
        <div className="footer-top-grid">
          <div data-minimap="text">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <FingerprintMark size={26} />
              <span className="text-ui" style={{ fontWeight: 600 }}>
                THE CONTENT ARCHITECTURE
              </span>
            </div>
            <p
              className="text-body-10"
              style={{
                color: 'var(--color-dark-grey)',
                marginTop: '14px',
                maxWidth: '34ch',
              }}
            >
              Agent-ready Sanity CMS starter architecture for Next.js and Astro
              design engineers.
            </p>
          </div>

          <div>
            <div className="text-ui" style={{ color: 'var(--color-dark-grey)' }}>
              RELEASE NOTES &amp; UPDATES
            </div>

            <form
              className="footer-newsletter-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <input
                ref={inputRef}
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="your@email.com"
                aria-label="Email address for updates"
                className="footer-input"
                data-minimap="text"
              />
              <span data-minimap="button" style={{ display: 'inline-flex' }}>
                <TicketOdometerButton
                  type="submit"
                  leftLabel="STAY"
                  rightLabel="UPDATED"
                  variant="dark"
                  notchX="44%"
                />
              </span>
            </form>

            {errorMsg && (
              <div
                className="text-caption-10"
                role="alert"
                style={{ color: '#b42318', marginTop: '10px' }}
              >
                {errorMsg}
              </div>
            )}

            {subscribed && (
              <div
                className="text-caption-10"
                role="status"
                style={{ color: 'var(--color-accent)', marginTop: '10px' }}
              >
                Subscribed. You&apos;ll receive release diffs and edition updates.
              </div>
            )}
          </div>

          <div>
            <div
              className="text-ui"
              style={{ color: 'var(--color-dark-grey)', marginBottom: '12px' }}
            >
              Resources
            </div>
            <ul
              style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <li>
                <button
                  type="button"
                  className="text-ui"
                  onClick={onOpenReadme}
                >
                  BLOG
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="text-ui"
                  onClick={() => onNavigate('#the-repo')}
                >
                  ROADMAP
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div
              className="text-ui"
              style={{ color: 'var(--color-dark-grey)', marginBottom: '12px' }}
            >
              Legal
            </div>
            <ul
              style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <li>
                <button
                  type="button"
                  className="text-ui"
                  onClick={() =>
                    setLegalNote(
                      'Privacy Policy: Zero third-party tracking cookies stored.'
                    )
                  }
                >
                  PRIVACY POLICY
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="text-ui"
                  onClick={() =>
                    setLegalNote(
                      'Terms of Service: Unlimited personal & commercial builds per license.'
                    )
                  }
                >
                  TERMS OF SERVICE
                </button>
              </li>
            </ul>
            {legalNote && (
              <p
                className="text-caption-10"
                style={{ color: 'var(--color-dark-grey)', marginTop: '10px' }}
              >
                {legalNote}
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom text-ui">
          <span>© 2026 THE CONTENT ARCHITECTURE</span>
          <span>BUILT FOR NEXT.JS 16 &amp; ASTRO 7 + SANITY 7</span>
        </div>
      </div>
    </footer>
  );
}
