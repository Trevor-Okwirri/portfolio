import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { clamp01 } from '../utils/scrollMath';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPath: string;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateJournal: () => void;
  onOpenCv: () => void;
}

const navLinks = [
  { label: 'Narrative', sectionId: 'about' },
  { label: 'Expertise', sectionId: 'expertise' },
  { label: 'Experience', sectionId: 'experience' },
  { label: 'Projects', sectionId: 'projects' },
];

export function Navbar({
  currentPath,
  onNavigateHome,
  onNavigateJournal,
  onOpenCv,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const isJournalRoute = currentPath.startsWith('/journal');

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? clamp01(window.scrollY / maxScroll) : 0);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentPath]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0B09]/92 backdrop-blur-md no-print">
      <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:gap-5 lg:gap-8">
        {/* Zone 1: Architectural geometric monogram + executive wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome();
          }}
          aria-label="Trevor Okwirri — Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E08A3C]"
        >
          <BrandLogo variant="header" tone="light" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 text-[13px] font-medium text-[#BFB6A9] lg:gap-7 lg:text-sm"
        >
          {navLinks.map((link) => (
            <a
              key={link.sectionId}
              href={`/#${link.sectionId}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome(link.sectionId);
              }}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F5F0E6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E08A3C]"
            >
              {link.label}
            </a>
          ))}

          <a
            href="/journal"
            onClick={(e) => {
              e.preventDefault();
              onNavigateJournal();
            }}
            aria-current={isJournalRoute ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E08A3C] ${
              isJournalRoute
                ? 'text-[#E08A3C]'
                : 'hover:text-[#F5F0E6]'
            }`}
          >
            Journal
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('contact');
            }}
            className="hidden md:inline-flex items-center justify-center rounded-sm bg-[#F5F0E6] px-4 py-2 text-xs font-semibold text-[#0D0B09] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E08A3C] hover:text-[#0D0B09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E08A3C]"
          >
            Let&apos;s Connect
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 text-[#F5F0E6] md:hidden hover:border-white/30 focus-visible:outline-2 focus-visible:outline-[#E08A3C]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hairline Horizon Expedition Progress Bar */}
      <div aria-hidden="true" className="h-[2px] w-full bg-white/5">
        <div
          className="h-full origin-left bg-[#E08A3C] transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-[#120F0C] px-5 py-5 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.sectionId}
                href={`/#${link.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigateHome(link.sectionId);
                }}
                className="py-2 text-base font-medium text-[#E0D8CC] hover:text-[#F5F0E6]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/journal"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateJournal();
              }}
              className="py-2 text-base font-medium text-[#E08A3C] hover:text-[#F5F0E6]"
            >
              Journal
            </a>
            <div className="mt-3 flex flex-col gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCv();
                }}
                className="w-full rounded-sm border border-white/20 px-4 py-2.5 text-sm font-medium text-[#F5F0E6] hover:border-[#E08A3C]"
              >
                Inspect &amp; Download CV
              </button>
              <a
                href="/#contact"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigateHome('contact');
                }}
                className="w-full rounded-sm bg-[#F5F0E6] px-4 py-2.5 text-center text-sm font-semibold text-[#0D0B09]"
              >
                Let&apos;s Connect
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
