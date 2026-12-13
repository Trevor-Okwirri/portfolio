import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  Share2,
} from 'lucide-react';
import { journalArticles } from '../data/journal';
import { portfolioProfile, researchTopics } from '../data/portfolio';
import { clamp01 } from '../utils/scrollMath';
import { PortraitStage } from './PortraitStage';

interface ResearchTopicPageProps {
  topicId: string;
  onBackToPortfolio: () => void;
  onOpenTopic: (topicId: string) => void;
  onOpenArticle: (slug: string) => void;
  onOpenJournalHome: () => void;
  customPortraitUrl: string | null;
  onUploadPortrait: (dataUrl: string | null) => void;
}

export function ResearchTopicPage({
  topicId,
  onBackToPortfolio,
  onOpenTopic,
  onOpenArticle,
  onOpenJournalHome,
  customPortraitUrl,
  onUploadPortrait,
}: ResearchTopicPageProps) {
  const topic = researchTopics.find((t) => t.id === topicId);
  const [readProgress, setReadProgress] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setReadProgress(max > 0 ? clamp01(window.scrollY / max) : 0);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [topicId]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-3xl bg-[#F9F6EE] px-6 py-24 text-center text-[#141413]">
        <h1 className="font-editorial text-3xl font-medium">
          Study brief not found
        </h1>
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#141413] px-5 py-2.5 text-xs font-semibold text-[#F9F6EE] hover:bg-[#B5581A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Research Folio</span>
        </button>
      </div>
    );
  }

  const currentIdx = researchTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentIdx > 0 ? researchTopics[currentIdx - 1] : null;
  const nextTopic =
    currentIdx >= 0 && currentIdx < researchTopics.length - 1
      ? researchTopics[currentIdx + 1]
      : null;

  const areaLower = topic.area.toLowerCase();
  const relatedEssays = journalArticles
    .filter(
      (article) =>
        article.category.toLowerCase().includes(areaLower.split(' ')[0]) ||
        topic.title
          .toLowerCase()
          .split(' ')
          .some(
            (word) =>
              word.length > 4 &&
              (article.title.toLowerCase().includes(word) ||
                article.excerpt.toLowerCase().includes(word))
          )
    )
    .slice(0, 2);

  const fallbackEssays =
    relatedEssays.length > 0 ? relatedEssays : journalArticles.slice(0, 2);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <article
      data-testid="research-topic-page"
      className="min-h-screen bg-[#F9F6EE] text-[#141413]"
    >
      {/* Dedicated Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="sticky top-16 z-30 h-[2px] w-full bg-[#141413]/10"
      >
        <div
          className="h-full origin-left bg-[#B5581A]"
          style={{ transform: `scaleX(${readProgress})` }}
        />
      </div>

      {/* Study Brief Header Band with Soft Bottom Gradient Dissolve */}
      <header className="bg-gradient-to-b from-[#F2EDE2] via-[#F2EDE2] to-[#F9F6EE]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/12 pb-5">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs font-medium text-[#141413] hover:text-[#B5581A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Research &amp; Study Folio</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#141413]/20 bg-[#F9F6EE] px-3 py-1.5 font-mono text-xs text-[#141413] hover:border-[#B5581A]"
            >
              {copiedUrl ? (
                <Check className="h-3.5 w-3.5 text-[#B5581A]" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              <span>{copiedUrl ? 'Link Copied' : 'Share Brief'}</span>
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#595D63]">
            <span className="font-semibold text-[#B5581A]">
              Study Brief {topic.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{topic.area}</span>
            <span aria-hidden="true">·</span>
            <span>Active Technical Inquiry</span>
          </div>

          <h1 className="mt-4 max-w-4xl font-editorial text-3xl font-medium leading-[1.1] tracking-tight text-[#141413] sm:text-5xl [text-wrap:balance]">
            {topic.title}
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#46494E]">
            {topic.summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/12 pt-5">
            <PortraitStage
              variant="byline"
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={onUploadPortrait}
            />
            <button
              type="button"
              onClick={onOpenJournalHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#B5581A]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#B5581A]" />
              <span>Browse Full Journal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Study Body */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Context Rail */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="border border-[#141413]/15 bg-[#F2EDE2] p-5">
                <p className="font-mono text-xs font-semibold text-[#B5581A]">
                  Brief Overview
                </p>
                <dl className="mt-4 space-y-3 text-xs">
                  <div>
                    <dt className="font-mono text-[11px] text-[#595D63]">
                      Discipline
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141413]">
                      {topic.area}
                    </dd>
                  </div>
                  <div className="border-t border-[#141413]/10 pt-3">
                    <dt className="font-mono text-[11px] text-[#595D63]">
                      Format
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#141413]">
                      Working Architectural Study Note
                    </dd>
                  </div>
                  <div className="border-t border-[#141413]/10 pt-3">
                    <dt className="font-mono text-[11px] text-[#595D63]">
                      Open Questions
                    </dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#141413] tabular-nums">
                      {topic.keyQuestions.length} core questions
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="border border-[#141413]/15 bg-[#F2EDE2] p-5">
                <p className="font-mono text-xs font-semibold text-[#141413]">
                  All Study Briefs
                </p>
                <ul className="mt-3 space-y-2 text-xs">
                  {researchTopics.map((item) => {
                    const isCurrent = item.id === topic.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onOpenTopic(item.id)}
                          className={`block w-full py-1 text-left leading-snug transition-colors ${
                            isCurrent
                              ? 'font-semibold text-[#B5581A]'
                              : 'text-[#2C2E32] hover:text-[#B5581A]'
                          }`}
                        >
                          <span className="font-mono opacity-75">
                            {item.index}.{' '}
                          </span>
                          {item.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </aside>

          {/* Right Main Study Brief Prose & Questions */}
          <div className="max-w-[68ch] lg:col-span-8">
            <section>
              <p className="font-mono text-xs font-semibold text-[#B5581A]">
                01. Inquiry Framing
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-medium text-[#141413] sm:text-3xl">
                Key Architectural Questions Under Investigation
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.8] text-[#2C2E32]">
                Each study brief documents active engineering hypotheses and system design trade-offs I am testing as I bridge software production work with scalable data and machine learning systems.
              </p>

              <ol className="mt-6 space-y-4">
                {topic.keyQuestions.map((question, idx) => (
                  <li
                    key={idx}
                    className="border border-[#141413]/15 bg-[#F2EDE2] p-5 sm:p-6"
                  >
                    <p className="font-mono text-[11px] font-medium text-[#B5581A] tabular-nums">
                      Question 0{idx + 1}
                    </p>
                    <p className="mt-2 font-editorial text-lg leading-snug text-[#141413] sm:text-xl">
                      {question}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="mt-12 border-t border-[#141413]/15 pt-10">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#B5581A]">
                <Compass className="h-3.5 w-3.5" />
                <span>02. Engineering Bridge</span>
              </div>
              <h2 className="mt-2 font-editorial text-2xl font-medium text-[#141413] sm:text-3xl">
                Connection to Software Engineering Background
              </h2>
              <p className="mt-4 text-[16px] leading-[1.8] text-[#232529]">
                {topic.connectionToEngineering}
              </p>
            </section>

            {/* Author Context Colophon */}
            <div className="mt-12 border-t border-[#141413]/15 bg-[#F2EDE2] p-6">
              <PortraitStage
                variant="byline"
                customPortraitUrl={customPortraitUrl}
                onUploadPortrait={onUploadPortrait}
              />
              <p className="mt-4 text-sm leading-relaxed text-[#2C2E32]">
                {portfolioProfile.heroSummary}
              </p>
            </div>

            {/* Previous / Next Study Briefs */}
            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#141413]/15 pt-8 sm:grid-cols-2">
              <div>
                {prevTopic && (
                  <button
                    type="button"
                    onClick={() => onOpenTopic(prevTopic.id)}
                    className="group w-full border border-[#141413]/15 bg-[#F2EDE2] p-4 text-left transition-colors hover:border-[#B5581A]"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#595D63]">
                      <ArrowLeft className="h-3 w-3" /> Previous Brief
                    </span>
                    <p className="mt-1 font-editorial text-lg font-medium text-[#141413] group-hover:text-[#B5581A]">
                      {prevTopic.title}
                    </p>
                  </button>
                )}
              </div>

              <div>
                {nextTopic && (
                  <button
                    type="button"
                    onClick={() => onOpenTopic(nextTopic.id)}
                    className="group w-full border border-[#141413]/15 bg-[#F2EDE2] p-4 text-right transition-colors hover:border-[#B5581A]"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#595D63]">
                      Next Brief <ArrowRight className="h-3 w-3" />
                    </span>
                    <p className="mt-1 font-editorial text-lg font-medium text-[#141413] group-hover:text-[#B5581A]">
                      {nextTopic.title}
                    </p>
                  </button>
                )}
              </div>
            </div>

            {/* Connected Journal Monographs */}
            {fallbackEssays.length > 0 && (
              <div className="mt-12 border-t border-[#141413]/15 pt-8">
                <p className="font-mono text-xs font-semibold text-[#B5581A]">
                  Connected Journal Essays
                </p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {fallbackEssays.map((essay) => (
                    <button
                      key={essay.slug}
                      type="button"
                      onClick={() => onOpenArticle(essay.slug)}
                      className="group border border-[#141413]/15 bg-[#F2EDE2] p-4 text-left transition-colors hover:border-[#141413]"
                    >
                      <p className="font-mono text-[11px] text-[#B5581A]">
                        {essay.category} · {essay.readingTimeMinutes} min read
                      </p>
                      <p className="mt-1.5 font-editorial text-lg font-medium text-[#141413] group-hover:text-[#B5581A]">
                        {essay.title}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[#46494E] group-hover:text-[#141413]">
                        <span>Read Essay</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
