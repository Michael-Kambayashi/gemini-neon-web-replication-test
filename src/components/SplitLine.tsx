import { useEffect, useRef, useState, type ReactNode } from 'react';

interface SplitLineProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  immediate?: boolean;
}

export function SplitLine({
  children,
  className = '',
  delayMs = 0,
  immediate = false,
}: SplitLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <span ref={ref} className={`split-line-wrap ${className}`}>
      <span
        className={`split-line ${visible ? 'is-visible' : ''}`}
        style={{ transitionDelay: `${delayMs}ms` }}
      >
        {children}
      </span>
    </span>
  );
}
