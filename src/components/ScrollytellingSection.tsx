import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pipelineStages } from '../data/portfolio';
import { resolveActiveChapter } from '../utils/scrollMath';
import { SafariTerrain3D } from './SafariTerrain3D';

gsap.registerPlugin(ScrollTrigger);

interface NarrativeChapter {
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  evidence: string;
}

const chapters: NarrativeChapter[] = [
  {
    index: '01',
    eyebrow: 'Software Engineering Origin',
    title: 'Production applications built before analytical abstractions.',
    body: 'Grounded in live software delivery—Laravel APIs, Node.js services, Flutter mobile clients, Vue/Nuxt interfaces, and PostgreSQL schemas across Wipeduck, Zomit, and Camdell.',
    evidence: 'Laravel · Node.js · Flutter · Vue/Nuxt · PostgreSQL',
  },
  {
    index: '02',
    eyebrow: 'The Operational Ceiling',
    title: 'Why transactional schemas alone cannot answer analytical questions.',
    body: 'Multi-interface commerce work with PostgreSQL, PostGIS, Redis, and Typesense exposed a core boundary: databases built for safe writes degrade under heavy cohort and cross-vendor analytics.',
    evidence: 'OLTP write safety vs OLAP aggregation speed',
  },
  {
    index: '03',
    eyebrow: 'Data Engineering & Statistical Rigor',
    title: 'Bridging API discipline with pipelines, quality checks, and JKUAT theory.',
    body: 'Combining BSc Data Science & Analytics coursework at JKUAT with Python, Pandas, Advanced SQL, Airflow, and dbt to bring software testing discipline into idempotent ingestion.',
    evidence: 'Python · Pandas · SQL · Statistical Inference · dbt / Airflow',
  },
  {
    index: '04',
    eyebrow: 'Long-Term Trajectory',
    title: 'Engineering complete data-driven systems end to end.',
    body: 'The goal is unified production architecture—connecting upstream event capture and cloud warehouses to evaluated Scikit-learn prediction services and executive BI.',
    evidence: 'Data Engineering · ML Systems · BI · Cloud Infrastructure',
  },
];

export function ScrollytellingSection() {
  const [activeChapter, setActiveChapter] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageBodyRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const tops = chapterRefs.current.map((el) =>
        el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY
      );
      const anchorY = window.innerHeight * 0.44;
      setActiveChapter(resolveActiveChapter(tops, anchorY));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // GSAP ScrollTrigger choreography for the interactive 3D Pipeline Topology stage
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {

      if (stageBodyRef.current) {
        gsap.fromTo(
          stageBodyRef.current,
          { y: 34, opacity: 0.65 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: stageBodyRef.current,
              start: 'top 88%',
              end: 'top 46%',
              scrub: 0.5,
            },
          }
        );
      }

      if (progressRailRef.current && sectionRef.current) {
        gsap.fromTo(
          progressRailRef.current,
          { scaleX: 0.15 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top center',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  const currentStage = pipelineStages[activeChapter] ?? pipelineStages[0];

  return (
    <section
      id="about"
      ref={sectionRef}
      data-testid="scrollytelling-section"
      data-active-chapter={activeChapter}
      className="scroll-mt-16 border-b border-white/10 bg-[#120F0C] pt-12 pb-14 md:pt-16 md:pb-20 lg:pt-24 lg:pb-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div
          ref={stageBodyRef}
          className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-12"
        >
          {/* Pinned Visual Stage (Desktop Sticky) */}
          <div className="lg:col-span-7">
            <div
              data-testid="pinned-stage"
              className="rounded-sm border border-white/12 bg-[#0D0B09] p-4 sm:p-6 lg:sticky lg:top-24 lg:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="min-w-0">
                  <span className="font-mono text-xs text-[#E08A3C]">
                    Waypoint {currentStage.index} / 04 · {currentStage.layer}
                  </span>
                  <h3 className="mt-1 font-editorial text-xl font-medium text-[#F5F0E6] sm:text-2xl">
                    {currentStage.title}
                  </h3>
                </div>

                {/* Direct Jump Tabs */}
                <div
                  role="tablist"
                  aria-label="Select architecture stage"
                  className="flex items-center gap-1.5"
                >
                  {pipelineStages.map((stage, idx) => {
                    const isSelected = idx === activeChapter;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveChapter(idx)}
                        className={`min-h-[40px] min-w-[40px] rounded-sm px-2.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#E08A3C] ${
                          isSelected
                            ? 'bg-[#E08A3C] text-[#0D0B09] font-semibold'
                            : 'border border-white/15 text-[#BFB6A9] hover:border-white/35 hover:text-[#F5F0E6]'
                        }`}
                      >
                        {stage.index}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GSAP Scroll-Scrubbed Expedition Elevation Meter */}
              <div className="mt-4 h-[2px] w-full bg-white/10">
                <div
                  ref={progressRailRef}
                  className="h-full origin-left bg-[#E08A3C]"
                />
              </div>

              {/* Interactive 3D Kenyan Rift Valley & Data Systems Relief Viewport */}
              <div className="mt-5">
                <SafariTerrain3D
                  activeStage={activeChapter}
                  onSelectStage={setActiveChapter}
                />
              </div>

              {/* Active Waypoint Technology Ledger */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 font-mono text-[11px]">
                <span className="text-[#E08A3C]">Active Stack</span>
                <span className="text-[#E0D8CC]">
                  {currentStage.technologies.join(' · ')}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[11px] text-[#A99F92]">
                    Stage Architecture Role
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E0D8CC]">
                    {currentStage.summary}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#E08A3C]">
                    Engineering Bridge
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C9C0B3]">
                    {currentStage.bridgeNote}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling Narrative Chapters */}
          <div className="space-y-5 sm:space-y-6 lg:col-span-5 lg:space-y-8">
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeChapter;
              return (
                <div
                  key={chapter.index}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  className={`flex flex-col justify-between rounded-sm border p-5 transition-colors duration-200 sm:p-6 lg:min-h-[42vh] ${
                    isActive
                      ? 'border-[#E08A3C]/65 bg-[#1B1612]'
                      : 'border-white/10 bg-[#0D0B09]/75 opacity-85'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#E08A3C]">
                        Chapter {chapter.index}
                      </span>
                      <span className="text-[#A99F92]">{chapter.eyebrow}</span>
                    </div>

                    <h3 className="mt-3 font-editorial text-xl font-medium leading-snug text-[#F5F0E6] sm:text-2xl">
                      {chapter.title}
                    </h3>

                    <p className="mt-4 text-sm leading-[1.75] text-[#D8CFC2]">
                      {chapter.body}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <p className="font-mono text-xs text-[#BFB6A9]">
                      {chapter.evidence}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
