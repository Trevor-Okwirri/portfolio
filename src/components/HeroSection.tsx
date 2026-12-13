import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, BookOpen } from 'lucide-react';
import { safariMedia } from '../assets/safariMedia';
import { portfolioProfile } from '../data/portfolio';
import { computeHeroConvergence, computeParallaxOffset } from '../utils/scrollMath';
import { HeroWildlifeCanvas } from './HeroWildlifeCanvas';
import { PortraitStage } from './PortraitStage';
import { VectorFieldCanvas } from './VectorFieldCanvas';

interface HeroSectionProps {
  onNavigateJournal: () => void;
  customPortraitUrl: string | null;
  onUploadPortrait: (dataUrl: string | null) => void;
}

export function HeroSection({
  onNavigateJournal,
  customPortraitUrl,
  onUploadPortrait,
}: HeroSectionProps) {
  const [convergence, setConvergence] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setConvergence(
          computeHeroConvergence(window.scrollY, window.innerHeight)
        );
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const headlineShift = reducedMotion
    ? 0
    : computeParallaxOffset(convergence, -20);
  const portraitShift = reducedMotion
    ? 0
    : computeParallaxOffset(convergence, 14);
  const backdropShift = reducedMotion
    ? 0
    : computeParallaxOffset(convergence, 30);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-64px)] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#0D0B09] md:min-h-[620px] lg:min-h-[calc(100svh-64px)]"
    >
      {/* Full-Bleed Kenyan Savanna Dawn Backdrop + Synchronized Background Wildlife */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(0, ${backdropShift}px, 0) scale(${
            reducedMotion ? 1.02 : 1.04 + convergence * 0.05
          })`,
          opacity: reducedMotion ? 1 : Math.max(0.28, 1 - convergence * 0.72),
        }}
        className="pointer-events-none absolute inset-0 transition-transform duration-75 will-change-transform"
      >
        <img
          src={safariMedia.safariDawnHorizon}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[60%_center] opacity-85 sm:opacity-92"
        />

        {/* Living Savanna Wildlife Sequence grounded directly on the photo horizon */}
        <HeroWildlifeCanvas />
      </div>

      {/* Measured Atmospheric Scrim: Dark Obsidian Left for Copy, Open Savanna Center, Twilight Blend Right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D0B09]/92 via-[#0D0B09]/34 to-[#0D0B09]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0B09]/55 via-transparent to-[#0D0B09]/95"
      />

      {/* Sparse Atmospheric Wind & Signal Drift Canvas */}
      <VectorFieldCanvas convergence={convergence} />

      {/* Main Split Composition: Typographic Hook + Atmospheric Portrait (side-by-side from md/768px tablet up) */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 pt-6 pb-4 sm:px-6 md:py-10 lg:py-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-6 lg:gap-8">
          {/* Left Typographic Narrative */}
          <div
            style={{ transform: `translate3d(0, ${headlineShift}px, 0)` }}
            className="flex flex-col justify-center transition-transform duration-75 will-change-transform md:col-span-7"
          >
            <p className="font-mono text-[11px] tracking-wide text-[#E08A3C] sm:text-xs">
              Nairobi, Kenya · Software &amp; Data Systems
            </p>

            <h1 className="mt-2.5 max-w-xl font-editorial text-[clamp(1.95rem,4.1vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.028em] text-[#F5F0E6] [text-wrap:balance] sm:mt-3.5">
              From production code{' '}
              <span className="italic font-normal text-[#F1D5B1]">
                to intelligent data.
              </span>
            </h1>

            <p className="mt-3.5 max-w-lg text-[14.5px] leading-[1.6] text-[#E7DFD2] sm:mt-4 sm:text-[15.5px] lg:text-base">
              {portfolioProfile.heroSummary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3.5">
              <a
                href="#projects"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#F5F0E6] px-4 py-2.5 text-sm font-semibold text-[#0D0B09] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E08A3C] sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E08A3C]"
              >
                <span>View Projects</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onNavigateJournal}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#E08A3C]/70 bg-[#0D0B09]/70 px-4 py-2.5 text-sm font-medium text-[#F5F0E6] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E08A3C] hover:text-[#0D0B09] sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E08A3C]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Read Journal</span>
              </button>
            </div>
          </div>

          {/* Right Borderless Portrait Emerging from the Savanna Horizon */}
          <div
            style={{ transform: `translate3d(0, ${portraitShift}px, 0)` }}
            className="transition-transform duration-75 will-change-transform md:col-span-5"
          >
            <PortraitStage
              variant="hero"
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={onUploadPortrait}
            />
          </div>
        </div>
      </div>

      {/* Bottom Focus Ribbon */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="flex flex-col justify-between gap-2.5 border-t border-white/15 pt-3 text-xs text-[#D2C9BC] md:flex-row md:items-center md:gap-4">
          <p className="leading-relaxed">
            {portfolioProfile.focusAreas.join(' · ')}
          </p>
          <a
            href="#about"
            className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs text-[#F5F0E6] whitespace-nowrap shrink-0 hover:text-[#E08A3C]"
          >
            <span>Discover the Journey</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
