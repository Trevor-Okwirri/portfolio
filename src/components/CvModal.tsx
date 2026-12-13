import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import {
  experiences,
  portfolioProfile,
  projects,
  skillsCatalog,
} from '../data/portfolio';
import { SkillDomainId } from '../types/portfolio';
import {
  formatDisplayUrl,
  generatePlainTextCv,
} from '../utils/portfolioLogic';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const portfolioHref =
    portfolioProfile.portfolioUrl ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  const handleDownloadTxt = () => {
    const content = generatePlainTextCv(
      portfolioProfile,
      skillsCatalog,
      experiences,
      projects,
      portfolioHref || null
    );
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Trevor_Okwirri_ATS_Resume.txt';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const skillsByDomain = (domain: SkillDomainId): string =>
    skillsCatalog
      .filter((s) => s.domain === domain)
      .map((s) => s.name)
      .join(', ');

  // ATS standard: reverse-chronological order (most recent role first)
  const orderedExperiences = [...experiences].reverse();
  const implementedProjects = projects.filter(
    (p) => p.status === 'implemented'
  );

  const phoneHref = portfolioProfile.phone
    ? `tel:${portfolioProfile.phone.replace(/[^\d+]/g, '')}`
    : null;

  return (
    <div
      className="cv-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="cv-print-dialog flex max-h-[92dvh] w-full max-w-[860px] flex-col overflow-hidden rounded-sm border border-white/15 bg-[#120F0C] shadow-2xl"
      >
        {/* Slim Non-Printing Action Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-[#14110E] px-4 py-3 text-[#F5F0E6] sm:px-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E08A3C]">
              ATS-Compliant Resume
            </p>
            <p className="text-xs text-[#A3998B]">
              Single-column layout · Parse-safe PDF &amp; plain-text export
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm bg-[#F5F0E6] px-3.5 py-2 text-xs font-semibold text-[#0D0B09] transition-colors hover:bg-[#E08A3C]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-white/18 bg-[#0D0B09] px-3.5 py-2 text-xs font-medium text-[#F5F0E6] transition-colors hover:border-[#E08A3C] hover:text-[#E08A3C]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .TXT</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close ATS resume preview"
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-sm border border-white/18 bg-[#0D0B09] text-[#F5F0E6] transition-colors hover:border-[#E08A3C] hover:text-[#E08A3C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable White Paper ATS Document */}
        <div className="overflow-y-auto bg-[#E8E5DF] p-3 sm:p-6">
          <article className="cv-print-sheet mx-auto max-w-[794px] bg-white px-6 py-8 font-sans text-[#111827] shadow-sm sm:px-11 sm:py-10">
            {/* ATS Header — Plain Single Column, Visible Clickable URLs, Zero Decorative Icons */}
            <header className="border-b-2 border-[#111827] pb-4 text-left">
              <h1
                id="cv-modal-title"
                className="font-sans text-2xl font-bold tracking-tight text-[#111827] uppercase sm:text-[26px]"
              >
                {portfolioProfile.name}
              </h1>
              <p className="mt-1 text-[13.5px] font-semibold text-[#1F2937]">
                Software Engineer | Data Engineering &amp; Cloud Infrastructure
              </p>

              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#374151]">
                <span>{portfolioProfile.location}</span>
                {portfolioProfile.phone && phoneHref && (
                  <>
                    <span aria-hidden="true">|</span>
                    <a
                      href={phoneHref}
                      className="text-[#111827] underline decoration-[#9CA3AF] underline-offset-2 hover:text-black"
                    >
                      {portfolioProfile.phone}
                    </a>
                  </>
                )}
                <span aria-hidden="true">|</span>
                <a
                  href={`mailto:${portfolioProfile.email}`}
                  className="text-[#111827] underline decoration-[#9CA3AF] underline-offset-2 hover:text-black"
                >
                  {portfolioProfile.email}
                </a>
              </p>

              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#374151]">
                {portfolioHref && (
                  <span>
                    Portfolio:{' '}
                    <a
                      href={portfolioHref}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#111827] underline decoration-[#9CA3AF] underline-offset-2 hover:text-black"
                    >
                      {formatDisplayUrl(portfolioHref)}
                    </a>
                  </span>
                )}
                {portfolioProfile.linkedinUrl && (
                  <>
                    {portfolioHref && <span aria-hidden="true">|</span>}
                    <span>
                      LinkedIn:{' '}
                      <a
                        href={portfolioProfile.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#111827] underline decoration-[#9CA3AF] underline-offset-2 hover:text-black"
                      >
                        {formatDisplayUrl(portfolioProfile.linkedinUrl)}
                      </a>
                    </span>
                  </>
                )}
                {portfolioProfile.githubUrl && (
                  <>
                    <span aria-hidden="true">|</span>
                    <span>
                      GitHub:{' '}
                      <a
                        href={portfolioProfile.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#111827] underline decoration-[#9CA3AF] underline-offset-2 hover:text-black"
                      >
                        {formatDisplayUrl(portfolioProfile.githubUrl)}
                      </a>
                    </span>
                  </>
                )}
              </p>
            </header>

            {/* PROFESSIONAL SUMMARY */}
            <section className="mt-5">
              <h2 className="border-b border-[#D1D5DB] pb-1 font-sans text-[12px] font-bold tracking-[0.08em] text-[#111827] uppercase">
                Professional Summary
              </h2>
              <p className="mt-2 text-[12.5px] leading-[1.55] text-[#1F2937]">
                {portfolioProfile.centralStatement}{' '}
                {portfolioProfile.heroSummary}{' '}
                {portfolioProfile.aboutNarrative[1]}
              </p>
            </section>

            {/* TECHNICAL SKILLS */}
            <section className="mt-5">
              <h2 className="border-b border-[#D1D5DB] pb-1 font-sans text-[12px] font-bold tracking-[0.08em] text-[#111827] uppercase">
                Technical Skills
              </h2>
              <div className="mt-2 space-y-1 text-[12.5px] leading-[1.5] text-[#1F2937]">
                <p>
                  <strong className="font-semibold text-[#111827]">
                    Software Engineering:{' '}
                  </strong>
                  {skillsByDomain('software')}
                </p>
                <p>
                  <strong className="font-semibold text-[#111827]">
                    Databases &amp; Storage:{' '}
                  </strong>
                  {skillsByDomain('databases')}
                </p>
                <p>
                  <strong className="font-semibold text-[#111827]">
                    Data Engineering &amp; Analytics:{' '}
                  </strong>
                  {skillsByDomain('data-engineering')}
                </p>
                <p>
                  <strong className="font-semibold text-[#111827]">
                    Machine Learning &amp; Data Science:{' '}
                  </strong>
                  {skillsByDomain('ml-science')}
                </p>
                <p>
                  <strong className="font-semibold text-[#111827]">
                    Cloud, Infrastructure &amp; DevOps:{' '}
                  </strong>
                  AWS, Terraform, {skillsByDomain('cloud-devops')}, Git, Linux
                </p>
              </div>
            </section>

            {/* PROFESSIONAL EXPERIENCE (Reverse-Chronological) */}
            <section className="mt-5">
              <h2 className="border-b border-[#D1D5DB] pb-1 font-sans text-[12px] font-bold tracking-[0.08em] text-[#111827] uppercase">
                Professional Experience
              </h2>
              <div className="mt-2.5 space-y-4">
                {orderedExperiences.map((exp) => (
                  <div key={exp.id} className="cv-entry-block">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <h3 className="font-sans text-[13px] font-bold text-[#111827]">
                        {exp.role}{' '}
                        <span className="font-normal text-[#374151]">
                          | {exp.organization}
                        </span>
                      </h3>
                      <span className="text-[12px] font-medium text-[#374151]">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#4B5563]">
                      {exp.locationOrScope}
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[12.5px] leading-[1.5] text-[#1F2937]">
                      {exp.individualContributions.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                    <p className="mt-1 text-[11.5px] text-[#4B5563]">
                      <strong className="font-semibold text-[#374151]">
                        Technologies:{' '}
                      </strong>
                      {exp.technologies.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SELECTED PROJECTS */}
            <section className="mt-5">
              <h2 className="border-b border-[#D1D5DB] pb-1 font-sans text-[12px] font-bold tracking-[0.08em] text-[#111827] uppercase">
                Selected Projects
              </h2>
              <div className="mt-2.5 space-y-3.5">
                {implementedProjects.map((proj) => (
                  <div key={proj.id} className="cv-entry-block">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <h3 className="font-sans text-[13px] font-bold text-[#111827]">
                        {proj.title}
                      </h3>
                      <span className="text-[12px] font-medium text-[#374151]">
                        {proj.timeframe}
                      </span>
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[12.5px] leading-[1.5] text-[#1F2937]">
                      <li>{proj.summary}</li>
                      <li>Architecture: {proj.architecture.overview}</li>
                    </ul>
                    <p className="mt-1 text-[11.5px] text-[#4B5563]">
                      <strong className="font-semibold text-[#374151]">
                        Technologies:{' '}
                      </strong>
                      {proj.technologies.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* EDUCATION */}
            <section className="cv-entry-block mt-5">
              <h2 className="border-b border-[#D1D5DB] pb-1 font-sans text-[12px] font-bold tracking-[0.08em] text-[#111827] uppercase">
                Education
              </h2>
              <div className="mt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <h3 className="font-sans text-[13px] font-bold text-[#111827]">
                    {portfolioProfile.education.degree}
                  </h3>
                  <span className="text-[12px] font-medium text-[#374151]">
                    {portfolioProfile.education.status}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#1F2937]">
                  {portfolioProfile.education.institution} (
                  {portfolioProfile.education.shortName})
                </p>
                <p className="mt-1 text-[12px] text-[#4B5563]">
                  <strong className="font-semibold text-[#374151]">
                    Relevant Coursework:{' '}
                  </strong>
                  {portfolioProfile.education.coursework.join(', ')}
                </p>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
