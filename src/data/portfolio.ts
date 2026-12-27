/**
 * Centralized Portfolio Content Configuration — Mohammed Afhaan
 * ---------------------------------------------------------------------------
 * All facts below are grounded strictly in user-provided details and verified
 * source documents (résumé copy served at /resume.pdf).
 *
 * To add projects later: push entries into `PROJECTS`. Once non-empty, the
 * Home page blueprint preview, Work page category filters, project grid, and
 * individual `/projects/:slug` case-study pages activate automatically.
 */

export interface SocialLink {
  id: 'github' | 'linkedin' | 'ieee' | 'email';
  label: string;
  handle: string;
  url: string | null;
}

export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  availabilityNote: string | null;
  resumeUrl: string | null;
  heroHeadline: {
    lead: string;
    emphasis: string;
    tail: string;
  };
  heroIntro: string;
  aboutIntro: string;
  aboutSecondary: string;
  approachSummary: string;
  engineeringPrinciples: {
    index: string;
    title: string;
    description: string;
  }[];
  socials: SocialLink[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export type ToolIconId =
  | 'pandas'
  | 'numpy'
  | 'scikit-learn'
  | 'python'
  | 'java'
  | 'javascript'
  | 'fastapi'
  | 'flask'
  | 'django'
  | 'react'
  | 'vite'
  | 'tailwindcss'
  | 'rest-apis'
  | 'jwt'
  | 'websockets'
  | 'sqlalchemy'
  | 'html5'
  | 'css3'
  | 'ui-ux'
  | 'responsive-ui'
  | 'postgresql'
  | 'mysql'
  | 'git'
  | 'github'
  | 'postman'
  | 'vscode';

export interface ToolItem {
  name: string;
  icon: ToolIconId;
}

export interface ToolGroup {
  number: string;
  id: string;
  category: string;
  items: ToolItem[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  focus?: string;
  organization: string;
  location: string;
  summary: string;
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  details: string;
}

export interface PublicationItem {
  year: string;
  venueShort: string;
  venueFull: string;
  type: string;
  title: string;
  summary: string;
  profileUrl: string;
  profileLabel: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  role?: string;
  tools?: string[];
  outcome?: string;
  links?: {
    repo?: string | null;
    demo?: string | null;
    writeup?: string | null;
  };
}

/**
 * Media item for the antique interactive folio book in the Home hero.
 * Drop images or PDFs into `public/book/` (or `public/`) and reference them
 * with a root-relative path such as `/resume.pdf` or `/book/project.png`.
 * Never put local computer file paths here.
 */
export interface BookMediaPage {
  id: string;
  kind: 'image' | 'pdf';
  title: string;
  year?: string;
  category?: string;
  /** Project motivation — leave empty string to show the editable slot. */
  whyDeveloped?: string;
  /** Verified takeaways / learning — leave empty string to show the editable slot. */
  whatIGained?: string;
  /** Short note for certificate/document pages — leave empty string until supplied. */
  note?: string;
  /** Short verified caption only (optional). */
  caption?: string;
  /** Image URL path (rendered in original colors, unmodified). */
  src?: string;
  alt?: string;
  /** Optional rendered preview image for a PDF page (original colors). */
  previewSrc?: string;
  /** Root-relative PDF URL for open/download actions. */
  pdfUrl?: string;
  /** Optional GitHub repository URL for project items. */
  repoUrl?: string;
}

/** Unified entry shape consumed by the interactive PortfolioBook on /projects. */
export interface PortfolioBookEntry {
  id: string;
  kind: 'project' | 'achievement';
  title: string;
  year: string;
  category: string;
  summary: string;
  role?: string;
  tools?: string[];
  outcome?: string;
  links?: {
    repo?: string | null;
    demo?: string | null;
    writeup?: string | null;
    caseStudy?: string | null;
  };
  linkLabel?: string;
}

export type ProjectCategory =
  | 'LLM Systems'
  | 'Machine Learning'
  | 'Computer Vision'
  | 'Full-Stack'
  | 'MLOps & Data';

export type DiagramVariant = 'rag' | 'tabular' | 'vision' | 'pipeline';

export interface ProjectCaseStudy {
  slug: string;
  number: string;
  title: string;
  category: ProjectCategory;
  status: string;
  year: string;
  isPlaceholder?: boolean;
  diagramVariant: DiagramVariant;
  summary: string;
  plainLanguageBrief: string;
  role: string;
  tools: string[];
  links: {
    repo: string | null;
    demo: string | null;
    writeup: string | null;
  };
  problem: {
    heading: string;
    body: string;
    constraints: string[];
  };
  approach: {
    heading: string;
    body: string;
    steps: {
      stage: string;
      detail: string;
    }[];
  };
  implementation: {
    heading: string;
    body: string;
    highlights: {
      component: string;
      description: string;
    }[];
  };
  outcome: {
    heading: string;
    body: string;
    metrics: {
      label: string;
      value: string;
    }[];
    lessonsToDocument: string[];
  };
}

/** Optional extra sections — remain hidden while empty. */
export interface WritingItem {
  title: string;
  date: string;
  venue: string;
  summary: string;
  url: string;
}

export interface TalkItem {
  title: string;
  event: string;
  date: string;
  summary: string;
  url?: string;
}

export interface MilestoneItem {
  date: string;
  title: string;
  detail: string;
}

export const PROFILE: Profile = {
  name: 'Mohammed Afhaan',
  role: 'AI/ML Engineer',
  location: 'Vellore, Tamil Nadu, India',
  email: 'mohammedafhaann@gmail.com',
  availabilityNote:
    'Open to full-time AI/ML roles and full-time Full-Stack Developer roles',
  resumeUrl: '/resume.pdf',
  heroHeadline: {
    lead: 'Building',
    emphasis: 'intelligent systems',
    tail: '& full-stack products.',
  },
  heroIntro:
    'I’m Mohammed Afhaan, a developer turning bold ideas into intelligent, beautifully crafted digital experiences. I shape complex challenges into clear solutions, blending creative thinking, thoughtful design, and purposeful engineering to make technology feel intuitive, effortless, and unmistakably human.',
  aboutIntro:
    'I’m Mohammed Afhaan, an aspiring software and AI/ML engineer based in Vellore, Tamil Nadu, India. I enjoy connecting backend architecture, relational databases, responsive interfaces, and machine learning integration into dependable web applications.',
  aboutSecondary:
    'Across coursework, an industry internship in Full Stack Python Development, and conference research presented at IEEE ICCMC 2026, my work centers on clear API design, secure authentication, data handling, and real-time systems.',
  approachSummary:
    'Practical intelligent software relies on sound fundamentals across every layer — clean data handling, reliable backend APIs, thoughtful interfaces, and clear security boundaries.',
  engineeringPrinciples: [
    {
      index: '01',
      title: 'Connect AI to working software',
      description:
        'Machine learning delivers value when integrated cleanly with APIs, structured databases, and interfaces people can rely on day to day.',
    },
    {
      index: '02',
      title: 'Prioritize clarity and security',
      description:
        'From JWT-based authentication to REST and WebSocket contracts, design systems that are straightforward to inspect, test, and maintain.',
    },
    {
      index: '03',
      title: 'Learn through shipping and review',
      description:
        'Improve steadily through hands-on debugging, testing, code reviews, and agile collaboration across frontend and backend work.',
    },
  ],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/afhaan247',
      url: 'https://github.com/afhaan247',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'linkedin.com/in/mohammed-afhaan-92bb3143a',
      url: 'https://www.linkedin.com/in/mohammed-afhaan-92bb3143a/',
    },
    {
      id: 'ieee',
      label: 'IEEE Author Profile',
      handle: 'authorprofile.ieee.org',
      url: 'https://authorprofile.ieee.org/author/786136709075604/',
    },
  ],
};

