import { ArrowUpRight } from 'lucide-react';
import { portfolioProfile, researchTopics } from '../data/portfolio';
import { ResearchTopic } from '../types/portfolio';

interface ResearchAndEducationSectionProps {
  onSelectTopic: (topic: ResearchTopic) => void;
}

export function ResearchAndEducationSection({
  onSelectTopic,
}: ResearchAndEducationSectionProps) {
  const { education, certifications } = portfolioProfile;

  return (
    <>
      {/* Learning & Research Folio (Archival Bone Paper) */}
      <section
        id="research"
        className="scroll-mt-16 border-b border-[#141413]/15 bg-[#F2EDE2] py-12 text-[#141413] md:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-12">
            {/* Sticky Editorial Intro */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="font-mono text-xs text-[#B5581A]">
                  Research &amp; Study Folio
                </p>
                <h2 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-[#141413] sm:text-4xl [text-wrap:balance]">
                  Active Technical Inquiry
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#46494E]">
                  Working architectural questions and study briefs guiding my move from application code into data platforms—framed honestly as active inquiry rather than published papers.
                </p>
              </div>
            </div>

            {/* Broadsheet Research Ledger */}
            <div className="divide-y divide-[#141413]/15 border-y border-[#141413]/15 lg:col-span-8">
              {researchTopics.map((topic) => (
                <article
                  key={topic.id}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-start sm:py-7"
                >
                  <div className="sm:col-span-5">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#B5581A]">
                      <span>{topic.index}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#595D63]">{topic.area}</span>
                    </div>
                    <h3 className="mt-2 font-editorial text-2xl font-medium text-[#141413]">
                      {topic.title}
                    </h3>
                  </div>

                  <div className="sm:col-span-7">
                    <p className="text-sm leading-relaxed text-[#2C2E32]">
                      {topic.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic)}
                      aria-label={`Read research brief: ${topic.title}`}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-[#141413] underline underline-offset-4 transition-colors hover:text-[#B5581A] focus-visible:outline-2 focus-visible:outline-[#B5581A]"
                    >
                      <span>Explore Study Questions</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Education & Certifications Specimen */}
      <section
        id="education"
        className="scroll-mt-16 border-b border-[#141413]/15 bg-[#EAE3D5] py-12 text-[#141413] md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10 lg:gap-12">
            {/* Academic Degree Column */}
            <div className="md:col-span-7">
              <p className="font-mono text-xs text-[#B5581A]">
                Academic Foundation
              </p>
              <h2 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-[#141413] sm:text-4xl">
                Education &amp; Credentials
              </h2>

              <div className="mt-6 border border-[#141413]/20 bg-[#F2EDE2] p-5 sm:mt-8 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-[#B5581A]">
                    {education.status}
                  </span>
                  <span className="font-mono text-[#46494E]">
                    {education.shortName}
                  </span>
                </div>

                <h3 className="mt-3 font-editorial text-2xl font-medium text-[#141413]">
                  {education.degree}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#2C2E32]">
                  {education.institution}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#46494E]">
                  {education.focusStatement}
                </p>

                <div className="mt-5 border-t border-[#141413]/12 pt-4">
                  <p className="font-mono text-[11px] text-[#595D63]">
                    Core Academic Focus Areas
                  </p>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-[#141413]">
                    {education.coursework.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Certifications Archive Column */}
            <div className="md:col-span-5">
              <p className="font-mono text-xs text-[#46494E]">
                Certifications Registry
              </p>
              <h3 className="mt-3 font-editorial text-2xl font-medium text-[#141413]">
                Verified Credentials
              </h3>

              {certifications.length === 0 ? (
                <div className="mt-8 border border-dashed border-[#141413]/25 bg-[#F2EDE2]/70 p-6 sm:p-8">
                  <p className="text-sm font-semibold text-[#141413]">
                    Certification archive ready
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#46494E]">
                    No external cloud or data certifications are published yet. Verified credentials from AWS, Microsoft Azure, or data engineering programs will be added here directly as they are earned.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-4">
                  {certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="border border-[#141413]/20 bg-[#F2EDE2] p-5"
                    >
                      <p className="font-mono text-xs text-[#B5581A]">
                        {cert.dateEarned}
                      </p>
                      <h4 className="mt-1 font-editorial text-lg font-medium text-[#141413]">
                        {cert.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#46494E]">{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
