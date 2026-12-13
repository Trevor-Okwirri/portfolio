import { experiences, portfolioProfile } from '../data/portfolio';
import { resolveStationBrandLogoId } from '../utils/experienceWorkflowMath';
import { PortraitStage } from './PortraitStage';
import { ScrollReveal } from './ScrollReveal';
import { ToolLogo } from './ToolLogo';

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

      {/* Editorial Broadsheet Career Timeline Ledger (Chronological Progression) */}
      <div
        data-testid="career-timeline-ledger"
        className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16"
      >
        <ScrollReveal>
          <div className="flex flex-col gap-3 border-t border-[#141413]/14 pt-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs tracking-wide text-[#B5581A]">
                Experience Timeline · Mar 2024 — Present
              </p>
              <h3 className="mt-2.5 font-editorial text-2xl font-medium tracking-tight text-[#141413] sm:text-3xl lg:text-[2.35rem]">
                Engineering Progression.
              </h3>
            </div>
            <p className="font-mono text-xs text-[#59554E]">
              Wipeduck → Upwork → Camdell → Zomit → GDG JKUAT
            </p>
          </div>

          <ol className="mt-8 divide-y divide-[#141413]/12 border-y border-[#141413]/14">
            {experiences.map((exp, idx) => {
              const logoId = resolveStationBrandLogoId(exp.id);
              const isPresent = exp.period.includes('Present');
              const stepCode = String(idx + 1).padStart(2, '0');

              return (
                <li
                  key={exp.id}
                  data-testid={`timeline-entry-${exp.id}`}
                  className="grid grid-cols-1 gap-4 py-6 sm:py-7 md:grid-cols-12 md:gap-8"
                >
                  {/* Chronological Index, Organization Emblem & Dates */}
                  <div className="flex items-start gap-3.5 md:col-span-5">
                    <span className="mt-1 font-mono text-xs tabular-nums text-[#B5581A]">
                      {stepCode}
                    </span>

                    {logoId && (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#141413]/12 bg-[#141413] p-1.5">
                        <ToolLogo logoId={logoId} className="h-7 w-7" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-editorial text-lg font-medium text-[#141413] sm:text-xl">
                          {exp.organization}
                        </h4>
                        {isPresent && (
                          <span className="rounded-sm border border-[#0D7A6F]/30 bg-[#0D7A6F]/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-[#0B665D]">
                            Present
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-[#59554E]">
                        {exp.period}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B665D]">
                        {exp.locationOrScope}
                      </p>
                    </div>
                  </div>

                  {/* Role, Concise Engineering Summary & Stack */}
                  <div className="md:col-span-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-base font-semibold text-[#141413] sm:text-[1.0625rem]">
                        {exp.role}
                      </p>
                      <span className="font-mono text-[11px] text-[#6B665D]">
                        {exp.categoryLabel.split(' · ')[0]}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#2C2E32]">
                      {exp.summary}
                    </p>
                    <p className="mt-3 font-mono text-[11px] leading-relaxed text-[#59554E]">
                      {exp.technologies.join(' · ')}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </ScrollReveal>
      </div>
    </section>
  );
}
