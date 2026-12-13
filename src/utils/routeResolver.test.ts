import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAppRoute } from './routeResolver';

test('resolveAppRoute resolves home, journal, article, and research pages cleanly', () => {
  assert.deepEqual(resolveAppRoute('/'), { view: 'home' });
  assert.deepEqual(resolveAppRoute('/journal'), { view: 'journal-home' });
  assert.deepEqual(resolveAppRoute('/journal/'), { view: 'journal-home' });
  assert.deepEqual(
    resolveAppRoute('/journal/end-to-end-pipeline-python-postgres-airflow'),
    {
      view: 'journal-article',
      slug: 'end-to-end-pipeline-python-postgres-airflow',
    }
  );
  assert.deepEqual(resolveAppRoute('/research/event-driven-data-pipelines'), {
    view: 'research-topic',
    topicId: 'event-driven-data-pipelines',
  });
  assert.deepEqual(resolveAppRoute('/unknown-path'), { view: 'home' });
});
