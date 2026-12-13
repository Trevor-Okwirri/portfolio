import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skillsCatalog } from '../data/portfolio';
import { SkillItem } from '../types/portfolio';
import { splitSkillsByTrajectory } from '../utils/portfolioLogic';
import { ToolLogo } from './ToolLogo';

gsap.registerPlugin(ScrollTrigger);

type StackView = 'both' | 'current' | 'previous';

function ToolRow({ skill }: { skill: SkillItem }) {
  const isCurrent = skill.trajectoryRole === 'alignment';

  return (
    <article className="tool-spec-row group relative border-b border-white/14 py-3.5 transition-colors duration-200 hover:border-white/30 sm:py-4">
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        <ToolLogo
          logoId={skill.logoId}
          className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-6 sm:w-6"
        />
        <h4 className="truncate text-[13px] font-medium tracking-tight text-[#F4F1EA] transition-transform duration-200 group-hover:translate-x-1 sm:text-[15px]">
          {skill.name}
        </h4>
      </div>

      {/* Scroll-drawn & hover-illuminated architectural baseline sweep */}
      <div
        aria-hidden="true"
        className={`tool-trace-line pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left transition-opacity duration-200 ${
          isCurrent
            ? 'bg-gradient-to-r from-[#E08A3C]/85 via-[#E08A3C]/35 to-transparent opacity-70 group-hover:opacity-100'
            : 'bg-gradient-to-r from-[#F4F1EA]/65 via-[#F4F1EA]/25 to-transparent opacity-55 group-hover:opacity-100'
        }`}
      />
    </article>
  );
}

