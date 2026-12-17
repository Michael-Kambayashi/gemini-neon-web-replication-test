import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { FloatingNav } from './components/FloatingNav';
import { ScrollMinimap } from './components/ScrollMinimap';
import { HeroSection } from './components/HeroSection';
import { HoursBreakdownSection } from './components/HoursBreakdownSection';
import { FeaturesSection } from './components/FeaturesSection';
import { RepoIdeSection } from './components/RepoIdeSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { PreFooterEyeSection } from './components/PreFooterEyeSection';
import { FooterSection } from './components/FooterSection';
import { ReadmeDrawer } from './components/ReadmeDrawer';
import { ReelModal } from './components/ReelModal';

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [readmeOpen, setReadmeOpen] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (readmeOpen || reelOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [readmeOpen, reelOpen]);

  const scrollToY = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y);
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const scrollToHref = useCallback(
    (href: string) => {
      const lenis = lenisRef.current;
      if (href === '#top') {
        scrollToY(0);
        return;
      }

      if (href === '#hours' && window.innerWidth >= 960) {
        const heroStage = document.querySelector<HTMLElement>('.dive-hero-stage');
        if (heroStage) {
          const heroScrollSpan = Math.max(
            0,
            heroStage.offsetHeight - window.innerHeight
          );
          scrollToY(heroStage.offsetTop + heroScrollSpan + window.innerHeight * 0.14);
          return;
        }
      }

      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { offset: -24 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [scrollToY]
  );

  return (
    <>
      <FloatingNav
        onNavigate={scrollToHref}
        onOpenReadme={() => setReadmeOpen(true)}
      />

      <ScrollMinimap onScrollToY={scrollToY} />

      <main>
        <div className="dive-track">
          <HeroSection
            onGetAccess={() => scrollToHref('#pricing')}
            onOpenReel={() => setReelOpen(true)}
            onScrollDown={() => scrollToHref('#hours')}
          />

          <HoursBreakdownSection />
        </div>

        <FeaturesSection />

        <RepoIdeSection onGetAccess={() => scrollToHref('#pricing')} />

        <ShowcaseSection />

        <PricingSection />

        <FaqSection onGetAccess={() => scrollToHref('#pricing')} />

        <PreFooterEyeSection onGetAccess={() => scrollToHref('#pricing')} />
      </main>

      <FooterSection
        onOpenReadme={() => setReadmeOpen(true)}
        onNavigate={scrollToHref}
      />

      <ReadmeDrawer
        open={readmeOpen}
        onOpen={() => setReadmeOpen(true)}
        onClose={() => setReadmeOpen(false)}
      />

      <ReelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    </>
  );
}

export default App;
