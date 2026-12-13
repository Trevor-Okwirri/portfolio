import { portfolioProfile } from '../data/portfolio';
import { PortraitStage } from './PortraitStage';
import { ScrollReveal } from './ScrollReveal';

interface ExperienceSectionProps {
  customPortraitUrl: string | null;
  onUploadPortrait: (dataUrl: string | null) => void;
}

export function ExperienceSection({
  customPortraitUrl,
  onUploadPortrait,
}: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="scroll-mt-16 bg-[#F2EDE2] text-[#141413]"
    >
      {/* Preserved Full-Page Editorial About Spread */}
      <div className="mx-auto flex max-w-7xl flex-col justify-end px-4 sm:px-6 lg:min-h-[calc(100dvh-4rem)]">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-end gap-8 pt-12 md:grid-cols-12 md:gap-8 md:pt-14 lg:gap-14 lg:pt-12">
            <div className="pb-2 md:col-span-6 md:self-center md:py-14 lg:py-20">
              <p className="font-mono text-xs tracking-wide text-[#B5581A]">
                About · Engineering Background
              </p>
              <h2 className="mt-4 font-editorial text-3xl font-medium leading-[1.06] tracking-tight text-[#141413] sm:text-4xl lg:text-[3.5rem] [text-wrap:balance]">
                Built Through Production Delivery.
              </h2>
              <div className="mt-6 max-w-xl space-y-5 text-[15px] leading-[1.75] text-[#2C2E32] sm:text-[1.0625rem]">
                {portfolioProfile.aboutNarrative.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-9 grid max-w-xl grid-cols-1 gap-4 border-t border-[#141413]/14 pt-6 sm:grid-cols-2 sm:gap-6">
                <div>
                  <p className="font-mono text-[11px] text-[#59554E]">
                    Engineering Base
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#141413]">
                    Laravel · Node.js · Flutter · PostgreSQL
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#59554E]">
                    Academic Track
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#141413]">
                    BSc Data Science &amp; Analytics · JKUAT
                  </p>
                </div>
              </div>
            </div>

            <div className="self-end md:col-span-6">
              <PortraitStage
                variant="editorial-banner"
                customPortraitUrl={customPortraitUrl}
                onUploadPortrait={onUploadPortrait}
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
