import {
  ContactFormValues,
  ContactValidationErrors,
  PortfolioProfile,
  ProficiencyTier,
  ProjectCaseStudy,
  ProjectStatus,
  SkillDomainId,
  SkillItem,
} from '../types/portfolio';

export type ProjectFilter = 'all' | ProjectStatus;

export const PROFICIENCY_ORDER: ProficiencyTier[] = [
  'Production Proven',
  'Commercial Applied',
  'Data Stack — Applied',
  'Data Stack — Pre-Production',
];

export function filterProjects(
  items: ProjectCaseStudy[],
  filter: ProjectFilter
): ProjectCaseStudy[] {
  if (filter === 'all') {
    return items;
  }
  return items.filter((item) => item.status === filter);
}

export function groupSkillsByTier(
  skills: SkillItem[],
  domain: SkillDomainId | 'all'
): Record<ProficiencyTier, SkillItem[]> {
  const filtered =
    domain === 'all' ? skills : skills.filter((skill) => skill.domain === domain);

  const grouped: Record<ProficiencyTier, SkillItem[]> = {
    'Production Proven': [],
    'Commercial Applied': [],
    'Data Stack — Applied': [],
    'Data Stack — Pre-Production': [],
  };

  for (const skill of filtered) {
    grouped[skill.proficiency].push(skill);
  }

  return grouped;
}

export function splitSkillsByTrajectory(
  skills: SkillItem[],
  domain: SkillDomainId | 'all'
): {
  alignment: SkillItem[];
  foundation: SkillItem[];
} {
  const filtered =
    domain === 'all' ? skills : skills.filter((skill) => skill.domain === domain);

  return {
    alignment: filtered.filter((s) => s.trajectoryRole === 'alignment'),
    foundation: filtered.filter((s) => s.trajectoryRole === 'foundation'),
  };
}

export function validateContactForm(
  values: ContactFormValues
): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail) {
    errors.email = 'Please enter an email address so Trevor can reply.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 15) {
    errors.message =
      'Please share a brief note about the role, project, or collaboration (at least 15 characters).';
  }

  return errors;
}

export function formatInquiryEmailPayload(
  recipientEmail: string,
  values: ContactFormValues
): {
  to: string;
  subject: string;
  body: string;
  clipboardText: string;
} {
  const to = recipientEmail.trim();
  const subject = `[Portfolio Inquiry] from ${values.name.trim()}`;
  const bodyLines = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    values.organization.trim()
      ? `Organization: ${values.organization.trim()}`
      : null,
    '',
    values.message.trim(),
  ].filter((line): line is string => line !== null);

  const body = bodyLines.join('\n');
  const clipboardText = [`To: ${to}`, `Subject: ${subject}`, '', body].join('\n');

  return { to, subject, body, clipboardText };
}

export function buildMailtoHref(
  recipientEmail: string,
  values: ContactFormValues
): string {
  const { to, subject, body } = formatInquiryEmailPayload(recipientEmail, values);
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function buildGmailComposeHref(
  recipientEmail: string,
  values: ContactFormValues
): string {
  const { to, subject, body } = formatInquiryEmailPayload(recipientEmail, values);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    to
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function generatePlainTextCv(
  profile: PortfolioProfile,
  skills: SkillItem[]
): string {
  const productionSkills = skills
    .filter((s) => s.proficiency === 'Production Proven')
    .map((s) => s.name)
    .join(', ');
  const appliedSkills = skills
    .filter((s) => s.proficiency === 'Commercial Applied')
    .map((s) => s.name)
    .join(', ');
  const dataAppliedSkills = skills
    .filter((s) => s.proficiency === 'Data Stack — Applied')
    .map((s) => s.name)
    .join(', ');
  const dataPreProdSkills = skills
    .filter((s) => s.proficiency === 'Data Stack — Pre-Production')
    .map((s) => s.name)
    .join(', ');

  return [
    `${profile.name.toUpperCase()}`,
    `${profile.headline}`,
    `Location: ${profile.location} | Email: ${profile.email}`,
    profile.linkedinUrl ? `LinkedIn: ${profile.linkedinUrl}` : 'LinkedIn: [Pending configuration]',
    profile.githubUrl ? `GitHub: ${profile.githubUrl}` : 'GitHub: [Pending configuration]',
    '',
    'PROFILE',
    profile.centralStatement,
    profile.heroSummary,
    '',
    'EDUCATION',
    `${profile.education.degree} — ${profile.education.institution} (${profile.education.shortName})`,
    `Status: ${profile.education.status}`,
    `Relevant Areas: ${profile.education.coursework.join(', ')}`,
    '',
    'EXPERIENCE & PROJECT HISTORY',
    '1. Wipeduck (Som Sambhav Limited) — Mobile Application Developer (Mar 2024 – Jul 2024 · 5 mos · Internship · Remote)',
    '   Developed e-commerce and payment features for Sambhav (Flutter & Firebase), collaborating with designers and backend engineers.',
    '',
    '2. Upwork — Full-Stack Software Engineer (Sep 2024 – Dec 2025 · 1 yr 4 mos · Freelance · Remote)',
    '   Developed and launched Flutter mobile apps (iOS/Android), React.js & Laravel web systems, and AWS deployments.',
    '',
    '3. Camdell — Software & Application Engineering Contributor (Dec 2024 – Nov 2025 · Project Experience)',
    '   Multi-vendor commerce project supporting merchant, customer, administrative, and employee interfaces.',
    '   Stack: Laravel, Vue.js, Nuxt, Flutter, PostgreSQL, PostGIS, Redis, Typesense, MinIO, Sanctum, Reverb, Docker.',
    '',
    '4. Zomit — Associate Web Developer (Jun 2026 – Present · Full-time · Remote)',
    '   Developing and maintaining Laravel applications for customers buying, selling, and repairing mobile phones.',
    '',
    '5. GDG On Campus JKUAT — Cloud Lead (Sep 2026 – Present · Part-time · Nairobi, Kenya)',
    '   Leading the cloud track (Core Team 2026/2027), focusing on cloud computing and Infrastructure as Code (IaC).',
    '',
    'TECHNICAL CAPABILITIES & DATA ALIGNMENT',
    `Production Proven (Software Core): ${productionSkills}`,
    `Commercial Applied (Systems & Infra): ${appliedSkills}`,
    `Data Stack — Applied (Ready for Prod): ${dataAppliedSkills}`,
    `Data Stack — Architected (Pre-Production): ${dataPreProdSkills}`,
    '',
    'EMERGING FOCUS AREAS',
    profile.focusAreas.join(' · '),
  ].join('\n');
}
