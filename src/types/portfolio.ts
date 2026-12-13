export type ProficiencyTier =
  | 'Production Proven'
  | 'Commercial Applied'
  | 'Data Stack — Applied'
  | 'Data Stack — Pre-Production';

export type ToolTrajectoryRole = 'foundation' | 'alignment';

export type ProjectStatus = 'implemented' | 'blueprint';

export type SkillDomainId =
  | 'software'
  | 'databases'
  | 'data-engineering'
  | 'ml-science'
  | 'cloud-devops';

export interface PipelineStage {
  id: string;
  index: string;
  title: string;
  shortLabel: string;
  layer: string;
  summary: string;
  bridgeNote: string;
  technologies: string[];
  outputs: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  categoryLabel: string;
  role: string;
  period: string;
  periodVerified: boolean;
  locationOrScope: string;
  summary: string;
  platformContext?: string;
  individualContributions: string[];
  technologies: string[];
  verificationNote?: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  statusLabel: string;
  category: string;
  timeframe: string;
  summary: string;
  problem: string;
  context: string;
  architecture: {
    overview: string;
    layers: { name: string; components: string[] }[];
  };
  approach: string[];
  technologies: string[];
  implementation: string;
  resultsOrMilestones: string[];
  lessonsLearned: string[];
  futureImprovements: string[];
  repositoryStatus: string;
  repositoryUrl?: string | null;
  relatedJournalSlugs?: string[];
}

export interface SkillItem {
  name: string;
  domain: SkillDomainId;
  proficiency: ProficiencyTier;
  trajectoryRole: ToolTrajectoryRole;
  logoId: string;
  depthLevel: 1 | 2 | 3 | 4 | 5;
  depthLabel: string;
  evidence: string;
  bridgeNote: string;
}

export interface SkillDomainMeta {
  id: SkillDomainId;
  label: string;
  description: string;
}

export interface ResearchTopic {
  id: string;
  index: string;
  title: string;
  area: string;
  summary: string;
  keyQuestions: string[];
  connectionToEngineering: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  dateEarned: string;
  credentialUrl?: string;
}

export interface ContactFormValues {
  name: string;
  email: string;
  organization: string;
  opportunityType:
    | 'Internship / Attachment'
    | 'Junior Data / Software Role'
    | 'Project Collaboration'
    | 'General Inquiry';
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export interface PortraitConfig {
  src: string | null;
  alt: string;
  focalPoint: string;
  caption: string;
  placeholderInstruction: string;
}

export interface PortfolioProfile {
  name: string;
  location: string;
  headline: string;
  centralStatement: string;
  heroSummary: string;
  portrait: PortraitConfig;
  focusAreas: string[];
  email: string;
  linkedinUrl: string | null;
  githubUrl: string | null;
  availabilityConfigured: boolean;
  availabilityNote: string;
  aboutNarrative: string[];
  education: {
    institution: string;
    shortName: string;
    degree: string;
    status: string;
    focusStatement: string;
    coursework: string[];
  };
  certifications: CertificationItem[];
}

export type JournalCategory =
  | 'Data Engineering'
  | 'Machine Learning'
  | 'Data Science'
  | 'Analytics'
  | 'Software Engineering'
  | 'Cloud & Infrastructure'
  | 'Engineering Perspectives';

export type JournalStatus =
  | 'Study Monograph · Working Essay'
  | 'Architectural Note · Proposed Series';

export interface JournalTocItem {
  id: string;
  level: 2 | 3;
  text: string;
}

export type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3; id: string; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'blockquote'; text: string; attribution?: string }
  | { type: 'code'; language: string; filename?: string; code: string }
  | { type: 'math'; expression: string; caption?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'diagram'; variant: string; title: string; caption: string }
  | { type: 'chart'; variant: string; title: string; caption: string }
  | { type: 'references'; items: { label: string; detail: string }[] };

export interface JournalArticle {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  category: JournalCategory;
  tags: string[];
  status: JournalStatus;
  dateLabel: string;
  readingTimeMinutes: number;
  wordCount: number;
  featured: boolean;
  coverImage: string | null;
  coverAlt: string;
  coverCaption: string;
  excerpt: string;
  relatedProjectIds: string[];
  toc: JournalTocItem[];
  blocks: MarkdownBlock[];
}
