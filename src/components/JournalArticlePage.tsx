import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Layers, Share2 } from 'lucide-react';
import { getJournalArticleBySlug, journalArticles } from '../data/journal';
import { portfolioProfile, projects } from '../data/portfolio';
import { MarkdownBlock } from '../types/portfolio';
import { tokenizeCodeLine } from '../utils/codeHighlighter';
import { clamp01 } from '../utils/scrollMath';
import { ArticleChart, ArticleDiagram } from './ArticleVisuals';
import { PortraitStage } from './PortraitStage';

interface JournalArticlePageProps {
  slug: string;
  onBackToJournal: () => void;
  onOpenArticle: (slug: string) => void;
  onSelectProjectId: (projectId: string) => void;
  customPortraitUrl: string | null;
  onUploadPortrait: (dataUrl: string | null) => void;
}

function renderInlineFormatting(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\$[^$]+\$)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded-sm bg-[#EAE3D5] px-1.5 py-0.5 font-mono text-[0.86em] text-[#B83214]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#141413]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('$') && part.endsWith('$')) {
      return (
        <span
          key={idx}
          className="font-editorial italic text-[#141413]"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CodeBlock({
  language,
  filename,
  code,
}: {
  language: string;
  filename?: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-8 overflow-hidden rounded-sm border border-[#141413]/20 bg-[#0D1015] text-[#F4F1EA]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#141820] px-4 py-2 text-xs">
        <span className="font-mono text-[#A6AEBA]">
          {filename ? `${filename} · ` : ''}
          {language.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#D6D9DF] hover:text-[#F05A36]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#F05A36]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>
          {code.split('\n').map((line, lIdx) => (
            <div key={lIdx} className="min-h-[1.4em]">
              {tokenizeCodeLine(line, language).map((token, tIdx) => {
                const cls =
                  token.type === 'keyword'
                    ? 'text-[#F05A36] font-medium'
                    : token.type === 'string'
                    ? 'text-[#A3D9A5]'
                    : token.type === 'comment'
                    ? 'text-[#7E8693] italic'
                    : token.type === 'number'
                    ? 'text-[#F2C97D]'
                    : token.type === 'operator'
                    ? 'text-[#9CC3E6]'
                    : 'text-[#E5DFD2]';
                return (
                  <span key={tIdx} className={cls}>
                    {token.value}
                  </span>
                );
              })}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function renderMarkdownBlock(block: MarkdownBlock, idx: number, isFirstPara: boolean) {
  switch (block.type) {
    case 'heading':
      return block.level === 2 ? (
        <h2
          key={idx}
          id={block.id}
          className="mt-12 scroll-mt-24 font-editorial text-2xl font-medium text-[#141413] sm:text-3xl"
        >
          {block.text}
        </h2>
      ) : (
        <h3
          key={idx}
          id={block.id}
          className="mt-8 scroll-mt-24 font-editorial text-xl font-medium text-[#141413]"
        >
          {block.text}
        </h3>
      );

    case 'paragraph':
      return (
        <p
          key={idx}
          className={`mt-5 text-[16.5px] leading-[1.8] text-[#232529] ${
            isFirstPara
              ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-editorial first-letter:text-5xl first-letter:font-medium first-letter:leading-none first-letter:text-[#B83214]'
              : ''
          }`}
        >
          {renderInlineFormatting(block.text)}
        </p>
      );

    case 'blockquote':
      return (
        <blockquote
          key={idx}
          className="my-10 border-y border-[#141413]/15 py-6 text-center"
        >
          <p className="font-editorial text-2xl italic leading-snug text-[#141413]">
            &ldquo;{block.text}&rdquo;
          </p>
          {block.attribution && (
            <footer className="mt-2 font-mono text-xs text-[#B83214]">
              {block.attribution}
            </footer>
          )}
        </blockquote>
      );

    case 'code':
      return (
        <CodeBlock
          key={idx}
          language={block.language}
          filename={block.filename}
          code={block.code}
        />
      );

    case 'math':
      return (
        <div
          key={idx}
          className="my-8 border border-[#141413]/15 bg-[#F2EDE2] px-6 py-5 text-center"
        >
          <p className="overflow-x-auto font-editorial text-lg italic tracking-wide text-[#141413]">
            {block.expression}
          </p>
          {block.caption && (
            <p className="mt-2 font-mono text-[11px] text-[#595D63]">
              {block.caption}
            </p>
          )}
        </div>
      );

    case 'table':
      return (
        <div
          key={idx}
          className="my-8 overflow-x-auto border border-[#141413]/15 bg-[#F2EDE2]"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#141413]/20 bg-[#EAE3D5]">
                {block.headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-4 py-3 font-mono text-xs font-semibold text-[#141413]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141413]/12">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-4 py-3 align-top text-xs leading-relaxed text-[#2C2E32]"
                    >
                      {renderInlineFormatting(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'list':
      return block.ordered ? (
        <ol key={idx} className="my-5 list-decimal space-y-2 pl-6 text-base text-[#232529]">
          {block.items.map((item, iIdx) => (
            <li key={iIdx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      ) : (
        <ul key={idx} className="my-5 space-y-2 pl-4 text-base text-[#232529]">
          {block.items.map((item, iIdx) => (
            <li key={iIdx} className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#B83214] pt-1">/</span>
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );

    case 'diagram':
      return (
        <ArticleDiagram
          key={idx}
          variant={block.variant}
          title={block.title}
          caption={block.caption}
        />
      );

    case 'chart':
      return (
        <ArticleChart
          key={idx}
          variant={block.variant}
          title={block.title}
          caption={block.caption}
        />
      );

    case 'references':
      return (
        <aside
          key={idx}
          className="mt-12 border-t border-[#141413]/20 pt-6"
        >
          <p className="font-mono text-xs font-semibold text-[#B83214]">
            References &amp; Further Reading
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[#46494E]">
            {block.items.map((item, rIdx) => (
              <li key={rIdx} className="flex items-start gap-2">
                <span className="font-mono text-xs text-[#B83214] tabular-nums">
                  [{rIdx + 1}]
                </span>
                <span>
                  <strong className="font-medium text-[#141413]">
                    {item.label}
                  </strong>
                  {item.detail ? ` — ${item.detail}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      );
  }
}

export function JournalArticlePage({
  slug,
  onBackToJournal,
  onOpenArticle,
  onSelectProjectId,
  customPortraitUrl,
  onUploadPortrait,
}: JournalArticlePageProps) {
  const article = getJournalArticleBySlug(slug);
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
  }, [slug]);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center bg-[#F9F6EE] text-[#141413]">
        <h1 className="font-editorial text-3xl font-medium">Essay not found</h1>
        <button
          type="button"
          onClick={onBackToJournal}
          className="mt-6 inline-flex items-center gap-2 bg-[#141413] px-5 py-2.5 text-xs font-semibold text-[#F9F6EE]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Journal</span>
        </button>
      </div>
    );
  }

  const currentIdx = journalArticles.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentIdx > 0 ? journalArticles[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < journalArticles.length - 1
      ? journalArticles[currentIdx + 1]
      : null;

  const connectedProjects = projects.filter((p) =>
    article.relatedProjectIds.includes(p.id)
  );
  const relatedArticles = journalArticles
    .filter(
      (a) => a.slug !== article.slug && (a.category === article.category || a.order <= 3)
    )
    .slice(0, 2);

  let firstParagraphSeen = false;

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
      data-testid="journal-article-page"
      className="min-h-screen bg-[#F9F6EE] text-[#141413]"
    >
      {/* Dedicated Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="sticky top-16 z-30 h-[2px] w-full bg-[#141413]/10"
      >
        <div
          className="h-full origin-left bg-[#B83214]"
          style={{ transform: `scaleX(${readProgress})` }}
        />
      </div>

      {/* Article Header */}
      <header className="bg-gradient-to-b from-[#F2EDE2] via-[#F2EDE2] to-[#F9F6EE]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/12 pb-5">
            <button
              type="button"
              onClick={onBackToJournal}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs font-medium text-[#141413] hover:text-[#B83214]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Notes on Data, Systems &amp; Intelligence</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#141413]/20 bg-[#F9F6EE] px-3 py-1.5 font-mono text-xs text-[#141413] hover:border-[#B83214]"
            >
              {copiedUrl ? (
                <Check className="h-3.5 w-3.5 text-[#B83214]" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              <span>{copiedUrl ? 'Link Copied' : 'Share Essay'}</span>
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#595D63]">
            <span className="font-semibold text-[#B83214]">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{article.status}</span>
            <span aria-hidden="true">·</span>
            <span>{article.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {article.readingTimeMinutes} min read ({article.wordCount} words)
            </span>
          </div>

          <h1 className="mt-4 font-editorial text-3xl font-medium leading-[1.1] tracking-tight text-[#141413] sm:text-5xl [text-wrap:balance]">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#46494E]">
              {article.subtitle}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/12 pt-5">
            <PortraitStage
              variant="byline"
              customPortraitUrl={customPortraitUrl}
              onUploadPortrait={onUploadPortrait}
            />
            <p className="font-mono text-xs text-[#595D63]">
              Topics: {article.tags.join(' · ')}
            </p>
          </div>

          {article.coverImage && (
            <figure className="mt-8">
              <div className="overflow-hidden border border-[#141413]/15 bg-[#EAE3D5]">
                <img
                  src={article.coverImage}
                  alt={article.coverAlt}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              {article.coverCaption && (
                <figcaption className="mt-2 font-editorial text-xs italic text-[#595D63]">
                  {article.coverCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </header>

      {/* Main Long-Form Reading Grid: Sticky TOC + Comfortable Measure Body */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Sticky Table of Contents & Connected Projects */}
          <aside className="lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-24">
              {article.toc.length > 0 && (
                <nav
                  aria-label="Table of contents"
                  className="border border-[#141413]/15 bg-[#F2EDE2] p-5"
                >
                  <p className="font-mono text-xs font-semibold text-[#B83214]">
                    In This Monograph
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {article.toc.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? 'pl-3' : ''}
                      >
                        <a
                          href={`#${item.id}`}
                          className="block py-1 leading-snug text-[#2C2E32] hover:text-[#B83214]"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              {connectedProjects.length > 0 && (
                <div className="border border-[#141413]/15 bg-[#F2EDE2] p-5">
                  <p className="font-mono text-xs font-semibold text-[#141413]">
                    Connected Portfolio Systems
                  </p>
                  <div className="mt-3 space-y-3">
                    {connectedProjects.map((project) => (
                      <div
                        key={project.id}
                        className="border-t border-[#141413]/12 pt-3 first:border-t-0 first:pt-0"
                      >
                        <p className="font-mono text-[10px] text-[#B83214]">
                          {project.statusLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProjectId(project.id)}
                          className="mt-1 flex items-start gap-1.5 text-left text-xs font-semibold text-[#141413] underline underline-offset-4 hover:text-[#B83214]"
                        >
                          <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B83214]" />
                          <span>{project.title}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Prose Column (Comfortable 68ch Reading Measure) */}
          <div className="max-w-[68ch] lg:col-span-8">
            {article.blocks.map((block, idx) => {
              const isFirst = block.type === 'paragraph' && !firstParagraphSeen;
              if (block.type === 'paragraph') firstParagraphSeen = true;
              return renderMarkdownBlock(block, idx, isFirst);
            })}

            {/* Author Biography Colophon */}
            <div className="mt-14 border-t border-[#141413]/20 bg-[#F2EDE2] p-6">
              <PortraitStage
                variant="byline"
                customPortraitUrl={customPortraitUrl}
                onUploadPortrait={onUploadPortrait}
              />
              <p className="mt-4 text-sm leading-relaxed text-[#2C2E32]">
                {portfolioProfile.heroSummary}
              </p>
            </div>

            {/* Previous / Next Navigation */}
            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#141413]/20 pt-8 sm:grid-cols-2">
              <div>
                {prevArticle && (
                  <button
                    type="button"
                    onClick={() => onOpenArticle(prevArticle.slug)}
                    className="group w-full border border-[#141413]/15 bg-[#F2EDE2] p-4 text-left hover:border-[#B83214]"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#595D63]">
                      <ArrowLeft className="h-3 w-3" /> Previous Essay
                    </span>
                    <p className="mt-1 font-editorial text-lg font-medium text-[#141413] group-hover:text-[#B83214]">
                      {prevArticle.title}
                    </p>
                  </button>
                )}
              </div>

              <div>
                {nextArticle && (
                  <button
                    type="button"
                    onClick={() => onOpenArticle(nextArticle.slug)}
                    className="group w-full border border-[#141413]/15 bg-[#F2EDE2] p-4 text-right hover:border-[#B83214]"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#595D63]">
                      Next Essay <ArrowRight className="h-3 w-3" />
                    </span>
                    <p className="mt-1 font-editorial text-lg font-medium text-[#141413] group-hover:text-[#B83214]">
                      {nextArticle.title}
                    </p>
                  </button>
                )}
              </div>
            </div>

            {/* Related Monographs */}
            {relatedArticles.length > 0 && (
              <div className="mt-12 border-t border-[#141413]/15 pt-8">
                <p className="font-mono text-xs font-semibold text-[#B83214]">
                  Related Reading
                </p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {relatedArticles.map((rel) => (
                    <button
                      key={rel.slug}
                      type="button"
                      onClick={() => onOpenArticle(rel.slug)}
                      className="border border-[#141413]/15 bg-[#F2EDE2] p-4 text-left hover:border-[#141413]"
                    >
                      <p className="font-mono text-[11px] text-[#B83214]">
                        {rel.category} · {rel.readingTimeMinutes} min read
                      </p>
                      <p className="mt-1.5 font-editorial text-lg font-medium text-[#141413]">
                        {rel.title}
                      </p>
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
