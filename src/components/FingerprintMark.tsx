interface FingerprintMarkProps {
  size?: number;
  className?: string;
}

/**
 * Borderless monochrome diagonal-wave grid fingerprint emblem.
 */
export function FingerprintMark({ size = 26, className = '' }: FingerprintMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 8.5C4.5 6.8 6.8 4.4 8.5 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M2.5 13C6.2 10.6 10.4 6.2 13 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M2.5 17.5C6.8 14.2 9.4 10.2 12.2 7.2C14.5 4.7 16 3.5 17.5 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M2.5 22C6.8 19.2 9.2 14.5 12.5 11.2C15.8 7.9 19.2 5.6 22 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M4 23.5C7.6 21 10.6 17.4 13.8 14.2C17 11 20.8 7.8 23.5 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8.5 23.5C11.5 20.8 14.2 17.8 17.2 14.8C20.2 11.8 21.8 10 23.5 8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13 23.5C15.8 20.5 18.6 18 23.5 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.5 23.5C19.6 21.4 21.4 19.6 23.5 17.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
