import { portfolioProfile } from '../data/portfolio';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenCv: () => void;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateJournal: () => void;
}

export function Footer({
  onOpenCv,
  onNavigateHome,
  onNavigateJournal,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0D0B09] py-10 no-print">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 text-xs text-[#A99F92] sm:px-6 md:flex-row md:items-center">
        <BrandLogo variant="footer" tone="light" />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-5">
          <a
            href="/#about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('about');
            }}
            className="hover:text-[#F4F1EA]"
          >
            Narrative
          </a>
          <a
            href="/#experience"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('experience');
            }}
            className="hover:text-[#F4F1EA]"
          >
            Experience
          </a>
          <a
            href="/#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('projects');
            }}
            className="hover:text-[#F4F1EA]"
          >
            Projects
          </a>
          <a
            href="/journal"
            onClick={(e) => {
              e.preventDefault();
              onNavigateJournal();
            }}
            className="hover:text-[#F4F1EA]"
          >
            Journal
          </a>
          <a href="/rss.xml" className="hover:text-[#F4F1EA]">
            RSS
          </a>
          <button
            type="button"
            onClick={onOpenCv}
            className="hover:text-[#F4F1EA]"
          >
            CV
          </button>
          <a
            href={`mailto:${portfolioProfile.email}`}
            className="hover:text-[#F4F1EA]"
          >
            {portfolioProfile.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
