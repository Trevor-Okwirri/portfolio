import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Rss, Search } from 'lucide-react';
import { journalArticles, journalCategories } from '../data/journal';
import { projects } from '../data/portfolio';
import { JournalCategory } from '../types/portfolio';
import { filterJournalArticles } from '../utils/markdownParser';

interface JournalHomePageProps {
  onBackHome: () => void;
  onOpenArticle: (slug: string) => void;
  onSelectProjectId: (projectId: string) => void;
}

const PAGE_SIZE = 4;

export function JournalHomePage({
  onBackHome,
  onOpenArticle,
  onSelectProjectId,
}: JournalHomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    JournalCategory | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const filteredArticles = filterJournalArticles(
    journalArticles,
    selectedCategory,
    searchQuery
  );

  const featuredArticle =
    selectedCategory === 'All' && searchQuery.trim() === ''
      ? filteredArticles.find((a) => a.featured) ?? filteredArticles[0]
      : null;

  const listArticles = featuredArticle
    ? filteredArticles.filter((a) => a.slug !== featuredArticle.slug)
    : filteredArticles;

  const paginatedList = listArticles.slice(0, visibleLimit);
  const hasMore = visibleLimit < listArticles.length;

  return (
    <div
      data-testid="journal-homepage"
      className="min-h-screen bg-[#F9F6EE] text-[#141413]"
    >
      {/* Editorial Publication Header Band */}
      <div className="border-b border-[#141413]/20 bg-[#F2EDE2]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/15 pb-5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs font-medium text-[#141413] hover:text-[#B83214]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Portfolio Exhibition</span>
            </button>

            <a
              href="/rss.xml"
              className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-[#46494E] hover:text-[#B83214]"
            >
              <Rss className="h-3.5 w-3.5 text-[#B83214]" />
              <span>RSS Feed</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs tracking-wide text-[#B83214]">
                Technical Publication · Trevor Okwirri
              </p>
              <h1 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-[#141413] sm:text-5xl lg:text-6xl [text-wrap:balance]">
                Notes on Data, Systems &amp; Intelligence
              </h1>
            </div>

            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-[#46494E]">
                A structured technical journal exploring software architecture, data engineering, statistical reasoning, and deployable machine learning.
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#595D63]">
                Editorial note: Essays reflect working study monographs and proposed architectural series rather than fabricated past publications.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Discovery Bar: Search + 7-Category Tabs */}
      <div className="border-b border-[#141413]/15 bg-[#F9F6EE]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter journal articles by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => {
                  setSelectedCategory('All');
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === 'All'
                    ? 'bg-[#141413] text-[#F9F6EE]'
                    : 'border border-[#141413]/15 bg-[#F2EDE2] text-[#46494E] hover:text-[#141413]'
                }`}
              >
                All Topics ({journalArticles.length})
              </button>

              {journalCategories.map((cat) => {
                const count = journalArticles.filter(
                  (a) => a.category === cat
                ).length;
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#141413] text-[#F9F6EE]'
                        : 'border border-[#141413]/15 bg-[#F2EDE2] text-[#46494E] hover:text-[#141413]'
                    }`}
                  >
                    {cat} <span className="font-mono opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <label htmlFor="journal-search" className="sr-only">
                Search technical journal essays
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595D63]"
              />
              <input
                id="journal-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SQL, Airflow, ML..."
                className="min-h-[40px] w-full border border-[#141413]/20 bg-[#F2EDE2] pl-9 pr-3 text-sm text-[#141413] placeholder:text-[#6E7278] focus:border-[#B83214] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Publication Body */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
        {/* Featured Essay Lead */}
        {featuredArticle && (
          <article className="mb-16 grid grid-cols-1 items-center gap-10 border-b border-[#141413]/20 pb-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {featuredArticle.coverImage && (
                <div className="overflow-hidden border border-[#141413]/15 bg-[#EAE3D5]">
                  <img
                    src={featuredArticle.coverImage}
                    alt={featuredArticle.coverAlt}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#595D63]">
                <span className="font-semibold text-[#B83214]">
                  Featured Monograph
                </span>
                <span aria-hidden="true">·</span>
                <span>{featuredArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {featuredArticle.readingTimeMinutes} min read
                </span>
              </div>

              <h2 className="mt-3 font-editorial text-3xl font-medium leading-tight text-[#141413] sm:text-4xl [text-wrap:balance]">
                {featuredArticle.title}
              </h2>

              <p className="mt-4 text-base leading-relaxed text-[#2C2E32]">
                {featuredArticle.excerpt}
              </p>

              <p className="mt-4 font-mono text-[11px] text-[#595D63]">
                {featuredArticle.status} · {featuredArticle.tags.join(' · ')}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenArticle(featuredArticle.slug)}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#141413] px-5 py-2.5 text-xs font-semibold text-[#F9F6EE] transition-colors hover:bg-[#B83214]"
                >
                  <span>Read Full Monograph</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Filtered Essays Editorial Ledger */}
        {filteredArticles.length === 0 ? (
          <div className="border border-dashed border-[#141413]/25 bg-[#F2EDE2] p-10 text-center">
            <p className="font-editorial text-2xl font-medium text-[#141413]">
              No matching essays found
            </p>
            <p className="mt-2 text-sm text-[#46494E]">
              Try clearing your search query or switching back to All Topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center bg-[#141413] px-4 py-2 text-xs font-semibold text-[#F9F6EE]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Secondary Visual Asymmetric Grid (top 2) */}
            {paginatedList.some((a) => a.coverImage) && (
              <div className="grid grid-cols-1 gap-10 border-b border-[#141413]/15 pb-12 md:grid-cols-2">
                {paginatedList
                  .filter((a) => a.coverImage)
                  .map((article) => (
                    <article
                      key={article.slug}
                      className="flex flex-col justify-between border border-[#141413]/15 bg-[#F2EDE2] p-6"
                    >
                      <div>
                        {article.coverImage && (
                          <div className="mb-5 overflow-hidden border border-[#141413]/12 bg-[#EAE3D5]">
                            <img
                              src={article.coverImage}
                              alt={article.coverAlt}
                              referrerPolicy="no-referrer"
                              className="aspect-[4/3] w-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#595D63]">
                          <span className="font-semibold text-[#B83214]">
                            {article.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{article.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {article.readingTimeMinutes} min read
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-editorial text-2xl font-medium leading-snug text-[#141413]">
                          {article.title}
                        </h3>

                        <p className="mt-3 text-sm leading-relaxed text-[#46494E]">
                          {article.excerpt}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#141413]/12 pt-4">
                        <span className="font-mono text-[11px] text-[#595D63]">
                          {article.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenArticle(article.slug)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-semibold text-[#141413] underline underline-offset-4 hover:text-[#B83214]"
                        >
                          <span>Read Essay</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
            )}

            {/* Compact Editorial Archive Rows */}
            <div className="divide-y divide-[#141413]/15 border-b border-[#141413]/15">
              {paginatedList
                .filter((a) => !a.coverImage)
                .map((article) => {
                  const linkedProjects = projects.filter((p) =>
                    article.relatedProjectIds.includes(p.id)
                  );
                  return (
                    <article
                      key={article.slug}
                      className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start"
                    >
                      <div className="lg:col-span-4">
                        <div className="flex items-center gap-2 font-mono text-xs text-[#B83214]">
                          <span>0{article.order}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.category}</span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-[#595D63]">
                          {article.status} · {article.readingTimeMinutes} min read
                        </p>
                      </div>

                      <div className="lg:col-span-6">
                        <h3 className="font-editorial text-2xl font-medium text-[#141413]">
                          {article.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#46494E]">
                          {article.excerpt}
                        </p>
                        {linkedProjects.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#595D63]">
                            <span>Connected system:</span>
                            {linkedProjects.map((proj) => (
                              <button
                                key={proj.id}
                                type="button"
                                onClick={() => onSelectProjectId(proj.id)}
                                className="font-medium text-[#141413] underline underline-offset-4 hover:text-[#B83214]"
                              >
                                {proj.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex lg:col-span-2 lg:justify-end">
                        <button
                          type="button"
                          onClick={() => onOpenArticle(article.slug)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#141413]/25 px-4 py-2 text-xs font-semibold text-[#141413] whitespace-nowrap hover:bg-[#141413] hover:text-[#F9F6EE]"
                        >
                          <span>Read</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                  className="inline-flex min-h-[44px] items-center border border-[#141413]/25 bg-[#F2EDE2] px-6 py-2.5 font-mono text-xs font-semibold text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F9F6EE]"
                >
                  Load Remaining Essays ({listArticles.length - visibleLimit} more)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
