import { useEffect, useState } from 'react';
import { clamp01 } from '../utils/scrollMath';

const expeditionStops = [
  { id: 'top', label: 'Overview' },
  { id: 'about', label: 'Architecture' },
  { id: 'expertise', label: 'Toolstack' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'journal-preview', label: 'Journal' },
  { id: 'contact', label: 'Contact' },
];

export function ChapterWayfinder() {
  const [activeId, setActiveId] = useState('top');
  const [trailProgress, setTrailProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      const anchorY = window.innerHeight * 0.4;
      let current = expeditionStops[0].id;
      for (const stop of expeditionStops) {
        const el = document.getElementById(stop.id);
        if (el && el.getBoundingClientRect().top <= anchorY) {
          current = stop.id;
        }
      }
      setActiveId(current);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setTrailProgress(maxScroll > 0 ? clamp01(window.scrollY / maxScroll) : 0);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <aside
      aria-label="Safari expedition chapter wayfinder"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 items-stretch gap-2 rounded-sm border border-white/15 bg-[#0D0B09]/88 p-2.5 backdrop-blur-sm 2xl:flex no-print"
    >
      {/* Continuous Vertical Safari Trail Progress Track */}
      <div aria-hidden="true" className="w-[2px] self-stretch bg-white/12">
        <div
          className="h-full w-full origin-top bg-[#E08A3C] transition-transform duration-75"
          style={{ transform: `scaleY(${Math.max(0.08, trailProgress)})` }}
        />
      </div>

      <div className="flex flex-col gap-1">
        {expeditionStops.map((stop) => {
          const isActive = stop.id === activeId;
          return (
            <a
              key={stop.id}
              href={`#${stop.id}`}
              className={`px-2 py-1 font-mono text-[10px] transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#E08A3C] text-[#0D0B09] font-semibold'
                  : 'text-[#BFB6A9] hover:text-[#F5F0E6]'
              }`}
            >
              {stop.label}
            </a>
          );
        })}
      </div>
    </aside>
  );
}
