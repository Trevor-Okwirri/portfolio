import { useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import { getArticlesForProject } from '../data/journal';
import { ProjectCaseStudy } from '../types/portfolio';

interface ProjectCaseStudyModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  onNavigateJournalSlug?: (slug: string) => void;
}

export function ProjectCaseStudyModal({
  project,
  onClose,
  onNavigateJournalSlug,
}: ProjectCaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const companionArticles = getArticlesForProject(project.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-sm border border-white/15 bg-[#0D1015] p-4 text-[#F4F1EA] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-5">
          <div>
            <p className="font-mono text-xs text-[#F05A36]">
              {project.index} · {project.statusLabel} · {project.timeframe}
            </p>
            <h2
              id="case-study-title"
              className="mt-2 font-editorial text-2xl font-medium text-[#F4F1EA] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#A6AEBA]">{project.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white/15 bg-[#090B0E] text-[#F4F1EA] transition-colors hover:border-[#F05A36] hover:text-[#F05A36] focus-visible:outline-2 focus-visible:outline-[#F05A36]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">Problem</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D6D9DF]">
                {project.problem}
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">Context</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D6D9DF]">
                {project.context}
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-white/10 bg-[#090B0E] p-5">
            <h3 className="font-mono text-xs text-[#F05A36]">Architecture</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D6D9DF]">
              {project.architecture.overview}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {project.architecture.layers.map((layer) => (
                <div
                  key={layer.name}
                  className="rounded-sm border border-white/10 bg-[#0D1015] p-3.5"
                >
                  <p className="text-xs font-semibold text-[#F4F1EA]">
                    {layer.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#9EA6B2]">
                    {layer.components.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">Approach</h3>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-[#C8CDD6]">
                {project.approach.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-[#F05A36]">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">Implementation</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C8CDD6]">
                {project.implementation}
              </p>
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="font-mono text-[11px] text-[#8D95A2]">
                  Technologies
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#E5DFD2]">
                  {project.technologies.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-3">
            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">
                {project.status === 'implemented'
                  ? 'Verified Outcomes'
                  : 'Target Milestones'}
              </h3>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#C8CDD6]">
                {project.resultsOrMilestones.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">
                Lessons Learned
              </h3>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#C8CDD6]">
                {project.lessonsLearned.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#F05A36]">
                What Could Be Improved
              </h3>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#C8CDD6]">
                {project.futureImprovements.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {companionArticles.length > 0 && onNavigateJournalSlug && (
            <div className="rounded-sm border border-white/12 bg-[#090B0E] p-4">
              <p className="font-mono text-xs text-[#F05A36]">
                Companion Technical Journal Essays
              </p>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {companionArticles.map((article) => (
                  <button
                    key={article.slug}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateJournalSlug(article.slug);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F1EA] underline underline-offset-4 hover:text-[#F05A36]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#F05A36]" />
                    <span>{article.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-[#9EA6B2]">
            <span>Repository: {project.repositoryStatus}</span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-sm bg-[#F4F1EA] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#F05A36]"
            >
              Close Case Study
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
