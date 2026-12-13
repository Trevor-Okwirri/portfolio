import {
  ExperienceItem,
  PipelineStage,
  PortfolioProfile,
  ProjectCaseStudy,
  ResearchTopic,
  SkillDomainMeta,
  SkillItem,
} from '../types/portfolio';

export const portfolioProfile: PortfolioProfile = {
  name: 'Trevor Okwirri',
  location: 'Nairobi, Kenya',
  headline: 'Software Engineering Foundation. Data-Driven Future.',
  centralStatement:
    'I build software, work with data and engineer systems that turn information into useful outcomes.',
  heroSummary:
    'Kenyan software engineer scaling production backends into data pipelines, analytics, and ML.',
  portrait: {
    src: '/assets/aistudio/image_e3c45dcc.jpeg',
    alt: 'Portrait of Trevor Okwirri, Kenyan Software Engineer and Data Systems Architect',
    focalPoint: '50% 18%',
    caption: 'Trevor Okwirri · Nairobi, Kenya',
    placeholderInstruction:
      'Editorial portrait active.',
  },
  focusAreas: [
    'Data Engineering',
    'Machine Learning Engineering',
    'Data Science',
    'Data Analytics & BI',
    'Cloud Infrastructure',
  ],
  email: 'trevorokwirri@gmail.com',
  phone: null,
  portfolioUrl: null,
  linkedinUrl: 'https://www.linkedin.com/in/trevor-okwirri-15b692274',
  githubUrl: 'https://github.com/Trevor-Okwirri',
  availabilityConfigured: false,
  availabilityNote:
    'Open to internships, graduate roles, and software or data engineering opportunities.',
  aboutNarrative: [
    'My engineering career began in production software: designing Laravel and Node.js APIs, implementing auth and payment workflows, shipping cross-platform interfaces, and managing relational databases.',
    'Paired with BSc training in Data Science and Analytics at JKUAT, I bring that same systems discipline to analytical data modelling, resilient pipelines, cloud infrastructure, and deployable machine learning.',
  ],
  education: {
    institution: 'Jomo Kenyatta University of Agriculture and Technology',
    shortName: 'JKUAT',
    degree: 'BSc in Data Science and Analytics',
    status: 'Ongoing Undergraduate Programme',
    focusStatement:
      'Formal grounding in statistical inference, mathematical modelling, database theory, and computational analysis.',
    coursework: [
      'Statistics & Probability',
      'Statistical Inference',
      'Regression Modelling',
      'Mathematics for Data Science',
      'Database Systems',
      'Data Analysis',
    ],
  },
  // Verified certifications can be added to this array as they are earned.
  certifications: [],
};

export const pipelineStages: PipelineStage[] = [
  {
    id: 'sources',
    index: '01',
    title: 'Application Systems',
    shortLabel: 'App Sources',
    layer: 'Established Foundation',
    summary:
      'Operational web and mobile applications generating structured transactional, user, and commerce events.',
    bridgeNote:
      'Understanding how Laravel APIs, Flutter clients, and auth/payment flows emit events eliminates blind spots downstream.',
    technologies: ['Laravel', 'Node.js', 'Flutter', 'Vue.js / Nuxt', 'REST APIs'],
    outputs: ['Order & payment events', 'Merchant onboarding state', 'Normalized operational entities'],
  },
  {
    id: 'ingestion',
    index: '02',
    title: 'Storage & Ingestion',
    shortLabel: 'Ingestion',
    layer: 'Database & Integration Bridge',
    summary:
      'Relational persistence, spatial indexing, search synchronization, and scheduled extraction into analytical staging.',
    bridgeNote:
      'Production work with PostgreSQL, PostGIS, Redis, Typesense, and MinIO translates directly into batch and event ingestion patterns.',
    technologies: ['PostgreSQL', 'PostGIS', 'Redis', 'MinIO', 'SQL', 'ETL / ELT'],
    outputs: ['Partitioned raw extracts', 'Idempotent staging tables', 'Clean entity keys'],
  },
  {
    id: 'modelling',
    index: '03',
    title: 'Validation & Modelling',
    shortLabel: 'Modelling',
    layer: 'Emerging Data Engineering Focus',
    summary:
      'Schema enforcement, statistical sanity checks, and dimensional transformation from raw records into analysis-ready tables.',
    bridgeNote:
      'Combining software testing habits with JKUAT statistical training to catch null drift, schema breaks, and metric discrepancies early.',
    technologies: ['Python', 'Pandas', 'NumPy', 'dbt', 'Apache Airflow', 'Data Quality'],
    outputs: ['Validated dimensional marts', 'Reproducible feature sets', 'Automated schema checks'],
  },
  {
    id: 'decisions',
    index: '04',
    title: 'Analytics & ML Systems',
    shortLabel: 'Analytics & ML',
    layer: 'Target Systems Architecture',
    summary:
      'Decision-support dashboards, predictive models, and containerized cloud deployments that close the loop back to users.',
    bridgeNote:
      'Long-term goal: design, engineer, and deploy complete data-driven systems rather than isolated notebooks.',
    technologies: ['Scikit-learn', 'Power BI', 'Docker', 'AWS / Azure', 'CI/CD'],
    outputs: ['Executive KPI layers', 'Evaluated prediction APIs', 'Observable cloud workloads'],
  },
];

