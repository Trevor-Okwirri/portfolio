import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { experiences, portfolioProfile, skillsCatalog } from '../data/portfolio';
import { generatePlainTextCv } from '../utils/portfolioLogic';
import { BrandLogo } from './BrandLogo';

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

  const handleDownloadTxt = () => {
    const content = generatePlainTextCv(portfolioProfile, skillsCatalog);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Trevor_Okwirri_CV.txt';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const productionSkills = skillsCatalog
    .filter((s) => s.proficiency === 'Production Proven')
    .map((s) => s.name);
  const appliedSkills = skillsCatalog
    .filter((s) => s.proficiency === 'Commercial Applied')
    .map((s) => s.name);
  const dataAppliedSkills = skillsCatalog
    .filter((s) => s.proficiency === 'Data Stack — Applied')
    .map((s) => s.name);
  const dataPreProdSkills = skillsCatalog
    .filter((s) => s.proficiency === 'Data Stack — Pre-Production')
    .map((s) => s.name);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-sm border border-white/15 bg-[#120F0C] p-4 text-[#F5F0E6] sm:p-8"
      >
        <div className="flex flex-col gap-4 border-b border-white/12 pb-5 no-print sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <BrandLogo variant="monogram" tone="light" />
            <div>
              <p className="font-mono text-xs text-[#E08A3C]">
                Curriculum Vitae · Verified Profile
              </p>
              <h2
                id="cv-modal-title"
                className="mt-0.5 font-editorial text-2xl font-medium text-[#F5F0E6]"
              >
                {portfolioProfile.name}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm bg-[#F5F0E6] px-4 py-2 text-xs font-semibold text-[#0D0B09] hover:bg-[#E08A3C]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .TXT</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2 text-xs font-medium text-[#F4F1EA] hover:border-[#F05A36]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV preview"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 bg-[#090B0E] text-[#F4F1EA] hover:border-[#F05A36]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-6 text-sm text-[#D6D9DF]">
          <div className="border-b border-white/10 pb-4">
            <p className="font-medium text-[#F4F1EA]">
              {portfolioProfile.headline}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9EA6B2]">
              <span>
                {portfolioProfile.location} · {portfolioProfile.email}
              </span>
              {portfolioProfile.linkedinUrl && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={portfolioProfile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[#E08A3C]"
                  >
                    LinkedIn
                  </a>
                </>
              )}
              {portfolioProfile.githubUrl && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={portfolioProfile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[#E08A3C]"
                  >
                    GitHub
                  </a>
                </>
              )}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A6AEBA]">
              {portfolioProfile.heroSummary}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs text-[#F05A36]">Education</h3>
            <p className="mt-2 font-semibold text-[#F4F1EA]">
              {portfolioProfile.education.degree} —{' '}
              {portfolioProfile.education.institution} (
              {portfolioProfile.education.shortName})
            </p>
            <p className="mt-0.5 text-xs text-[#9EA6B2]">
              {portfolioProfile.education.status}
            </p>
            <p className="mt-1.5 text-xs text-[#C8CDD6]">
              Coursework areas: {portfolioProfile.education.coursework.join(' · ')}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs text-[#F05A36]">
              Experience &amp; Project History
            </h3>
            <div className="mt-3 space-y-4">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-sm border border-white/10 bg-[#090B0E] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#F4F1EA]">
                      {exp.organization} — {exp.role}
                    </p>
                    <span className="font-mono text-xs text-[#9EA6B2]">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A6AEBA]">
                    {exp.summary}
                  </p>
                  <p className="mt-2 text-xs text-[#8D95A2]">
                    Stack: {exp.technologies.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs text-[#F05A36]">
              Technical Capabilities
            </h3>
            <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
              <p>
                <span className="font-semibold text-[#F4F1EA]">
                  Production Proven (Software Core):{' '}
                </span>
                <span className="text-[#C8CDD6]">
                  {productionSkills.join(', ')}
                </span>
              </p>
              <p>
                <span className="font-semibold text-[#F4F1EA]">
                  Commercial Applied (Systems &amp; Infra):{' '}
                </span>
                <span className="text-[#C8CDD6]">{appliedSkills.join(', ')}</span>
              </p>
              <p>
                <span className="font-semibold text-[#F4F1EA]">
                  Data Stack — Applied (Ready for Prod):{' '}
                </span>
                <span className="text-[#C8CDD6]">
                  {dataAppliedSkills.join(', ')}
                </span>
              </p>
              <p>
                <span className="font-semibold text-[#F4F1EA]">
                  Data Stack — Architected (Pre-Production):{' '}
                </span>
                <span className="text-[#C8CDD6]">
                  {dataPreProdSkills.join(', ')}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
