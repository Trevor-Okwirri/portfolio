import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExpertiseSection } from './ExpertiseSection';

gsap.registerPlugin(ScrollTrigger);

interface SafariVistaTransitionProps {
  imageSrc: string;
  imageAlt: string;
}

export function SafariVistaTransition({
  imageSrc,
  imageAlt,
}: SafariVistaTransitionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const darkenOverlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (!sectionRef.current) return;

      // Subtle savanna landscape depth drift across the tools stage
      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { scale: 1.08, yPercent: -2 },
          {
            scale: 1.01,
            yPercent: 2,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Smoothly deepen the sticky savanna photograph as the tool ribbons enter
      if (darkenOverlayRef.current) {
        gsap.fromTo(
          darkenOverlayRef.current,
          { opacity: 0.42 },
          {
            opacity: 0.62,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 95%',
              end: 'top 20%',
              scrub: true,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="engineering-track"
      ref={sectionRef}
      aria-label="Engineering toolstack over Kenyan savanna backdrop"
      data-testid="safari-vista-transition"
      className="relative w-full overflow-x-clip bg-[#090B0E]"
    >
      {/* Sticky Full-Screen Kenyan Savanna Canvas */}
      <div
        aria-hidden="true"
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#120F0C]"
      >
        <img
          ref={imageRef}
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center will-change-transform"
        />

        {/* Subtle lower-left protection & atmospheric vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0D0B09]/70 via-[#0D0B09]/20 to-transparent" />

        {/* Dynamic scroll-scrubbed darkening scrim (defaults darker on reduced-motion) */}
        <div
          ref={darkenOverlayRef}
          data-testid="vista-darken-overlay"
          className="pointer-events-none absolute inset-0 bg-[#090B0E] opacity-65 motion-safe:opacity-45 will-change-[opacity]"
        />
      </div>

      {/* Foreground Tools Stage overlayed directly onto the Sticky Savanna Canvas */}
      <div className="relative z-10 -mt-[100dvh] pt-10 sm:pt-14">
        <ExpertiseSection />

        {/* Smooth Bottom Horizon Handoff into the Parchment Experience Spread */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-24 w-full bg-gradient-to-b from-transparent to-[#F2EDE2]"
        />
      </div>
    </section>
  );
}
