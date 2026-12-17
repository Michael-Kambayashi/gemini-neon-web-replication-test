import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';

function OdometerLabel({ text }: { text: string }) {
  return (
    <span aria-label={text} style={{ display: 'inline-flex' }}>
      {Array.from(text).map((char, i) => {
        const displayChar = char === ' ' ? '\u00A0' : char;
        return (
          <span key={`${i}-${char}`} className="odometer-char" aria-hidden="true">
            <span
              className="odometer-char-track"
              style={{ transitionDelay: `${i * 18}ms` }}
            >
              <span>{displayChar}</span>
              <span>{displayChar}</span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

interface TicketButtonProps {
  leftLabel: string;
  rightLabel: string;
  variant?: 'dark' | 'light';
  showPing?: boolean;
  notchX?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  ariaLabel?: string;
}

export function TicketOdometerButton({
  leftLabel,
  rightLabel,
  variant = 'dark',
  showPing = false,
  notchX = '44%',
  href,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
}: TicketButtonProps) {
  const classes = `odometer-btn btn-ticket ticket-notches ${
    variant === 'dark' ? 'btn-ticket-dark' : 'btn-ticket-light'
  } ${className}`;

  const content = (
    <>
      <span className="btn-ticket-half">
        <OdometerLabel text={leftLabel} />
      </span>
      <span className="btn-ticket-divider" aria-hidden="true" />
      <span className="btn-ticket-half btn-ticket-half-right">
        <OdometerLabel text={rightLabel} />
        {showPing && (
          <span className="status-dot-wrap btn-ticket-ping" aria-hidden="true">
            <span className="status-dot-ping" />
            <span className="status-dot-core" />
          </span>
        )}
      </span>
    </>
  );

  const style = { ['--notch-x' as string]: notchX };

  if (href) {
    const anchorProps: AnchorHTMLAttributes<HTMLAnchorElement> = {
      href,
      className: classes,
      style,
      'aria-label': ariaLabel ?? `${leftLabel} ${rightLabel}`,
      onClick: (e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      },
    };
    return <a {...anchorProps}>{content}</a>;
  }

  const buttonProps: ButtonHTMLAttributes<HTMLButtonElement> = {
    type,
    className: classes,
    style,
    onClick,
    'aria-label': ariaLabel ?? `${leftLabel} ${rightLabel}`,
  };
  return <button {...buttonProps}>{content}</button>;
}

interface SolidButtonProps {
  label: string;
  onClick?: () => void;
  className?: string;
  showPlayIcon?: boolean;
}

export function SolidOdometerButton({
  label,
  onClick,
  className = '',
  showPlayIcon = false,
}: SolidButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`odometer-btn btn-solid-light ${className}`}
    >
      {showPlayIcon && (
        <svg
          width="11"
          height="12"
          viewBox="0 0 11 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M1 1.2L10 6L1 10.8V1.2Z" />
        </svg>
      )}
      <OdometerLabel text={label} />
    </button>
  );
}
