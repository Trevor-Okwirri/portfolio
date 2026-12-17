import { useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollytellingSection } from './components/ScrollytellingSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ResearchAndEducationSection } from './components/ResearchAndEducationSection';
import { JournalPreviewSection } from './components/JournalPreviewSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProjectCaseStudyModal } from './components/ProjectCaseStudyModal';
import { ResearchTopicPage } from './components/ResearchTopicPage';
import { CvModal } from './components/CvModal';
import { JournalHomePage } from './components/JournalHomePage';
import { JournalArticlePage } from './components/JournalArticlePage';
import { ChapterWayfinder } from './components/ChapterWayfinder';
import { SafariVistaTransition } from './components/SafariVistaTransition';
import { safariMedia } from './assets/safariMedia';
import { projects } from './data/portfolio';
import { ProjectCaseStudy } from './types/portfolio';
import { resolveAppRoute } from './utils/routeResolver';

export default function App() {
  const [pathname, setPathname] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [selectedProject, setSelectedProject] =
    useState<ProjectCaseStudy | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [customPortraitUrl, setCustomPortraitUrl] = useState<string | null>(null);
  const [activeMapStationId, setActiveMapStationId] = useState<string>('wipeduck');

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: string, sectionId?: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
    }

    if (sectionId) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleSelectProjectById = useCallback((projectId: string) => {
    const match = projects.find((p) => p.id === projectId);
    if (match) {
      setSelectedProject(match);
    }
  }, []);

  const route = resolveAppRoute(pathname);

  return (
    <div className="min-h-screen bg-[#0D0B09] text-[#F5F0E6]">
      <div className={cvOpen ? 'print-hide-when-cv-open' : undefined}>
        <Navbar
          currentPath={pathname}
          onNavigateHome={(sectionId) => navigate('/', sectionId)}
          onNavigateJournal={() => navigate('/journal')}
          onOpenCv={() => setCvOpen(true)}
        />

        {route.view === 'journal-article' ? (
          <main key={pathname} className="route-enter">
            <JournalArticlePage
              slug={route.slug}
              onBackToJournal={() => navigate('/journal')}
              onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
              onSelectProjectId={handleSelectProjectById}
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={setCustomPortraitUrl}
            />
          </main>
        ) : route.view === 'journal-home' ? (
          <main key="/journal" className="route-enter">
            <JournalHomePage
              onBackHome={() => navigate('/')}
              onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
              onSelectProjectId={handleSelectProjectById}
            />
          </main>
        ) : route.view === 'research-topic' ? (
          <main key={pathname} className="route-enter">
            <ResearchTopicPage
              topicId={route.topicId}
              onBackToPortfolio={() => navigate('/', 'research')}
              onOpenTopic={(topicId) => navigate(`/research/${topicId}`)}
              onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
              onOpenJournalHome={() => navigate('/journal')}
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={setCustomPortraitUrl}
            />
          </main>
        ) : (
          <main key="/" className="route-enter">
            <ChapterWayfinder />
            <HeroSection
              onNavigateJournal={() => navigate('/journal')}
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={setCustomPortraitUrl}
            />
            <ScrollytellingSection />
            <SafariVistaTransition
              imageSrc={safariMedia.safariSavannaEscarpment}
              imageAlt="Panoramic Kenyan savanna horizon behind the engineering toolstack"
            />
            <ExperienceSection
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={setCustomPortraitUrl}
            />
            <ProjectsSection
              activeStationId={activeMapStationId}
              onSelectStation={setActiveMapStationId}
              onSelectProject={setSelectedProject}
              onNavigateJournalSlug={(slug) => navigate(`/journal/${slug}`)}
            />
            <ResearchAndEducationSection
              onOpenTopic={(topicId) => navigate(`/research/${topicId}`)}
            />
            <JournalPreviewSection
              onOpenJournalHome={() => navigate('/journal')}
              onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
            />
            {/* Compact Soft Edge Transition: Paper -> Dusk Contact */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-6 w-full bg-gradient-to-b from-[#F7F3EA] to-[#0D0B09] sm:h-8"
            />
            <ContactSection onOpenCv={() => setCvOpen(true)} />
          </main>
        )}

        <Footer
          onOpenCv={() => setCvOpen(true)}
          onNavigateHome={(sectionId) => navigate('/', sectionId)}
          onNavigateJournal={() => navigate('/journal')}
        />
      </div>

      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNavigateJournalSlug={(slug) => navigate(`/journal/${slug}`)}
      />
      <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} />
      <Analytics />
    </div>
  );
}
