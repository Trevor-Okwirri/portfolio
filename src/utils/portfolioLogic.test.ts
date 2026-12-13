import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGmailComposeHref,
  buildMailtoHref,
  filterProjects,
  formatInquiryEmailPayload,
  generatePlainTextCv,
  groupSkillsByTier,
  splitSkillsByTrajectory,
  validateContactForm,
} from './portfolioLogic';
import {
  experiences,
  portfolioProfile,
  projects,
  skillsCatalog,
} from '../data/portfolio';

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
    message: 'Too short',
  });

  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.message);

  const valid = validateContactForm({
    name: 'Jane Recruiter',
    email: 'jane@company.com',
    organization: 'DataCorp',
    message: 'We would love to discuss a junior data engineering opportunity.',
  });

  assert.deepEqual(valid, {});
});

test('buildMailtoHref, buildGmailComposeHref, and formatInquiryEmailPayload encode details properly', () => {
  const sample = {
    name: 'Alex Manager',
    email: 'alex@tech.io',
    organization: 'Observatory Labs',
    message: 'Let us collaborate on an open-source pipeline project.',
  };

  const mailtoHref = buildMailtoHref('trevorokwirri@gmail.com', sample);
  assert.ok(mailtoHref.startsWith('mailto:trevorokwirri%40gmail.com?subject='));
  assert.ok(mailtoHref.includes('Observatory%20Labs'));
  assert.ok(!mailtoHref.includes('Opportunity%20Type'));

  const gmailHref = buildGmailComposeHref('trevorokwirri@gmail.com', sample);
  assert.ok(gmailHref.startsWith('https://mail.google.com/mail/?view=cm&fs=1&to=trevorokwirri%40gmail.com'));
  assert.ok(gmailHref.includes('&su='));
  assert.ok(gmailHref.includes('Observatory%20Labs'));

  const payload = formatInquiryEmailPayload('trevorokwirri@gmail.com', sample);
  assert.ok(payload.clipboardText.includes('To: trevorokwirri@gmail.com'));
  assert.ok(payload.clipboardText.includes('Organization: Observatory Labs'));
});

test('generatePlainTextCv produces an ATS-compliant resume with links, optional phone, and reverse-chronological roles', () => {
  const cv = generatePlainTextCv(
    { ...portfolioProfile, phone: '+254 700 000 000' },
    skillsCatalog,
    experiences,
    projects,
    'https://trevorokwirri.dev'
  );

  assert.ok(cv.includes('TREVOR OKWIRRI'));
  assert.ok(cv.includes('Nairobi, Kenya | +254 700 000 000 | trevorokwirri@gmail.com'));
  assert.ok(cv.includes('Portfolio: https://trevorokwirri.dev'));
  assert.ok(cv.includes('LinkedIn: https://www.linkedin.com/in/trevor-okwirri-15b692274'));
  assert.ok(cv.includes('GitHub: https://github.com/Trevor-Okwirri'));
  assert.ok(cv.includes('PROFESSIONAL SUMMARY'));
  assert.ok(cv.includes('TECHNICAL SKILLS'));
  assert.ok(cv.includes('PROFESSIONAL EXPERIENCE'));
  assert.ok(cv.includes('SELECTED PROJECTS'));
  assert.ok(cv.includes('EDUCATION'));
  assert.ok(cv.includes('Ongoing Undergraduate Programme'));

  // Reverse-chronological ATS order: most recent role (GDG On Campus JKUAT) before earliest (Wipeduck)
  const gdgIdx = cv.indexOf('GDG On Campus JKUAT');
  const zomitIdx = cv.indexOf('Zomit');
  const wipeduckIdx = cv.indexOf('Wipeduck');
  assert.ok(gdgIdx > -1 && zomitIdx > -1 && wipeduckIdx > -1);
  assert.ok(gdgIdx < zomitIdx && zomitIdx < wipeduckIdx);

  // Without phone configured, omits phone cleanly without placeholder text
  const cvNoPhone = generatePlainTextCv(
    portfolioProfile,
    skillsCatalog,
    experiences,
    projects,
    'https://trevorokwirri.dev'
  );
  assert.ok(cvNoPhone.includes('Nairobi, Kenya | trevorokwirri@gmail.com'));
});

