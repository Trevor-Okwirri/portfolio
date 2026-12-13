import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { journalArticles } from '../data/journal';

interface JournalPreviewSectionProps {
  onOpenJournalHome: () => void;
  onOpenArticle: (slug: string) => void;
}

export function JournalPreviewSection({
  onOpenJournalHome,
  onOpenArticle,
}: JournalPreviewSectionProps) {
  const leadArticle =
    journalArticles.find((article) => article.featured) ?? journalArticles[0];
  const secondaryArticles = journalArticles
    .filter((article) => article.slug !== leadArticle?.slug)
    .slice(0, 2);

  if (!leadArticle) return null;

  return (
    <section
      id="journal-preview"
      className="scroll-mt-16 border-b border-[#141413]/15 bg-[#F7F3EA] py-12 text-[#141413] md:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Magazine Masthead */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#141413]/20 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#B5581A]">
              Technical Publication Preview
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-[#141413] sm:text-4xl lg:text-5xl [text-wrap:balance]">
              Notes on Data, Systems &amp; Intelligence
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#46494E]">
              An independent engineering publication documenting architectural notes, study essays, and systems thinking as I bridge software engineering with data platforms and machine learning.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenJournalHome}
            className="inline-flex min-h-[44px] w-fit max-w-full items-center gap-2 bg-[#141413] px-4 py-2.5 text-xs font-semibold text-[#F7F3EA] transition-colors hover:bg-[#B5581A] sm:px-5 sm:whitespace-nowrap sm:shrink-0 focus-visible:outline-2 focus-visible:outline-[#B5581A]"
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Open Full Publication ({journalArticles.length} Essays)</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>

        {/* Magazine Broadsheet Composition */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:mt-12 lg:grid-cols-12 lg:gap-10">
          {/* Lead Editorial Feature (7 cols) */}
          <article className="border-b border-[#141413]/15 pb-8 lg:col-span-7 lg:border-b-0 lg:border-r lg:pr-10">
            {leadArticle.coverImage && (
              <div className="mb-6 overflow-hidden border border-[#141413]/15 bg-[#EAE3D5]">
                <img
                  src={leadArticle.coverImage}
                  alt={leadArticle.coverAlt}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#595D63]">
              <span className="text-[#B5581A] font-medium">
                {leadArticle.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{leadArticle.status}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {leadArticle.readingTimeMinutes} min read
              </span>
            </div>

            <h3 className="mt-3 font-editorial text-3xl font-medium leading-tight text-[#141413] [text-wrap:balance]">
              {leadArticle.title}
            </h3>

            <p className="mt-3 text-base leading-relaxed text-[#2C2E32]">
              {leadArticle.excerpt}
            </p>

            <button
              type="button"
              onClick={() => onOpenArticle(leadArticle.slug)}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-2 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F7F3EA]"
            >
              <span>Read Featured Essay</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </article>

          {/* Secondary Editorial Stack (5 cols) */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:gap-0 lg:divide-y lg:divide-[#141413]/15">
            {secondaryArticles.map((article) => (
              <article key={article.slug} className="border-b border-[#141413]/15 pb-6 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 lg:py-6 lg:first:pt-0 lg:last:pb-0">
                {article.coverImage && (
                  <div className="mb-4 overflow-hidden border border-[#141413]/15 bg-[#EAE3D5]">
                    <img
                      src={article.coverImage}
                      alt={article.coverAlt}
                      referrerPolicy="no-referrer"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#595D63]">
                  <span className="text-[#B5581A] font-medium">
                    {article.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {article.readingTimeMinutes} min read
                  </span>
                </div>

                <h4 className="mt-2 font-editorial text-2xl font-medium leading-snug text-[#141413]">
                  {article.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#46494E]">
                  {article.excerpt}
                </p>

                <button
                  type="button"
                  onClick={() => onOpenArticle(article.slug)}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#B5581A]"
                >
                  <span>Read Essay</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
