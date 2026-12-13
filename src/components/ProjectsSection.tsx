import { useCallback, useEffect, useRef, useState } from 'react';
import { ProjectCaseStudy } from '../types/portfolio';
import {
  resolveStationFromScrollProgress,
  TIMELINE_MAP_STATIONS,
} from '../utils/experienceWorkflowMath';
import { clamp01 } from '../utils/scrollMath';
import { ExperienceWorkflow3D } from './ExperienceWorkflow3D';

interface ProjectsSectionProps {
  activeStationId: string;
  onSelectStation: (stationId: string) => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onNavigateJournalSlug: (slug: string) => void;
}

export function ProjectsSection({
  activeStationId,
  onSelectStation,
  onSelectProject,
  onNavigateJournalSlug,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const activeStationRef = useRef(activeStationId);
  const onSelectStationRef = useRef(onSelectStation);

  useEffect(() => {
    activeStationRef.current = activeStationId;
  }, [activeStationId]);

  useEffect(() => {
    onSelectStationRef.current = onSelectStation;
  }, [onSelectStation]);

  useEffect(() => {
    let rafId = 0;

    const stickyOffset = 64;

    const updateProgress = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollableDistance = Math.max(
        rect.height - window.innerHeight + stickyOffset,
        1
      );
      const nextProgress = clamp01((stickyOffset - rect.top) / scrollableDistance);
      setScrollProgress(nextProgress);

      const station = resolveStationFromScrollProgress(nextProgress);
      if (station.id !== activeStationRef.current) {
        onSelectStationRef.current(station.id);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToStationIndex = useCallback((stationIndex: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const stickyOffset = 64;
    const rect = el.getBoundingClientRect();
    const sectionTopDoc = window.scrollY + rect.top;
    const scrollableDistance = Math.max(
      rect.height - window.innerHeight + stickyOffset,
      1
    );
    const ratio =
      TIMELINE_MAP_STATIONS.length > 1
        ? Math.max(0, Math.min(1, stationIndex / (TIMELINE_MAP_STATIONS.length - 1)))
        : 0;
    const targetY = sectionTopDoc - stickyOffset + ratio * scrollableDistance;
    window.scrollTo({
      top: Math.round(targetY),
      behavior: 'smooth',
    });
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative h-[340vh] scroll-mt-16 border-b border-white/12 bg-[#161D29] text-[#F4F1EA] md:h-[390vh] lg:h-[440vh]"
    >
      <div
        data-testid="projects-grid"
        className="sticky top-16 h-[calc(100dvh-4rem)] w-full overflow-hidden"
      >
        <ExperienceWorkflow3D
          scrollProgress={scrollProgress}
          activeStationId={activeStationId}
          onSelectStation={onSelectStation}
          onJumpToStationIndex={jumpToStationIndex}
          onSelectProject={onSelectProject}
          onNavigateJournalSlug={onNavigateJournalSlug}
        />
      </div>
    </section>
  );
}
