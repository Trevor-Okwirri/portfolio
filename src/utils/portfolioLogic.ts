import {
  ContactFormValues,
  ContactValidationErrors,
  ExperienceItem,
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

export function formatDisplayUrl(rawUrl: string): string {
  return rawUrl.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

export function generatePlainTextCv(
  profile: PortfolioProfile,
  skills: SkillItem[],
  experienceList: ExperienceItem[] = [],
  projectList: ProjectCaseStudy[] = [],
  resolvedPortfolioUrl?: string | null
): string {
  const portfolioHref = resolvedPortfolioUrl ?? profile.portfolioUrl ?? null;
  const contactParts = [
    profile.location,
    profile.phone,
    profile.email,
  ].filter((part): part is string => Boolean(part && part.trim()));

  const linkParts = [
    portfolioHref ? `Portfolio: ${portfolioHref}` : null,
    profile.linkedinUrl ? `LinkedIn: ${profile.linkedinUrl}` : null,
    profile.githubUrl ? `GitHub: ${profile.githubUrl}` : null,
  ].filter((part): part is string => Boolean(part));

  const skillsByDomain = (domain: SkillDomainId): string =>
    skills
      .filter((s) => s.domain === domain)
      .map((s) => s.name)
      .join(', ');

  // ATS standard: reverse-chronological order (most recent role first)
  const orderedExperiences = [...experienceList].reverse();
  const experienceLines: string[] = [];
  for (const exp of orderedExperiences) {
    experienceLines.push(`${exp.role} | ${exp.organization}`);
    experienceLines.push(`${exp.period} | ${exp.locationOrScope}`);
    for (const bullet of exp.individualContributions) {
      experienceLines.push(`- ${bullet}`);
    }
    experienceLines.push(`Technologies: ${exp.technologies.join(', ')}`);
    experienceLines.push('');
  }

  const implementedProjects = projectList.filter(
    (p) => p.status === 'implemented'
  );
  const projectLines: string[] = [];
  for (const proj of implementedProjects) {
    projectLines.push(`${proj.title} (${proj.timeframe})`);
    projectLines.push(`- ${proj.summary}`);
    projectLines.push(`- Architecture: ${proj.architecture.overview}`);
    projectLines.push(`Technologies: ${proj.technologies.join(', ')}`);
    projectLines.push('');
  }

  const lines: string[] = [
    profile.name.toUpperCase(),
    'Software Engineer | Data Engineering & Cloud Infrastructure',
    contactParts.join(' | '),
    ...linkParts,
    '',
    'PROFESSIONAL SUMMARY',
    `${profile.centralStatement} ${profile.heroSummary} ${profile.aboutNarrative[1] ?? ''}`.trim(),
    '',
    'TECHNICAL SKILLS',
    `Software Engineering: ${skillsByDomain('software')}`,
    `Databases & Storage: ${skillsByDomain('databases')}`,
    `Data Engineering & Analytics: ${skillsByDomain('data-engineering')}`,
    `Machine Learning & Data Science: ${skillsByDomain('ml-science')}`,
    `Cloud, Infrastructure & DevOps: AWS, Terraform, ${skillsByDomain('cloud-devops')}, Git, Linux`,
    '',
  ];

  if (experienceLines.length > 0) {
    lines.push('PROFESSIONAL EXPERIENCE', ...experienceLines);
  }

  if (projectLines.length > 0) {
    lines.push('SELECTED PROJECTS', ...projectLines);
  }

  lines.push(
    'EDUCATION',
    `${profile.education.degree} (${profile.education.status})`,
    `${profile.education.institution} (${profile.education.shortName})`,
    `Relevant Coursework: ${profile.education.coursework.join(', ')}`,
    '',
    'FOCUS AREAS',
    profile.focusAreas.join(', ')
  );

  return lines.join('\n').trim();
}