/**
 * Skills and tools taken directly from Mohammed Afhaan's résumé.
 * Easy to add/remove items without implying undocumented proficiency levels.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'AI & Data',
    items: ['Pandas', 'NumPy', 'Scikit-learn', 'Machine Learning Integration'],
  },
  {
    category: 'Programming',
    items: ['Python', 'Java', 'JavaScript', 'HTML5', 'CSS3'],
  },
  {
    category: 'Frameworks',
    items: [
      'FastAPI',
      'Flask',
      'Django',
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Modular CSS',
    ],
  },
  {
    category: 'Backend',
    items: [
      'REST APIs',
      'JWT Authentication',
      'WebSockets',
      'SQLAlchemy',
      'API Development',
    ],
  },
  {
    category: 'Frontend',
    items: [
      'Responsive UI Design',
      'Component-Based Development',
      'UI/UX',
    ],
  },
  {
    category: 'Databases',
    items: ['PostgreSQL', 'MySQL'],
  },
  {
    category: 'Tools',
    items: ['Git', 'GitHub', 'Postman', 'VS Code'],
  },
  {
    category: 'Languages',
    items: ['English', 'Tamil', 'Hindi', 'Urdu'],
  },
];

/**
 * Dedicated Tools page groups — strictly derived from Mohammed Afhaan's résumé.
 * Zero invented skills or proficiency levels.
 */