export function ExpertiseSection() {
  const [stackView, setStackView] = useState<StackView>('both');

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const currentScrollRef = useRef<HTMLDivElement | null>(null);
  const previousScrollRef = useRef<HTMLDivElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const currentBandRef = useRef<HTMLDivElement | null>(null);
  const previousBandRef = useRef<HTMLDivElement | null>(null);

  const { alignment: currentTools, foundation: previousTools } = useMemo(
    () => splitSkillsByTrajectory(skillsCatalog, 'all'),
    []
  );

  // Split the 12 Current tools cleanly across two opposing seamless marquee rows (zero Used Before items)
  const currentRowOneHalf = useMemo(() => {
    const rowOne = currentTools.slice(0, 6);
    return [...rowOne, ...rowOne];
  }, [currentTools]);

  const currentRowTwoHalf = useMemo(() => {
    const rowTwo = currentTools.slice(6);
    return [...rowTwo, ...rowTwo];
  }, [currentTools]);

  // 1. Continuous CSS marquee tapes layered with scroll-velocity GSAP scrub
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (!sectionRef.current) return;

      if (currentScrollRef.current) {
        gsap.fromTo(
          currentScrollRef.current,
          { xPercent: 0 },
          {
            xPercent: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      if (previousScrollRef.current) {
        gsap.fromTo(
          previousScrollRef.current,
          { xPercent: -12 },
          {
            xPercent: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  // 2. Scroll-scrubbed perspective glide & hairline trace reveal across separated bands
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (!stageContainerRef.current) return;

      const animateBand = (el: HTMLDivElement | null) => {
        if (!el) return;

        gsap.fromTo(
          el,
          {
            transformPerspective: 1200,
            rotateX: 6,
            y: 28,
            opacity: 0.65,
          },
          {
            transformPerspective: 1200,
            rotateX: 0,
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 98%',
              end: 'top 70%',
              scrub: 0.5,
            },
          }
        );

        const traces = el.querySelectorAll('.tool-trace-line');
        if (traces.length > 0) {
          gsap.fromTo(
            traces,
            { scaleX: 0.08 },
            {
              scaleX: 1,
              stagger: 0.02,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top 96%',
                end: 'top 64%',
                scrub: 0.5,
              },
            }
          );
        }
      };

      animateBand(currentBandRef.current);
      animateBand(previousBandRef.current);

      // Clean tactile reveal when toggling between Current & Used Before views
      const rows = stageContainerRef.current.querySelectorAll('.tool-spec-row');
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0.3, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            stagger: 0.018,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [stackView]);

  return (
    <div
      id="expertise"
      ref={sectionRef}
      data-testid="expertise-tools-stage"
      className="scroll-mt-16 pt-8 pb-20 text-[#F4F1EA] sm:pt-12 md:pb-24"
    >
      {/* Dual-Row Current Stack Live Motion + Scroll-Accelerated Marquee */}
      <div
        aria-label="Two opposing continuous and scroll-accelerated ribbons of active data engineering, machine learning, and analytics tools"
        className="marquee-group space-y-3 border-y border-white/14 bg-[#090B0E]/60 py-5 backdrop-blur-sm md:py-6"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 font-mono text-[11px] text-[#C8C0B4] sm:px-6">
          <span className="text-[#E08A3C]">
            Current Stack · Data Engineering, ML &amp; Analytics
          </span>
          <span className="hidden sm:inline">Live motion + scroll velocity</span>
        </div>

        {/* Row 01: Current Data Engineering & Pipeline Tools gliding leftward */}
        <div className="overflow-hidden">
          <div ref={currentScrollRef} className="will-change-transform">
            <div className="marquee-track-left flex w-max will-change-transform">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`curr-row1-half-${copyIdx}`}
                  className="flex shrink-0 items-center gap-3 pr-3"
                >
                  {currentRowOneHalf.map((tool, idx) => (
                    <div
                      key={`curr-r1-${copyIdx}-${tool.name}-${idx}`}
                      className="flex shrink-0 items-center gap-2.5 rounded-sm border border-[#E08A3C]/32 bg-[#0D1015]/84 px-3.5 py-2"
                    >
                      <ToolLogo logoId={tool.logoId} className="h-4.5 w-4.5 shrink-0" />
                      <span className="text-xs font-medium whitespace-nowrap text-[#F4F1EA]">
                        {tool.name}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 02: Current ML, Deep Learning & BI Tools gliding rightward */}
        <div className="overflow-hidden pt-0.5">
          <div ref={previousScrollRef} className="will-change-transform">
            <div className="marquee-track-right flex w-max will-change-transform">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`curr-row2-half-${copyIdx}`}
                  className="flex shrink-0 items-center gap-3 pr-3"
                >
                  {currentRowTwoHalf.map((tool, idx) => (
                    <div
                      key={`curr-r2-${copyIdx}-${tool.name}-${idx}`}
                      className="flex shrink-0 items-center gap-2.5 rounded-sm border border-[#E08A3C]/26 bg-[#0D1015]/82 px-3.5 py-2"
                    >
                      <ToolLogo logoId={tool.logoId} className="h-4.5 w-4.5 shrink-0" />
                      <span className="text-xs font-medium whitespace-nowrap text-[#F4F1EA]">
                        {tool.name}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Separated Unboxed Architectural Tool Bands floating over the darkened savanna horizon */}
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 md:mt-14">
        <div className="flex flex-col gap-4 border-b border-white/16 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[#E08A3C]">
              Engineering Toolstack
            </p>
            <h3 className="mt-1.5 font-editorial text-2xl font-medium tracking-tight text-[#F4F1EA] sm:text-3xl">
              Current Stack &amp; Prior Production Tools
            </h3>
          </div>

          <div
            role="group"
            aria-label="Filter tools by stack phase"
            className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto"
          >
            <button
              type="button"
              aria-pressed={stackView === 'both'}
              onClick={() => setStackView('both')}
              className={`min-h-[40px] rounded-sm px-2.5 py-2 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors sm:px-3.5 sm:text-xs focus-visible:outline-2 focus-visible:outline-[#E08A3C] ${
                stackView === 'both'
                  ? 'bg-[#E08A3C] font-semibold text-[#090B0E]'
                  : 'border border-white/18 bg-[#090B0E]/65 text-[#D6D9DF] hover:text-[#F4F1EA]'
              }`}
            >
              All ({currentTools.length + previousTools.length})
            </button>
            <button
              type="button"
              aria-pressed={stackView === 'current'}
              onClick={() => setStackView('current')}
              className={`min-h-[40px] rounded-sm px-2.5 py-2 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors sm:px-3.5 sm:text-xs focus-visible:outline-2 focus-visible:outline-[#E08A3C] ${
                stackView === 'current'
                  ? 'bg-[#E08A3C] font-semibold text-[#090B0E]'
                  : 'border border-white/18 bg-[#090B0E]/65 text-[#D6D9DF] hover:text-[#F4F1EA]'
              }`}
            >
              Current ({currentTools.length})
            </button>
            <button
              type="button"
              aria-pressed={stackView === 'previous'}
              onClick={() => setStackView('previous')}
              className={`min-h-[40px] rounded-sm px-2.5 py-2 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors sm:px-3.5 sm:text-xs focus-visible:outline-2 focus-visible:outline-[#E08A3C] ${
                stackView === 'previous'
                  ? 'bg-[#F4F1EA] font-semibold text-[#090B0E]'
                  : 'border border-white/18 bg-[#090B0E]/65 text-[#D6D9DF] hover:text-[#F4F1EA]'
              }`}
            >
              Used Before ({previousTools.length})
            </button>
          </div>
        </div>

        <div ref={stageContainerRef} className="mt-9 space-y-12 md:mt-10 md:space-y-14">
          {/* Section A: Current Stack (Data Engineering, ML & Analytics — 4×3 clean grid on desktop) */}
          {stackView !== 'previous' && (
            <section
              ref={currentBandRef}
              aria-labelledby="current-tools-heading"
              className="will-change-transform"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E08A3C]/50 pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#E08A3C]">
                    Current Alignment
                  </p>
                  <h4
                    id="current-tools-heading"
                    className="mt-0.5 text-lg font-medium tracking-tight text-[#F4F1EA] sm:text-xl"
                  >
                    Data Engineering, Machine Learning &amp; Analytics
                  </h4>
                </div>
                <span className="font-mono text-xs whitespace-nowrap shrink-0 text-[#E08A3C] tabular-nums">
                  {currentTools.length} tools
                </span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-x-4 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-4">
                {currentTools.map((skill) => (
                  <ToolRow key={skill.name} skill={skill} />
                ))}
              </div>
            </section>
          )}

          {/* Section B: Used Before (Shipped Production Stack — 5×2 clean grid on desktop) */}
          {stackView !== 'current' && (
            <section
              ref={previousBandRef}
              aria-labelledby="previous-tools-heading"
              className="will-change-transform"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/32 pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#B8B1A6]">
                    Used Before
                  </p>
                  <h4
                    id="previous-tools-heading"
                    className="mt-0.5 text-lg font-medium tracking-tight text-[#E5DFD2] sm:text-xl"
                  >
                    Shipped Software, Databases &amp; Infrastructure
                  </h4>
                </div>
                <span className="font-mono text-xs whitespace-nowrap shrink-0 text-[#B8B1A6] tabular-nums">
                  {previousTools.length} tools
                </span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-x-4 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-5">
                {previousTools.map((skill) => (
                  <ToolRow key={skill.name} skill={skill} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
