interface OdometerNumberProps {
  value: string | number;
  className?: string;
  durationMs?: number;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Smooth vertical rolling digit drum (0-9 stack per numeric digit).
 * Non-numeric characters (~, €, space) render inline cleanly.
 */
export function OdometerNumber({
  value,
  className = '',
  durationMs = 540,
}: OdometerNumberProps) {
  const str = String(value);

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontVariantNumeric: 'tabular-nums',
      }}
      aria-label={str}
    >
      {Array.from(str).map((char, idx) => {
        const digit = Number(char);
        const isDigit = char >= '0' && char <= '9' && !Number.isNaN(digit);

        if (!isDigit) {
          return (
            <span key={`sym-${idx}`} aria-hidden="true">
              {char}
            </span>
          );
        }

        return (
          <span
            key={`dig-${idx}`}
            aria-hidden="true"
            style={{
              display: 'inline-block',
              height: '1em',
              lineHeight: '1em',
              overflow: 'hidden',
              verticalAlign: 'bottom',
            }}
          >
            <span
              style={{
                display: 'flex',
                flexDirection: 'column',
                transform: `translateY(-${digit * 10}%)`,
                transition: `transform ${durationMs}ms cubic-bezier(0.23, 1, 0.32, 1)`,
                transitionDelay: `${idx * 35}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span
                  key={d}
                  style={{
                    display: 'block',
                    height: '1em',
                    lineHeight: '1em',
                  }}
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
