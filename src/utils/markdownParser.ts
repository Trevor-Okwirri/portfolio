import {
  JournalArticle,
  JournalCategory,
  JournalStatus,
  JournalTocItem,
  MarkdownBlock,
} from '../types/portfolio';

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function calculateReadingTime(rawBody: string): {
  wordCount: number;
  readingTimeMinutes: number;
} {
  const plainText = rawBody
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' equation ')
    .replace(/:::[\s\S]*?:::/g, ' ')
    .replace(/[#>*`|_-]/g, ' ');
  const words = plainText
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 210));
  return { wordCount, readingTimeMinutes };
}

function parseFrontmatter(raw: string): {
  meta: Record<string, string | string[] | boolean | number>;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n').trimStart();
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized };
  }

  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized };
  }

  const frontmatterRaw = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const meta: Record<string, string | string[] | boolean | number> = {};

  for (const line of frontmatterRaw.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();

    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      meta[key] = rawVal
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else if (rawVal === 'true' || rawVal === 'false') {
      meta[key] = rawVal === 'true';
    } else if (/^\d+$/.test(rawVal)) {
      meta[key] = Number(rawVal);
    } else {
      meta[key] = rawVal.replace(/^['"]|['"]$/g, '');
    }
  }

  return { meta, body };
}

export function parseMarkdownBlocks(body: string): {
  blocks: MarkdownBlock[];
  toc: JournalTocItem[];
} {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  const toc: JournalTocItem[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Custom architectural diagram or visualization directive
    if (trimmed.startsWith(':::diagram ') || trimmed.startsWith(':::chart ')) {
      const isDiagram = trimmed.startsWith(':::diagram ');
      const headerPart = trimmed
        .replace(isDiagram ? ':::diagram ' : ':::chart ', '')
        .trim();
      const [variant, ...titleParts] = headerPart.split('|').map((s) => s.trim());
      const captionLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        captionLines.push(lines[i].trim());
        i += 1;
      }
      i += 1;
      blocks.push({
        type: isDiagram ? 'diagram' : 'chart',
        variant: variant || 'default',
        title: titleParts.join(' | ') || variant,
        caption: captionLines.join(' ').trim(),
      });
      continue;
    }

    // References directive
    if (trimmed === ':::references') {
      const refItems: { label: string; detail: string }[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        const refLine = lines[i].trim().replace(/^-\s*/, '');
        if (refLine) {
          const [label, ...rest] = refLine.split('—').map((s) => s.trim());
          refItems.push({
            label: label || refLine,
            detail: rest.join(' — '),
          });
        }
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'references', items: refItems });
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const info = trimmed.slice(3).trim();
      const [language, filename] = info.split(/\s+/);
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({
        type: 'code',
        language: language || 'text',
        filename,
        code: codeLines.join('\n'),
      });
      continue;
    }

    // Display math block
    if (trimmed.startsWith('$$')) {
      const mathLines: string[] = [];
      let caption: string | undefined;
      if (trimmed.length > 2 && trimmed.endsWith('$$')) {
        mathLines.push(trimmed.slice(2, -2).trim());
        i += 1;
      } else {
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('$$')) {
          const mLine = lines[i].trim();
          if (mLine.startsWith('caption:')) {
            caption = mLine.replace('caption:', '').trim();
          } else {
            mathLines.push(mLine);
          }
          i += 1;
        }
        i += 1;
      }
      blocks.push({
        type: 'math',
        expression: mathLines.join('\n').trim(),
        caption,
      });
      continue;
    }

    // Headings (## or ###)
    if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
      const level: 2 | 3 = trimmed.startsWith('### ') ? 3 : 2;
      const text = trimmed.slice(level + 1).trim();
      const id = slugifyHeading(text);
      toc.push({ id, level, text });
      blocks.push({ type: 'heading', level, id, text });
      i += 1;
      continue;
    }

    // Blockquote / Pull quote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      const joined = quoteLines.join(' ').trim();
      const [quoteBody, attribution] = joined.split('—').map((s) => s.trim());
      blocks.push({
        type: 'blockquote',
        text: quoteBody || joined,
        attribution: attribution || undefined,
      });
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2; // Skip header + separator row
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Ordered or unordered list
    if (/^(-|\*|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const items: string[] = [];
      while (i < lines.length && /^(-|\*|\d+\.)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(-|\*|\d+\.)\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Paragraph (collect until blank line or structural marker)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith(':::') &&
      !lines[i].trim().startsWith('> ') &&
      !lines[i].trim().startsWith('|') &&
      !/^(-|\*|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return { blocks, toc };
}

export function parseJournalMarkdown(
  rawMarkdown: string,
  coverImageResolver?: (coverKey: string) => string | null
): JournalArticle {
  const { meta, body } = parseFrontmatter(rawMarkdown);
  const { wordCount, readingTimeMinutes } = calculateReadingTime(body);
  const { blocks, toc } = parseMarkdownBlocks(body);

  const coverKey = typeof meta.coverKey === 'string' ? meta.coverKey : '';
  const resolvedCover = coverImageResolver ? coverImageResolver(coverKey) : null;

  return {
    slug: String(meta.slug || 'untitled-essay'),
    order: typeof meta.order === 'number' ? meta.order : 99,
    title: String(meta.title || 'Untitled Engineering Note'),
    subtitle: String(meta.subtitle || ''),
    category: (String(meta.category || 'Data Engineering') as JournalCategory),
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    status: (String(
      meta.status || 'Study Monograph · Working Essay'
    ) as JournalStatus),
    dateLabel: String(meta.dateLabel || 'Proposed Essay Series'),
    readingTimeMinutes,
    wordCount,
    featured: Boolean(meta.featured),
    coverImage: resolvedCover,
    coverAlt: String(meta.coverAlt || String(meta.title || 'Technical illustration')),
    coverCaption: String(meta.coverCaption || ''),
    excerpt: String(meta.excerpt || ''),
    relatedProjectIds: Array.isArray(meta.relatedProjectIds)
      ? meta.relatedProjectIds
      : [],
    toc,
    blocks,
  };
}

export function filterJournalArticles(
  articles: JournalArticle[],
  category: JournalCategory | 'All',
  searchQuery: string
): JournalArticle[] {
  const query = searchQuery.trim().toLowerCase();
  return articles.filter((article) => {
    const matchesCategory = category === 'All' || article.category === category;
    if (!matchesCategory) return false;
    if (!query) return true;

    const haystack = [
      article.title,
      article.subtitle,
      article.excerpt,
      article.category,
      ...article.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}