export const TOOL_GROUPS: ToolGroup[] = [
  {
    number: '01',
    id: 'ai-data',
    category: 'AI & Data',
    items: [
      { name: 'Pandas', icon: 'pandas' },
      { name: 'NumPy', icon: 'numpy' },
      { name: 'scikit-learn', icon: 'scikit-learn' },
    ],
  },
  {
    number: '02',
    id: 'programming',
    category: 'Programming',
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'Java', icon: 'java' },
      { name: 'JavaScript', icon: 'javascript' },
    ],
  },
  {
    number: '03',
    id: 'frameworks',
    category: 'Frameworks',
    items: [
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Flask', icon: 'flask' },
      { name: 'Django', icon: 'django' },
      { name: 'React.js', icon: 'react' },
      { name: 'Vite', icon: 'vite' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
    ],
  },
  {
    number: '04',
    id: 'backend',
    category: 'Backend',
    items: [
      { name: 'REST APIs', icon: 'rest-apis' },
      { name: 'JWT Authentication', icon: 'jwt' },
      { name: 'WebSockets', icon: 'websockets' },
      { name: 'SQLAlchemy', icon: 'sqlalchemy' },
    ],
  },
  {
    number: '05',
    id: 'frontend',
    category: 'Frontend',
    items: [
      { name: 'HTML5', icon: 'html5' },
      { name: 'CSS3', icon: 'css3' },
      { name: 'UI/UX', icon: 'ui-ux' },
      { name: 'responsive UI', icon: 'responsive-ui' },
    ],
  },
  {
    number: '06',
    id: 'databases',
    category: 'Databases',
    items: [
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MySQL', icon: 'mysql' },
    ],
  },
  {
    number: '07',
    id: 'tools',
    category: 'Tools',
    items: [
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'Postman', icon: 'postman' },
      { name: 'VS Code', icon: 'vscode' },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: '15 Jun 2026 – 15 Jul 2026',
    role: 'Intern — Software Engineer',
    focus: 'Full Stack Python Development',
    organization: 'Opti Supply AI Pvt Ltd',
    location: 'Melvisharam, Vellore District, Tamil Nadu, India',
    summary:
      'Completed hands-on training in Full Stack Python Development and supported enterprise web application development by implementing frontend components, building backend APIs, managing databases, and participating in testing, debugging, code reviews, and agile development practices.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: '2024 – 2028',
    degree: 'B.Tech in Information Technology',
    institution:
      'C. Abdul Hakeem College of Engineering and Technology (Anna University)',
    details:
      'Coursework and study areas include software engineering, application development, database systems, computer networks, and modern computing technologies.',
  },
];

/**
 * Verified research publication documented on the résumé.
 */
export const PUBLICATIONS: PublicationItem[] = [
  {
    year: '2026',
    venueShort: 'IEEE ICCMC 2026',
    venueFull:
      'IEEE International Conference on Computing, Communication and Machine Intelligence (ICCMC 2026)',
    type: 'Conference Research Paper',
    title:
      'Secure Industrial Emission Monitoring Using IoT and JWT-Based Authentication',
    summary:
      'Authored and presented a research paper proposing an intelligent monitoring framework that integrates IoT, JWT-based secure authentication, and AI-driven analytics to enable real-time industrial emission monitoring and regulatory compliance.',
    profileUrl: 'https://authorprofile.ieee.org/author/786136709075604/',
    profileLabel: 'View IEEE Author Profile',
  },
];

export const PROJECT_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'LLM Systems',
  'Machine Learning',
  'Computer Vision',
  'Full-Stack',
  'MLOps & Data',
];

/**
 * Selected Projects & Case Studies
 * ---------------------------------------------------------------------------
 * Intentionally empty until verified project details are provided.
 * Add real `ProjectCaseStudy` objects here to activate the grid, category
 * filters, hero blueprint switcher, and `/projects/:slug` pages automatically.
 */
export const PROJECTS: ProjectCaseStudy[] = [];

/**
 * Additional verified achievements (hackathons, awards, certifications, etc.).
 * Leave empty until real, verified details are ready to publish.
 */
export const ACHIEVEMENTS: AchievementItem[] = [];