export const experiences: ExperienceItem[] = [
  {
    id: 'wipeduck',
    organization: 'Wipeduck (Som Sambhav Limited)',
    categoryLabel: 'Internship · Mobile Application Engineering',
    role: 'Mobile Application Developer',
    period: 'Mar 2024 – Jul 2024 · 5 mos',
    periodVerified: true,
    locationOrScope: 'Lucknow, Uttar Pradesh, India · Remote',
    summary:
      'Developed e-commerce and payment features for Sambhav, a dynamic Flutter mobile application, collaborating closely with designers and backend engineers to enhance user experience.',
    individualContributions: [
      'Developed e-commerce catalog and payment features for Sambhav, a dynamic cross-platform Flutter application.',
      'Collaborated closely with designers and backend engineers to enhance mobile user experience and reliable transaction flows.',
    ],
    technologies: [
      'Flutter',
      'Firebase',
      'Mobile Application Development',
      'Payment Integrations',
      'REST APIs',
    ],
  },
  {
    id: 'upwork',
    organization: 'Upwork',
    categoryLabel: 'Freelance · Full-Stack Engineering',
    role: 'Full-Stack Software Engineer',
    period: 'Sep 2024 – Dec 2025 · 1 yr 4 mos',
    periodVerified: true,
    locationOrScope: 'Remote',
    summary:
      'Developed and launched Flutter mobile applications for iOS and Android alongside full-stack web and AWS cloud systems—focusing on authentication, product catalogs, and payment integrations.',
    platformContext:
      'Independent client engagements delivering cross-platform Flutter mobile apps, React.js frontends, Laravel/Node.js backends, and AWS cloud deployments.',
    individualContributions: [
      'Developed and launched Flutter mobile applications for iOS and Android covering authentication, product catalogs, and payment integrations.',
      'Built full-stack web platforms with React.js, Laravel, Node.js, and PostgreSQL backed by Amazon Web Services (AWS).',
      'Maintained containerized Docker deployments and iterative feature delivery across remote client engagements.',
    ],
    technologies: [
      'Flutter',
      'Amazon Web Services (AWS)',
      'React.js',
      'Laravel',
      'Node.js',
      'PostgreSQL',
      'Docker',
    ],
  },
  {
    id: 'camdell',
    organization: 'Camdell',
    categoryLabel: 'Project Experience · Multi-Vendor Commerce',
    role: 'Software & Application Engineering Contributor',
    period: 'Dec 2024 – Nov 2025',
    periodVerified: true,
    locationOrScope: 'Multi-Interface Commerce Ecosystem',
    summary:
      'Engineered application workflows across a multi-vendor commerce ecosystem supporting merchant, customer, administrative, and employee interfaces backed by Laravel, Vue/Nuxt, Flutter, and PostgreSQL/PostGIS.',
    platformContext:
      'Multi-vendor commerce project coordinating four separate user experiences over shared relational, geospatial, search, and object-storage infrastructure.',
    individualContributions: [
      'Built backend Laravel REST APIs, Sanctum role authentication, and Reverb real-time updates across merchant, customer, employee, and admin roles.',
      'Integrated PostgreSQL/PostGIS spatial querying with Typesense full-text search, Redis queues, and MinIO object storage.',
      'Delivered cross-platform merchant onboarding, catalog, and payment workflows containerized with Docker.',
    ],
    technologies: [
      'Laravel',
      'Vue.js',
      'Nuxt',
      'Flutter',
      'PostgreSQL',
      'PostGIS',
      'Redis',
      'Typesense',
      'MinIO',
      'Docker',
    ],
  },
  {
    id: 'zomit',
    organization: 'Zomit',
    categoryLabel: 'Professional Experience · Full-time · Present',
    role: 'Associate Web Developer',
    period: 'Jun 2026 – Present',
    periodVerified: true,
    locationOrScope: 'Remote',
    summary:
      'Developing and maintaining Laravel applications for Zomit, enhancing the end-to-end user experience for customers buying, selling, and repairing mobile phones.',
    individualContributions: [
      'Developed and maintained production Laravel applications powering customer workflows for buying, selling, and repairing mobile devices.',
      'Enhanced customer-facing web journeys and supported mobile application development integrations across active commerce operations.',
      'Collaborated remotely across product and engineering teams to improve reliability, performance, and maintainability.',
    ],
    technologies: [
      'Laravel',
      'PHP',
      'Mobile Application Development',
      'SQL',
      'JavaScript',
      'Git',
    ],
  },
  {
    id: 'gdg-jkuat',
    organization: 'GDG On Campus JKUAT',
    categoryLabel: 'Leadership · Part-time · Present',
    role: 'Cloud Lead',
    period: 'Sep 2026 – Present',
    periodVerified: true,
    locationOrScope: 'Nairobi, Nairobi County, Kenya · On-site',
    summary:
      'Leading the cloud track for GDG On Campus JKUAT (Core Team 2026/2027), focusing on cloud computing architecture, practical workshops, and infrastructure as code.',
    individualContributions: [
      'Led the cloud engineering track for GDG On Campus JKUAT, focusing on cloud computing fundamentals and Infrastructure as Code (IaC).',
      'Serving on the GDG On Campus JKUAT Core Team 2026/2027, mentoring student developers on cloud-native architecture and deployment practices.',
      'Guided hands-on technical sessions bridging backend engineering with containerized cloud services and reproducible infrastructure.',
    ],
    technologies: [
      'Cloud Computing',
      'Infrastructure as Code',
      'Terraform',
      'AWS',
      'Docker',
      'CI/CD',
    ],
  },
];

