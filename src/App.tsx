import { useCallback, useEffect, useState } from 'react';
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
import { ResearchTopicModal } from './components/ResearchTopicModal';
import { CvModal } from './components/CvModal';
import { JournalHomePage } from './components/JournalHomePage';
import { JournalArticlePage } from './components/JournalArticlePage';
import { ChapterWayfinder } from './components/ChapterWayfinder';
import { SafariVistaTransition } from './components/SafariVistaTransition';
import { safariMedia } from './assets/safariMedia';
import { projects } from './data/portfolio';
import { ProjectCaseStudy, ResearchTopic } from './types/portfolio';

export default function App() {
  const [pathname, setPathname] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [selectedProject, setSelectedProject] =
    useState<ProjectCaseStudy | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [customPortraitUrl, setCustomPortraitUrl] = useState<string | null>(null);
  const [activeMapStationId, setActiveMapStationId] = useState<string>('camdell');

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

  const isJournalHome = pathname === '/journal' || pathname === '/journal/';
  const journalSlugMatch = pathname.match(/^\/journal\/([^/]+)\/?$/);
  const activeArticleSlug = journalSlugMatch ? journalSlugMatch[1] : null;

  return (
    <div className="min-h-screen bg-[#0D0B09] text-[#F5F0E6]">
      <Navbar
        currentPath={pathname}
        onNavigateHome={(sectionId) => navigate('/', sectionId)}
        onNavigateJournal={() => navigate('/journal')}
        onOpenCv={() => setCvOpen(true)}
      />

      {activeArticleSlug ? (
        <main key={pathname} className="route-enter">
          <JournalArticlePage
            slug={activeArticleSlug}
            onBackToJournal={() => navigate('/journal')}
            onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
            onSelectProjectId={handleSelectProjectById}
            customPortraitUrl={customPortraitUrl}
            onUploadPortrait={setCustomPortraitUrl}
          />
        </main>
      ) : isJournalHome ? (
        <main key="/journal" className="route-enter">
          <JournalHomePage
            onBackHome={() => navigate('/')}
            onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
            onSelectProjectId={handleSelectProjectById}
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
          <ResearchAndEducationSection onSelectTopic={setSelectedTopic} />
          <JournalPreviewSection
            onOpenJournalHome={() => navigate('/journal')}
            onOpenArticle={(slug) => navigate(`/journal/${slug}`)}
          />
          <ContactSection onOpenCv={() => setCvOpen(true)} />
        </main>
      )}

      <Footer
        onOpenCv={() => setCvOpen(true)}
        onNavigateHome={(sectionId) => navigate('/', sectionId)}
        onNavigateJournal={() => navigate('/journal')}
      />

      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNavigateJournalSlug={(slug) => navigate(`/journal/${slug}`)}
      />
      <ResearchTopicModal
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
      />
      <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} />
    </div>
  );
}
