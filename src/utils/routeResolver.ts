export type AppRoute =
  | { view: 'home' }
  | { view: 'journal-home' }
  | { view: 'journal-article'; slug: string }
  | { view: 'research-topic'; topicId: string };

export function resolveAppRoute(pathname: string): AppRoute {
  const clean = (pathname || '/').trim();
  if (clean === '/journal' || clean === '/journal/') {
    return { view: 'journal-home' };
  }

  const journalMatch = clean.match(/^\/journal\/([^/]+)\/?$/);
  if (journalMatch) {
    return { view: 'journal-article', slug: decodeURIComponent(journalMatch[1]) };
  }

  const researchMatch = clean.match(/^\/research\/([^/]+)\/?$/);
  if (researchMatch) {
    return {
      view: 'research-topic',
      topicId: decodeURIComponent(researchMatch[1]),
    };
  }

  return { view: 'home' };
}