export const projects: ProjectCaseStudy[] = [
  {
    id: 'camdell-architecture',
    index: '01',
    title: 'Camdell Multi-Vendor Commerce Ecosystem',
    subtitle: 'Multi-interface commerce workflows, spatial querying, and real-time backend integrations',
    status: 'implemented',
    statusLabel: 'Implemented · Project Experience',
    category: 'Software & Data Systems Architecture',
    timeframe: 'December 2024 – November 2025',
    summary:
      'Architectural breakdown of a multi-vendor commerce project spanning merchant, customer, administrative, and employee interfaces with PostgreSQL/PostGIS, Typesense, Redis, and Laravel.',
    problem:
      'Multi-vendor commerce platforms must coordinate heterogeneous actors—merchants onboarding inventory, customers discovering nearby products, employees fulfilling workflows, and admins auditing state—without data inconsistency or search latency.',
    context:
      'Camdell operated as a multi-vendor commerce project rather than a single-storefront app. It required coordinating four separate user experiences over shared relational, geospatial, search, and object-storage infrastructure. Metrics and platform-wide outcomes belong to the project overall and are not claimed as sole individual achievements.',
    architecture: {
      overview:
        'Service-oriented modular monolith backed by Laravel, separating transactional ACID state in PostgreSQL/PostGIS from low-latency full-text discovery in Typesense, session/queue state in Redis, and media assets in MinIO.',
      layers: [
        {
          name: 'Client Interfaces',
          components: ['Vue.js & Nuxt web portals', 'Flutter iOS/Android mobile apps'],
        },
        {
          name: 'API & Real-Time Core',
          components: ['Laravel REST APIs', 'Laravel Sanctum auth', 'Laravel Reverb WebSockets'],
        },
        {
          name: 'Data & Storage Tier',
          components: ['PostgreSQL + PostGIS', 'Redis cache/queues', 'Typesense search', 'MinIO objects'],
        },
        {
          name: 'Runtime & Tooling',
          components: ['Docker containers', 'Modern JS build tooling', 'Git workflows'],
        },
      ],
    },
    approach: [
      'Distinguish transactional sources of truth (PostgreSQL) from derived read indexes (Typesense, Redis) to keep checkout and onboarding reliable.',
      'Structure authentication boundaries cleanly across merchant, customer, employee, and admin roles via Sanctum.',
      'Containerize supporting services with Docker so local development matched multi-service production behavior.',
    ],
    technologies: [
      'Laravel',
      'Vue.js',
      'Nuxt',
      'Flutter',
      'PostgreSQL',
      'PostGIS',
      'Redis',
      'Typesense',
      'MinIO',
      'Sanctum',
      'Reverb',
      'Docker',
    ],
    implementation:
      'Built and integrated application workflows spanning backend Laravel services, merchant onboarding steps, payment integrations, and frontend/mobile interfaces across the December 2024 – November 2025 engagement.',
    resultsOrMilestones: [
      'Delivered functional multi-interface commerce workflows connecting merchant onboarding, payments, and customer discovery.',
      'Gained practical exposure to synchronizing relational PostgreSQL/PostGIS schemas with Typesense search and Redis queues.',
      'Platform-level business metrics are intentionally omitted to keep attribution accurate.',
    ],
    lessonsLearned: [
      'Operational schemas optimized for transactional writes quickly reveal analytical bottlenecks when reporting across vendors and time windows.',
      'Search synchronization and multi-role state transitions demand explicit data contracts and idempotent background jobs—principles directly transferable to data engineering pipelines.',
    ],
    futureImprovements: [
      'Adding a dedicated CDC or analytical ETL layer to feed merchant cohort analytics without querying the OLTP PostgreSQL primary.',
      'Formalizing automated data quality assertions on product catalog ingestion.',
    ],
    repositoryStatus: 'Private project codebase — repository links not publicly hosted',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'from-application-events-to-analytical-data',
      'lessons-building-multi-vendor-commerce-systems',
    ],
  },
  {
    id: 'zomit-platform',
    index: '02',
    title: 'Zomit Multi-City Mobile Commerce & Repair Web System',
    subtitle: 'Maintaining and extending customer-facing Laravel workflows across regional operations',
    status: 'implemented',
    statusLabel: 'Implemented · Professional Experience',
    category: 'Backend & Web Application Engineering',
    timeframe: 'Jun 2026 – Present',
    summary:
      'Engineering contributions to Laravel web applications enabling customers across multiple Indian cities to buy, sell, and repair mobile devices.',
    problem:
      'Device buyback, resale, and repair workflows require consistent pricing, condition tracking, and reliable customer-facing web flows across geographically distributed city operations.',
    context:
      'Worked as part of cross-functional teams maintaining and evolving live Laravel applications serving customers across multiple Indian cities.',
    architecture: {
      overview:
        'Server-rendered and API-backed Laravel web architecture backed by relational SQL persistence and cross-functional deployment workflows.',
      layers: [
        {
          name: 'Customer Web Layer',
          components: ['Customer-facing Blade/JS flows', 'Device quote & repair journeys'],
        },
        {
          name: 'Application Backend',
          components: ['PHP / Laravel controllers & services', 'Validation & business rules'],
        },
        {
          name: 'Persistence & Collaboration',
          components: ['Relational SQL database', 'Git version control', 'Cross-functional QA'],
        },
      ],
    },
    approach: [
      'Diagnose and resolve bottlenecks in existing Laravel customer flows carefully without disrupting active multi-city operations.',
      'Collaborate closely with cross-functional stakeholders to translate operational requirements into maintainable application changes.',
    ],
    technologies: ['PHP', 'Laravel', 'SQL', 'JavaScript', 'Git'],
    implementation:
      'Contributed ongoing Laravel feature development, customer-facing web enhancements, and code quality/performance improvements across active production modules.',
    resultsOrMilestones: [
      'Supported live customer journeys for buying, selling, and repairing mobile phones across multiple cities.',
      'Strengthened habits around legacy codebase navigation, incremental refactoring, and cross-team communication.',
    ],
    lessonsLearned: [
      'Improving existing production software requires disciplined debugging, clear schema comprehension, and respect for operational edge cases.',
      'Multi-city operational data naturally inspires questions around regional conversion funnels and repair turnaround analytics.',
    ],
    futureImprovements: [
      'Structured analytical event logging on device valuation and repair stages to support operational BI dashboards.',
    ],
    repositoryStatus: 'Commercial codebase — proprietary repository',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'why-backend-engineering-makes-better-data-engineers',
    ],
  },
  {
    id: 'blueprint-data-pipeline',
    index: '03',
    title: 'End-to-End Data Engineering Pipeline',
    subtitle: 'Planned architecture for automated ingestion, dbt modelling, quality gates, and warehouse loading',
    status: 'blueprint',
    statusLabel: 'Planned Blueprint · Roadmap',
    category: 'Data Engineering',
    timeframe: 'Target Build · Roadmap Priority 01',
    summary:
      'A production-inspired ELT pipeline blueprint demonstrating containerized ingestion, Airflow orchestration, dbt transformations, and automated data quality checks.',
    problem:
      'Raw application databases and third-party API exports are rarely structured for reliable analytics; manual CSV exports break silently when upstream schemas shift.',
    context:
      'Designed as Trevor’s flagship Data Engineering portfolio implementation—bridging existing PostgreSQL, Docker, and API engineering fluency with modern orchestration and transformation tooling.',
    architecture: {
      overview:
        'Containerized ELT architecture separating raw immutable landing storage from SQL-tested staging and dimensional marts in PostgreSQL/cloud warehousing.',
      layers: [
        {
          name: 'Source & Ingestion',
          components: ['Python extraction workers', 'Idempotent API/DB snapshots', 'Raw object landing'],
        },
        {
          name: 'Orchestration',
          components: ['Apache Airflow DAGs', 'Retry policies & backfill parameters'],
        },
        {
          name: 'Transformation & Quality',
          components: ['dbt staging & star-schema models', 'Not-null, unique & referential tests'],
        },
        {
          name: 'Serving & Runtime',
          components: ['PostgreSQL analytical warehouse', 'Docker Compose / AWS deployment'],
        },
      ],
    },
    approach: [
      'Design every ingestion task to be idempotent so failed runs can be replayed safely without duplicate rows.',
      'Treat SQL transformations like software: version-controlled dbt models with automated schema and freshness assertions.',
    ],
    technologies: ['Python', 'PostgreSQL', 'Apache Airflow', 'dbt', 'Docker', 'AWS'],
    implementation:
      'Currently in architecture specification phase. Scheduled for open-source implementation with reproducible Docker setup and documented sample dataset.',
    resultsOrMilestones: [
      'Target milestone: Reproducible local and cloud-ready pipeline orchestrated via Airflow.',
      'Target milestone: Automated dbt test suite verifying row-count reconciliation and schema contracts.',
    ],
    lessonsLearned: [
      'Architectural planning underscores why separating raw landing zones from transformed analytical marts prevents cascading downstream corruption.',
    ],
    futureImprovements: [
      'Adding Great Expectations / Soda data observability alerts and incremental CDC streaming.',
    ],
    repositoryStatus: 'Planned public repository — not yet published',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'end-to-end-pipeline-python-postgres-airflow',
      'etl-vs-elt-architectural-tradeoffs',
    ],
  },
  {
    id: 'blueprint-analytics-bi',
    index: '04',
    title: 'Analytics and Business Intelligence Platform',
    subtitle: 'Planned semantic SQL layer and executive KPI dashboarding for decision support',
    status: 'blueprint',
    statusLabel: 'Planned Blueprint · Roadmap',
    category: 'Analytics & Business Intelligence',
    timeframe: 'Target Build · Roadmap Priority 02',
    summary:
      'A realistic analytical system transforming normalized transactional records into cohort retention, margin, and operational trend dashboards.',
    problem:
      'Decision-makers often receive conflicting spreadsheet numbers because business metrics (active merchants, retention, fulfillment SLA) are calculated inconsistently across teams.',
    context:
      'Roadmap Priority 02, directly inspired by multi-vendor commerce and multi-city operational questions encountered during software engineering work.',
    architecture: {
      overview:
        'Single source-of-truth SQL metric layer backed by PostgreSQL views/materialized tables feeding interactive Power BI or Apache Superset dashboards.',
      layers: [
        {
          name: 'Curated Warehouse',
          components: ['PostgreSQL fact & dimension tables', 'Date spine & SCD handling'],
        },
        {
          name: 'Semantic Metric Layer',
          components: ['Advanced SQL window functions', 'Cohort & funnel materialized views'],
        },
        {
          name: 'Visualization Layer',
          components: ['Power BI or Apache Superset', 'Drill-down operational views'],
        },
      ],
    },
    approach: [
      'Define explicit metric definitions in SQL first so every chart shares identical business logic.',
      'Design dashboards around concrete operational decisions rather than vanity summary tiles.',
    ],
    technologies: ['Python', 'Advanced SQL', 'PostgreSQL', 'Power BI', 'Apache Superset'],
    implementation:
      'In architectural design phase; will pair with synthetic/public commerce datasets and documented KPI definitions.',
    resultsOrMilestones: [
      'Target milestone: Documented semantic metric catalog (cohort retention, conversion, unit economics).',
      'Target milestone: Interactive BI workbook with sub-second query performance via pre-aggregated marts.',
    ],
    lessonsLearned: [
      'Clear metric governance matters as much as visual chart polish when teams make operational decisions.',
    ],
    futureImprovements: [
      'Row-level security rules per merchant/region and automated anomaly detection alerts.',
    ],
    repositoryStatus: 'Planned public repository — not yet published',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'from-sql-queries-to-analytical-data-modelling',
      'lessons-building-multi-vendor-commerce-systems',
    ],
  },
  {
    id: 'blueprint-ml-prediction',
    index: '05',
    title: 'Machine Learning Prediction System',
    subtitle: 'Planned end-to-end tabular ML workflow from EDA to containerized FastAPI inference',
    status: 'blueprint',
    statusLabel: 'Planned Blueprint · Roadmap',
    category: 'Machine Learning Engineering',
    timeframe: 'Target Build · Roadmap Priority 03',
    summary:
      'An end-to-end ML engineering blueprint covering exploratory data analysis, reproducible feature pipelines, cross-validated evaluation, and REST inference deployment.',
    problem:
      'Too many ML prototypes stall inside unversioned notebooks where preprocessing leaks test statistics and the model cannot serve live application traffic.',
    context:
      'Roadmap Priority 03, combining JKUAT statistical modelling coursework with Trevor’s API and Docker production background.',
    architecture: {
      overview:
        'Modular training pipeline using Scikit-learn ColumnTransformer pipelines serialized with strict schema validation and served via FastAPI inside Docker.',
      layers: [
        {
          name: 'Exploration & Modelling',
          components: ['Pandas & NumPy EDA', 'Baseline vs ensemble comparison', 'Stratified CV'],
        },
        {
          name: 'Feature Pipeline',
          components: ['Scikit-learn Pipeline', 'Leakage-free encoding & scaling'],
        },
        {
          name: 'Inference Service',
          components: ['FastAPI typed endpoints', 'Pydantic input validation', 'Docker container'],
        },
      ],
    },
    approach: [
      'Establish simple statistical baselines before testing gradient-boosted or ensemble models.',
      'Encapsulate all preprocessing inside serializable Scikit-learn pipelines so training and serving transformations stay identical.',
    ],
    technologies: ['Python', 'Pandas', 'Scikit-learn', 'FastAPI', 'Docker'],
    implementation:
      'Planned build integrating statistical evaluation metrics (ROC-AUC, calibration, precision-recall trade-offs) with production API testing.',
    resultsOrMilestones: [
      'Target milestone: Automated training + evaluation script logging reproducible metrics.',
      'Target milestone: Containerized FastAPI endpoint with Pydantic contract tests.',
    ],
    lessonsLearned: [
      'Software engineering discipline (unit tests, typed schemas, containerization) prevents common training-serving skew.',
    ],
    futureImprovements: [
      'Adding prediction drift logging and scheduled retraining evaluation hooks.',
    ],
    repositoryStatus: 'Planned public repository — not yet published',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'machine-learning-is-more-than-training-a-model',
    ],
  },
  {
    id: 'blueprint-cloud-platform',
    index: '06',
    title: 'Cloud-Native Data Platform',
    subtitle: 'Planned infrastructure-as-code, CI/CD, container orchestration, and observability stack',
    status: 'blueprint',
    statusLabel: 'Planned Blueprint · Roadmap',
    category: 'Cloud & Data Infrastructure',
    timeframe: 'Target Build · Roadmap Priority 04',
    summary:
      'A cloud infrastructure blueprint demonstrating Terraform provisioning, GitHub Actions CI/CD, containerized data workloads, and baseline monitoring.',
    problem:
      'Data pipelines and ML services provisioned manually through cloud consoles quickly suffer configuration drift and fragile deployments.',
    context:
      'Roadmap Priority 04, extending existing Docker and CI/CD experience into declarative cloud infrastructure for scalable data workloads.',
    architecture: {
      overview:
        'Declarative Terraform infrastructure definitions paired with GitHub Actions pipelines deploying containerized batch/API workloads onto managed cloud compute.',
      layers: [
        {
          name: 'Infrastructure as Code',
          components: ['Terraform modules', 'IAM least-privilege roles', 'Managed object/DB storage'],
        },
        {
          name: 'Compute & Orchestration',
          components: ['Docker images', 'Kubernetes manifests / managed containers'],
        },
        {
          name: 'Delivery & Observability',
          components: ['GitHub Actions CI/CD', 'Structured logs & health checks'],
        },
      ],
    },
    approach: [
      'Codify networking, storage buckets, and compute permissions cleanly in Terraform for repeatable teardown and provisioning.',
      'Automate container security/lint checks and deployment gates via GitHub Actions.',
    ],
    technologies: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'Linux'],
    implementation:
      'Planned infrastructure showcase designed to host the Data Engineering and ML Prediction blueprints.',
    resultsOrMilestones: [
      'Target milestone: Reproducible Terraform plan/apply workflow for isolated staging and dev environments.',
      'Target milestone: Automated CI/CD image build and deployment checks.',
    ],
    lessonsLearned: [
      'Treating data infrastructure as versioned code bridges the gap between software reliability and scalable analytics.',
    ],
    futureImprovements: [
      'Cost-tagging guardrails and Prometheus/Grafana workload metrics.',
    ],
    repositoryStatus: 'Planned public repository — not yet published',
    repositoryUrl: null,
    relatedJournalSlugs: [
      'etl-vs-elt-architectural-tradeoffs',
    ],
  },
];

