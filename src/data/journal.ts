import eventsPipelineCover from '../assets/images/journal_cover_events_pipeline_1797105045992.jpg';
import backendBridgeCover from '../assets/images/journal_cover_backend_bridge_1797105046881.jpg';
import mlSystemsCover from '../assets/images/journal_cover_ml_systems_1797105046874.jpg';
import { JournalArticle, JournalCategory } from '../types/portfolio';
import { parseJournalMarkdown } from '../utils/markdownParser';

const COVER_MAP: Record<string, string> = {
  events_pipeline: eventsPipelineCover,
  backend_bridge: backendBridgeCover,
  ml_systems: mlSystemsCover,
};

const rawMarkdownModules = import.meta.glob('../content/journal/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const journalCategories: JournalCategory[] = [
  'Data Engineering',
  'Machine Learning',
  'Data Science',
  'Analytics',
  'Software Engineering',
  'Cloud & Infrastructure',
  'Engineering Perspectives',
];

export const journalArticles: JournalArticle[] = Object.values(rawMarkdownModules)
  .map((raw) =>
    parseJournalMarkdown(raw, (key) => COVER_MAP[key] ?? null)
  )
  .sort((a, b) => a.order - b.order);

export function getJournalArticleBySlug(slug: string): JournalArticle | undefined {
  return journalArticles.find((article) => article.slug === slug);
}

export function getArticlesForProject(projectId: string): JournalArticle[] {
  return journalArticles.filter((article) =>
    article.relatedProjectIds.includes(projectId)
  );
}
