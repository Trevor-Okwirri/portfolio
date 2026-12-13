import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  filterProjects,
  generatePlainTextCv,
  groupSkillsByTier,
  splitSkillsByTrajectory,
  validateContactForm,
} from './portfolioLogic';
import { portfolioProfile, projects, skillsCatalog } from '../data/portfolio';

test('filterProjects separates implemented work and planned blueprints accurately', () => {
  const all = filterProjects(projects, 'all');
  const implemented = filterProjects(projects, 'implemented');
  const blueprints = filterProjects(projects, 'blueprint');

  assert.equal(all.length, projects.length);
  assert.equal(implemented.length, 2);
  assert.equal(blueprints.length, 4);
  assert.ok(implemented.every((p) => p.status === 'implemented'));
  assert.ok(blueprints.every((p) => p.status === 'blueprint'));
});

test('groupSkillsByTier and splitSkillsByTrajectory cover all skills accurately', () => {
  const groupedAll = groupSkillsByTier(skillsCatalog, 'all');
  const totalCount =
    groupedAll['Production Proven'].length +
    groupedAll['Commercial Applied'].length +
    groupedAll['Data Stack — Applied'].length +
    groupedAll['Data Stack — Pre-Production'].length;

  assert.equal(totalCount, skillsCatalog.length);

  const softwareOnly = groupSkillsByTier(skillsCatalog, 'software');
  assert.ok(
    softwareOnly['Production Proven'].some((s) => s.name === 'Laravel')
  );
  assert.ok(
    softwareOnly['Commercial Applied'].some((s) => s.name === 'Node.js')
  );

  const split = splitSkillsByTrajectory(skillsCatalog, 'all');
  assert.equal(split.alignment.length + split.foundation.length, skillsCatalog.length);
  assert.equal(split.alignment.length, 12);
  assert.equal(split.foundation.length, 10);
  for (const requiredTool of [
    'Apache Airflow',
    'Apache Kafka',
    'Databricks',
    'MLflow',
    'TensorFlow',
    'PyTorch',
    'Excel',
  ]) {
    assert.ok(
      split.alignment.some((s) => s.name === requiredTool),
      `Expected current tool ${requiredTool}`
    );
  }
  assert.ok(split.foundation.some((s) => s.name === 'Laravel'));
  assert.ok(skillsCatalog.every((s) => Boolean(s.logoId)));
});

test('validateContactForm catches missing/invalid fields and accepts valid input', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    organization: '',
    opportunityType: 'Internship / Attachment',
    message: 'Too short',
  });

  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.message);

  const valid = validateContactForm({
    name: 'Jane Recruiter',
    email: 'jane@company.com',
    organization: 'DataCorp',
    opportunityType: 'Junior Data / Software Role',
    message: 'We would love to discuss a junior data engineering opportunity.',
  });

  assert.deepEqual(valid, {});
});

test('buildMailtoHref encodes subject and recipient properly', () => {
  const href = buildMailtoHref('trevorokwirri@gmail.com', {
    name: 'Alex Manager',
    email: 'alex@tech.io',
    organization: 'Observatory Labs',
    opportunityType: 'Project Collaboration',
    message: 'Let us collaborate on an open-source pipeline project.',
  });

  assert.ok(href.startsWith('mailto:trevorokwirri%40gmail.com?subject='));
  assert.ok(href.includes('Observatory%20Labs'));
});

test('generatePlainTextCv preserves verified education ongoing status and email', () => {
  const cv = generatePlainTextCv(portfolioProfile, skillsCatalog);

  assert.ok(cv.includes('TREVOR OKWIRRI'));
  assert.ok(cv.includes('trevorokwirri@gmail.com'));
  assert.ok(cv.includes('Ongoing Undergraduate Programme'));
  assert.ok(cv.includes('Camdell'));
});