export const skillDomains: SkillDomainMeta[] = [
  {
    id: 'software',
    label: 'Software Engineering',
    description:
      'Established commercial foundation building backend APIs, web portals, and mobile applications.',
  },
  {
    id: 'databases',
    label: 'Databases & Data Systems',
    description:
      'Relational database design, spatial extensions, caching, and full-text search synchronization.',
  },
  {
    id: 'data-engineering',
    label: 'Data Engineering & Analytics',
    description:
      'Emerging core specialization focused on batch pipelines, dimensional modelling, and BI.',
  },
  {
    id: 'ml-science',
    label: 'Machine Learning & Data Science',
    description:
      'Academic statistical foundation paired with applied predictive modelling and API deployment.',
  },
  {
    id: 'cloud-devops',
    label: 'Cloud, Infrastructure & DevOps',
    description:
      'Containerization and CI/CD experience expanding into declarative cloud data infrastructure.',
  },
];

export const skillsCatalog: SkillItem[] = [
  // Software Engineering (Shipped Production Tools)
  {
    name: 'Laravel',
    domain: 'software',
    proficiency: 'Production Proven',
    trajectoryRole: 'foundation',
    logoId: 'laravel',
    depthLevel: 5,
    depthLabel: 'Production Core · Multi-Year Delivery',
    evidence: 'Built and maintained multi-interface commerce and multi-city web applications (Camdell, Zomit).',
    bridgeNote: 'Service boundaries, validation, and Sanctum/Reverb workflows inform reliable event ingestion.',
  },
  {
    name: 'Vue.js & Nuxt',
    domain: 'software',
    proficiency: 'Production Proven',
    trajectoryRole: 'foundation',
    logoId: 'vue',
    depthLevel: 4,
    depthLabel: 'Commercial Production · Multiple Portals',
    evidence: 'Developed frontend application interfaces and SSR-ready web workflows across merchant and admin portals.',
    bridgeNote: 'Understanding how frontend state emits user actions clarifies upstream analytical events.',
  },
  {
    name: 'Flutter',
    domain: 'software',
    proficiency: 'Production Proven',
    trajectoryRole: 'foundation',
    logoId: 'flutter',
    depthLevel: 4,
    depthLabel: 'Commercial Production · Cross-Platform',
    evidence: 'Cross-platform iOS and Android client development supporting mobile commerce workflows.',
    bridgeNote: 'Mobile client constraints guide lean API and event telemetry schemas.',
  },
  {
    name: 'Node.js',
    domain: 'software',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'nodejs',
    depthLevel: 4,
    depthLabel: 'Commercial Applied · Backend APIs',
    evidence: 'Designed and implemented backend REST services, auth flows, and asynchronous webhooks.',
    bridgeNote: 'Pagination, retries, and webhook handling translate directly into data extraction services.',
  },
  {
    name: 'React & Next.js',
    domain: 'software',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'react',
    depthLevel: 4,
    depthLabel: 'Commercial Applied · UI Architecture',
    evidence: 'Built component-driven web interfaces and interactive analytical portals.',
    bridgeNote: 'Powers internal data interfaces and interactive analytical dashboards.',
  },

  // Databases & Storage Systems (Shipped Production Tools)
  {
    name: 'PostgreSQL',
    domain: 'databases',
    proficiency: 'Production Proven',
    trajectoryRole: 'foundation',
    logoId: 'postgres',
    depthLevel: 5,
    depthLabel: 'Production Core · Relational & Spatial',
    evidence: 'Schema design, relational modelling, and transactional persistence across multi-vendor apps.',
    bridgeNote: 'Indexing and query-plan fluency carries straight into analytical SQL and warehousing.',
  },
  {
    name: 'Redis',
    domain: 'databases',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'redis',
    depthLevel: 4,
    depthLabel: 'Commercial Applied · Cache & Queues',
    evidence: 'Application caching, session state, and background queue backing (Camdell).',
    bridgeNote: 'Queue worker and backpressure mechanics mirror scheduled task orchestration.',
  },
  {
    name: 'PostGIS',
    domain: 'databases',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'postgis',
    depthLevel: 3,
    depthLabel: 'Commercial Applied · Spatial Queries',
    evidence: 'Geospatial indexing and proximity querying within PostgreSQL commerce architecture.',
    bridgeNote: 'Spatial indexing expands directly into regional demand and delivery analytics.',
  },
  {
    name: 'Typesense & MinIO',
    domain: 'databases',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'typesense',
    depthLevel: 3,
    depthLabel: 'Commercial Applied · Search & Object Store',
    evidence: 'Full-text read-index synchronization and S3-compatible object storage integration.',
    bridgeNote: 'MinIO object storage mirrors cloud lakehouse raw landing zones.',
  },

  // Current Alignment: Data Engineering, ML & Analytics Stack
  {
    name: 'Pandas & NumPy',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Applied',
    trajectoryRole: 'alignment',
    logoId: 'pandas',
    depthLevel: 4,
    depthLabel: 'Current Stack',
    evidence: 'Vectorized transformations, data cleaning, missingness diagnostics, and cohort aggregation.',
    bridgeNote: 'Transforms raw extracts into clean, validated analytical tables and feature frames.',
  },
  {
    name: 'dbt',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'dbt',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Modular SQL staging and mart layers, lineage docs, and schema test contracts.',
    bridgeNote: 'Mirrors clean software repository separation directly inside SQL warehouse workflows.',
  },
  {
    name: 'Apache Airflow',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'airflow',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'DAG scheduling, task dependencies, idempotent backfills, and retry policies.',
    bridgeNote: 'Evolves background worker and cron reliability into observable DAG pipelines.',
  },
  {
    name: 'Apache Spark',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'spark',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Distributed partitioning, shuffle optimization, and DataFrame transformations.',
    bridgeNote: 'Scales tabular transformations beyond single-node relational limits.',
  },
  {
    name: 'Apache Kafka',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'kafka',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Event-driven streaming topics, producer-consumer ingestion patterns, and offset durability.',
    bridgeNote: 'Extends asynchronous application queue mechanics into real-time data streams.',
  },
  {
    name: 'Databricks',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'databricks',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Lakehouse medallion architecture, Delta tables, and unified Spark/ML workflows.',
    bridgeNote: 'Unifies warehouse SQL governance with distributed compute notebooks and jobs.',
  },
  {
    name: 'MLflow',
    domain: 'ml-science',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'mlflow',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Experiment parameter tracking, artifact versioning, and reproducible model registry.',
    bridgeNote: 'Brings software release versioning discipline to trained statistical and ML models.',
  },
  {
    name: 'Scikit-learn',
    domain: 'ml-science',
    proficiency: 'Data Stack — Applied',
    trajectoryRole: 'alignment',
    logoId: 'sklearn',
    depthLevel: 4,
    depthLabel: 'Current Stack',
    evidence: 'Leakage-free ColumnTransformer pipelines, cross-validation, and serialized models.',
    bridgeNote: 'Brings deterministic software contract discipline to reproducible ML pipelines.',
  },
  {
    name: 'TensorFlow',
    domain: 'ml-science',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'tensorflow',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Neural network training pipelines, Keras layers, and structured model serialization.',
    bridgeNote: 'Expands classical statistical modelling into structured deep learning workflows.',
  },
  {
    name: 'PyTorch',
    domain: 'ml-science',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'pytorch',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Dynamic tensor graphs, modular training loops, and gradient optimization workflows.',
    bridgeNote: 'Applies modular Python engineering patterns cleanly to deep learning models.',
  },
  {
    name: 'Power BI',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Pre-Production',
    trajectoryRole: 'alignment',
    logoId: 'powerbi',
    depthLevel: 3,
    depthLabel: 'Current Stack',
    evidence: 'Semantic KPI modelling and interactive executive dashboards over SQL marts.',
    bridgeNote: 'Connects curated warehouse datasets straight to clear operational decisions.',
  },
  {
    name: 'Excel',
    domain: 'data-engineering',
    proficiency: 'Data Stack — Applied',
    trajectoryRole: 'alignment',
    logoId: 'excel',
    depthLevel: 4,
    depthLabel: 'Current Stack',
    evidence: 'Pivot tables, financial & cohort reconciliations, Power Query, and rapid exploratory checks.',
    bridgeNote: 'Bridges engineering outputs directly with business analysts and stakeholder reviews.',
  },

  // Used Before (Shipped Production Tools)
  {
    name: 'Docker & CI/CD',
    domain: 'cloud-devops',
    proficiency: 'Commercial Applied',
    trajectoryRole: 'foundation',
    logoId: 'docker',
    depthLevel: 4,
    depthLabel: 'Used Before',
    evidence: 'Containerized multi-service environments (Camdell) and GitHub Actions workflows.',
    bridgeNote: 'Shared container workflows power reproducible APIs, Airflow, dbt, and ML jobs.',
  },
];