/**
 * Verified media plates displayed inside the Home hero antique portfolio book.
 * Supplied screenshots and certificate previews render in their original colors.
 * PDFs link directly to the unchanged public copy for open & download actions.
 */
export const HERO_BOOK_MEDIA: BookMediaPage[] = [
  {
    id: 'airnexus',
    kind: 'image',
    title: 'AirNexus',
    src: '/book/airnexus.png',
    alt: 'AirNexus project screenshot',
    repoUrl: 'https://github.com/afhaan247/AIRNEXUS',
    whyDeveloped:
      'Developed for SIH ’26 to make pollution easier to understand through location-based visualizations. The goal was to show how pollution levels affect specific areas instead of presenting only numerical readings.',
    whatIGained:
      'Built hands-on experience developing machine-learning workflows for live pollution data, including satellite-informed inputs and real-time visualization.',
  },
  {
    id: 'industrial-emission-monitoring',
    kind: 'image',
    title: 'Industrial Intelligent Emission Monitoring',
    src: '/book/industrial-emission-monitoring.png',
    alt: 'Industrial Intelligent Emission Monitoring project screenshot',
    repoUrl: 'https://github.com/afhaan247/ecostream-dashboard',
    whyDeveloped:
      'Developed alongside my IEEE research to predict industrial emissions during live monitoring and trigger dynamic alerts when readings cross critical levels.',
    whatIGained:
      'Strengthened my Python backend skills, developed separate machine-learning components for emission prediction and alerting, and gained practical UI/UX design experience.',
  },
  {
    id: 'smart-resume-analyzer',
    kind: 'image',
    title: 'Smart Resume Analyzer',
    src: '/book/smart-resume-analyzer.jpg',
    alt: 'Smart Resume Analyzer project screenshot',
    repoUrl: 'https://github.com/afhaan247/Smart-Resume-Analyzer',
    whyDeveloped:
      'My first college project, built for a semester mini-project competition. It was my introduction to turning an idea into a working web application.',
    whatIGained:
      'Learned the fundamentals of web design and gained my first experience building a complete project.',
  },
  {
    id: 'technova-finalist',
    kind: 'pdf',
    title: 'TechNova Finalist',
    previewSrc: '/book/technova-finalist-preview.jpg',
    alt: 'TechNova Finalist certificate preview',
    pdfUrl: '/book/technova-finalist-certificate.pdf',
    note: 'Finalist — TSM-Technova 2026 National AI Innovation Challenge',
  },
];

/**
 * Builds the ordered entries for the interactive Work Portfolio Book strictly
 * from real verified data (PROJECTS, ACHIEVEMENTS, and documented PUBLICATIONS).
 */
export function getPortfolioBookEntries(): PortfolioBookEntry[] {
  const projectEntries: PortfolioBookEntry[] = PROJECTS.map((project) => ({
    id: `project-${project.slug}`,
    kind: 'project',
    title: project.title,
    year: project.year,
    category: project.category,
    summary: project.summary,
    role: project.role,
    tools: project.tools,
    outcome: project.outcome.body,
    links: {
      repo: project.links.repo,
      demo: project.links.demo,
      writeup: project.links.writeup,
      caseStudy: `/projects/${project.slug}`,
    },
  }));

  const achievementEntries: PortfolioBookEntry[] = ACHIEVEMENTS.map((item) => ({
    id: `achievement-${item.id}`,
    kind: 'achievement',
    title: item.title,
    year: item.year,
    category: item.category,
    summary: item.summary,
    role: item.role,
    tools: item.tools,
    outcome: item.outcome,
    links: item.links,
  }));

  // Real research achievement documented under ACHIEVEMENT on Mohammed Afhaan's résumé
  const publicationEntries: PortfolioBookEntry[] = PUBLICATIONS.map((pub) => ({
    id: `pub-${pub.venueShort.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    kind: 'achievement',
    title: pub.title,
    year: pub.year,
    category: pub.venueShort,
    summary: pub.summary,
    role: 'Author & Presenter',
    outcome: `Published & presented at ${pub.venueFull}.`,
    links: {
      writeup: pub.profileUrl,
    },
    linkLabel: pub.profileLabel,
  }));

  return [...projectEntries, ...achievementEntries, ...publicationEntries];
}

/** Optional sections — remain hidden while empty. */
export const WRITING: WritingItem[] = [];
export const TALKS_AND_EVENTS: TalkItem[] = [];
export const MILESTONES: MilestoneItem[] = [];
