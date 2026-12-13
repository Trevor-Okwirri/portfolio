import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingTime,
  filterJournalArticles,
  parseJournalMarkdown,
} from './markdownParser';
import { tokenizeCodeLine } from './codeHighlighter';

const SAMPLE_MD = `---
order: 1
slug: sample-pipeline-note
title: From Application Events to Analytical Data
subtitle: Why clean relational schemas save downstream ELT
category: Data Engineering
tags: [PostgreSQL, ELT, Data Modelling]
status: Study Monograph · Working Essay
dateLabel: Proposed Essay · 01
featured: true
coverKey: events_pipeline
coverAlt: Abstract pipeline flow artwork
coverCaption: Fig. 1 — Operational fragments aligning into streams
excerpt: Tracing how transactional API writes transition into idempotent analytical tables.
relatedProjectIds: [camdell-architecture, blueprint-data-pipeline]
---

## Operational Origins

Application events originate in transactional databases.

\`\`\`sql warehouse_staging.sql
SELECT user_id, COUNT(*) AS orders_count
FROM raw_orders
GROUP BY user_id;
\`\`\`

$$
\\text{Retention}_t = \\frac{|U_t \\cap U_0|}{|U_0|}
caption: Equation 1 — Cohort retention ratio relative to signup cohort U0.
$$

> Reliable pipelines start at the API contract, not the warehouse. — Engineering Principle

| Layer | Purpose | Failure Mode |
| :--- | :--- | :--- |
| Raw Landing | Immutable append | Missing schema keys |
| Curated Mart | Joined BI metrics | Metric drift |

:::diagram olap_boundary | Transactional vs Analytical Read Separation
Separating write-optimized OLTP engines from analytical read schemas prevents reporting queries from degrading checkout latency.
:::

:::references
- Kimball & Ross — The Data Warehouse Toolkit (Star Schema Fundamentals)
:::
`;

test('parseJournalMarkdown parses frontmatter, reading time, TOC, and structural blocks', () => {
  const article = parseJournalMarkdown(SAMPLE_MD, (key) =>
    key === 'events_pipeline' ? '/covers/events.jpg' : null
  );

  assert.equal(article.slug, 'sample-pipeline-note');
  assert.equal(article.category, 'Data Engineering');
  assert.equal(article.featured, true);
  assert.equal(article.coverImage, '/covers/events.jpg');
  assert.deepEqual(article.relatedProjectIds, [
    'camdell-architecture',
    'blueprint-data-pipeline',
  ]);
  assert.equal(article.toc.length, 1);
  assert.equal(article.toc[0].id, 'operational-origins');
  assert.ok(article.readingTimeMinutes >= 1);

  const blockTypes = article.blocks.map((b) => b.type);
  assert.deepEqual(blockTypes, [
    'heading',
    'paragraph',
    'code',
    'math',
    'blockquote',
    'table',
    'diagram',
    'references',
  ]);
});

test('calculateReadingTime estimates at least 1 minute and scales by word count', () => {
  const short = calculateReadingTime('Hello world.');
  assert.equal(short.readingTimeMinutes, 1);

  const longBody = new Array(450).fill('pipeline').join(' ');
  const longStats = calculateReadingTime(longBody);
  assert.equal(longStats.readingTimeMinutes, 3);
});

test('filterJournalArticles filters by category and search query', () => {
  const articleA = parseJournalMarkdown(SAMPLE_MD);
  const articleB = parseJournalMarkdown(`---
order: 2
slug: ml-serving
title: Machine Learning Inference Contracts
category: Machine Learning
tags: [Scikit-learn, FastAPI]
excerpt: Validating feature schemas before model prediction.
---
Body prose.
`);

  assert.equal(filterJournalArticles([articleA, articleB], 'All', '').length, 2);
  assert.equal(
    filterJournalArticles([articleA, articleB], 'Machine Learning', '').length,
    1
  );
  assert.equal(
    filterJournalArticles([articleA, articleB], 'All', 'fastapi')[0].slug,
    'ml-serving'
  );
});

test('tokenizeCodeLine identifies SQL keywords, strings, and comments', () => {
  const tokens = tokenizeCodeLine(
    "SELECT name FROM users WHERE status = 'active' -- active only",
    'sql'
  );
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'SELECT'));
  assert.ok(tokens.some((t) => t.type === 'string' && t.value === "'active'"));
  assert.ok(tokens.some((t) => t.type === 'comment' && t.value.includes('-- active only')));
});