export const researchTopics: ResearchTopic[] = [
  {
    id: 'modern-data-arch',
    index: '01',
    title: 'Modern Data Architectures',
    area: 'Systems Design',
    summary:
      'Studying how operational databases (OLTP) decouple from analytical warehouses and lakehouse patterns without losing data consistency.',
    keyQuestions: [
      'When does a well-indexed PostgreSQL analytical schema suffice before introducing distributed engines?',
      'How do medallion layers (raw, staging, curated marts) mirror clean domain boundaries in software architecture?',
    ],
    connectionToEngineering:
      'Working with PostgreSQL, Redis, and Typesense in multi-vendor commerce highlighted why transactional and analytical read paths must be intentionally separated.',
  },
  {
    id: 'pipeline-orchestration',
    index: '02',
    title: 'Data Pipeline Orchestration',
    area: 'Data Engineering',
    summary:
      'Investigating DAG-based orchestration, idempotency, backfill safety, and dependency management with tools like Apache Airflow and dbt.',
    keyQuestions: [
      'How do we ensure a retried pipeline task produces identical state without duplicating financial or event rows?',
      'What makes transformation lineage legible to both engineers and analysts?',
    ],
    connectionToEngineering:
      'Queue workers and webhook retries in backend engineering share the exact same idempotency constraints as scheduled ELT pipelines.',
  },
  {
    id: 'cloud-data-platforms',
    index: '03',
    title: 'Cloud Data Platforms & IaC',
    area: 'Cloud Infrastructure',
    summary:
      'Architecting declarative cloud infrastructure with Terraform, containerized execution, and cost-aware storage/compute separation on AWS and Azure.',
    keyQuestions: [
      'How can small teams provision reproducible staging data environments using Terraform and Docker?',
      'What IAM and network boundaries protect sensitive analytical datasets by default?',
    ],
    connectionToEngineering:
      'Builds directly on Docker containerization and CI/CD workflows used in application delivery.',
  },
  {
    id: 'ml-systems',
    index: '04',
    title: 'Machine Learning Systems',
    area: 'ML Engineering',
    summary:
      'Bridging statistical model training with production API contracts, deterministic preprocessing pipelines, and post-deployment evaluation.',
    keyQuestions: [
      'How do Scikit-learn pipelines and typed API schemas prevent training-serving skew?',
      'What monitoring signals indicate feature drift before downstream business decisions degrade?',
    ],
    connectionToEngineering:
      'Combines REST API design and validation discipline with statistical modelling.',
  },
  {
    id: 'statistical-modelling',
    index: '05',
    title: 'Statistical Modelling & Inference',
    area: 'Academic Foundation · JKUAT',
    summary:
      'Deepening mathematical foundations in probability, hypothesis testing, regression diagnostics, and uncertainty quantification.',
    keyQuestions: [
      'When do interpretable regression models outperform complex black-box ensembles for business decisions?',
      'How do sampling bias and missingness invalidate seemingly strong correlations?',
    ],
    connectionToEngineering:
      'Grounds practical data tooling in rigorous reasoning so metrics and predictions stand up to scrutiny.',
  },
  {
    id: 'data-observability',
    index: '06',
    title: 'Distributed Processing & Data Observability',
    area: 'Reliability & Scale',
    summary:
      'Studying Spark execution fundamentals alongside schema contracts, freshness checks, and automated anomaly alerts across pipelines.',
    keyQuestions: [
      'How do automated data quality gates mirror unit and integration tests in CI/CD?',
      'At what data volume and transformation complexity does distributed processing justify its operational overhead?',
    ],
    connectionToEngineering:
      'Brings software quality assurance mindset into analytical pipelines.',
  },
];
