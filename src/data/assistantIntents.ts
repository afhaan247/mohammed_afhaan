/**
 * Rule-based Portfolio Assistant Intent Matcher
 * ---------------------------------------------------------------------------
 * Strictly grounded in facts published in this portfolio (`src/data/portfolio.ts`
 * and the published Work/About/Contact pages). Zero external APIs, zero storage,
 * zero guessing or inventing unpublished details.
 */

import {
  EDUCATION,
  EXPERIENCE,
  HERO_BOOK_MEDIA,
  PROFILE,
  PUBLICATIONS,
  SKILL_GROUPS,
  TOOL_GROUPS,
} from './portfolio';

export interface AssistantLink {
  label: string;
  to: string;
  external?: boolean;
}

export interface AssistantResponse {
  text: string;
  links?: AssistantLink[];
}

export const FALLBACK_TEXT =
  'I don’t have that detail here. You can ask Mohammed through the Contact page.';

export const WELCOME_MESSAGE: AssistantResponse = {
  text: 'Hi! I’m a rule-based portfolio assistant — not Mohammed or a live chat with him. I can answer quick questions about his published projects, résumé, research, skills, education, and availability using only facts on this site.',
  links: [
    { label: 'About', to: '/about' },
    { label: 'Work', to: '/projects' },
    { label: 'Contact', to: '/contact' },
  ],
};

export const SUGGESTED_QUESTIONS: string[] = [
  'About Mohammed',
  'Projects',
  'Skills & tools',
  'Résumé & experience',
  'IEEE research',
  'TechNova award',
  'Roles & availability',
];

const githubUrl = PROFILE.socials.find((s) => s.id === 'github')?.url ?? null;
const linkedinUrl = PROFILE.socials.find((s) => s.id === 'linkedin')?.url ?? null;
const ieeeUrl = PROFILE.socials.find((s) => s.id === 'ieee')?.url ?? null;

const airnexus = HERO_BOOK_MEDIA.find((m) => m.id === 'airnexus');
const emission = HERO_BOOK_MEDIA.find((m) => m.id === 'industrial-emission-monitoring');
const resumeAnalyzer = HERO_BOOK_MEDIA.find((m) => m.id === 'smart-resume-analyzer');
const technova = HERO_BOOK_MEDIA.find((m) => m.id === 'technova-finalist');

const internship = EXPERIENCE[0];
const education = EDUCATION[0];
const paper = PUBLICATIONS[0];
const spokenLanguages =
  SKILL_GROUPS.find((g) => g.category === 'Languages')?.items ?? [];
const programmingLanguages =
  TOOL_GROUPS.find((g) => g.id === 'programming')?.items.map((i) => i.name) ?? [];

/** Lowercase, fold diacritics ("résumé" -> "resume"), and normalize spacing/punctuation. */
function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_/]+/g, ' ')
    .replace(/[^a-z0-9\s.']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAnyPhrase(text: string, phrases: string[]): boolean {
  const padded = ` ${text} `;
  return phrases.some((raw) => {
    const p = normalize(raw);
    if (!p) return false;
    return padded.includes(` ${p} `);
  });
}

function hasAnySubstring(text: string, terms: string[]): boolean {
  return terms.some((raw) => {
    const t = normalize(raw);
    return t.length > 0 && text.includes(t);
  });
}

/**
 * Explicit guards for unpublished FAQ topics across all 7 categories.
 * Every match here returns the exact FALLBACK_TEXT + Contact page link
 * without inferring anything from role, location, education, or projects.
 */
const UNKNOWN_DETAIL_GUARDS = [
  // Category 1: Quick intro & availability (unpublished specifics)
  'notice period',
  'start date',
  'earliest start',
  'when can he start',
  'when can you start',
  'join date',
  'joining date',
  'available to start',
  'availability date',
  'timezone',
  'time zone',
  'utc',
  'ist',
  'gmt',
  'what time',
  'working hours',
  'hours',
  'remote',
  'hybrid',
  'onsite',
  'on site',
  'in office',
  'in person',
  'work from home',
  'wfh',
  'work mode',
  'relocate',
  'relocation',
  'willing to move',
  'move for work',
  'preferred location',
  'preferred city',
  'preferred cities',
  'visa',
  'sponsorship',
  'sponsor',
  'work authorization',
  'work permit',
  'authorized to work',
  'citizenship',
  'citizen',
  'passport',
  'green card',

  // Category 2: Skills & experience (unpublished specifics)
  'strongest',
  'strongest skill',
  'strongest skills',
  'weakest',
  'best skill',
  'best at',
  'proficiency',
  'skill level',
  'skill levels',
  'expert',
  'expertise level',
  'beginner',
  'intermediate',
  'advanced',
  'rating',
  'rated',
  'being learned',
  'currently learning',
  'learning right now',
  'learning now',
  'wants to learn',
  'next to learn',
  'what is he learning',
  'years of experience',
  'how many years',
  'yoe',
  'total experience',
  'experience length',
  'how long has he worked',
  'seniority',
  'preferred work',
  'preferred industry',
  'preferred industries',
  'favorite industry',
  'target industry',
  'industries',
  'domain preference',
  'preferred domain',
  'role priority',
  'role priorities',
  'role preference',
  'which role',
  'prefer ai or full stack',
  'ai or full stack',

  // Category 3: Projects (unpublished specifics)
  'view first',
  'start with',
  'recommended project',
  'recommend a project',
  'best project',
  'favorite project',
  'top project',
  'most proud',
  'proudest',
  'flagship project',
  'which project first',
  'which project should i',
  'contribution',
  'contributions',
  'his part',
  'what was his part',
  'team size',
  'how many people',
  'solo or team',
  'group project',
  'teammates',
  'who else worked',
  'challenge',
  'challenges',
  'hardest part',
  'difficult',
  'difficulty',
  'difficulties',
  'obstacle',
  'obstacles',
  'problem he faced',
  'problems faced',
  'struggle',
  'struggled',
  'blocker',
  'blockers',
  'setback',
  'live demo',
  'live demos',
  'demo',
  'demos',
  'deployed link',
  'live link',
  'live site',
  'try it',
  'deployed app',
  'hosted app',

  // Category 4: Education & credibility (unpublished specifics)
  'grade',
  'grades',
  'cgpa',
  'gpa',
  'marks',
  'percentage',
  'score',
  'scores',
  'transcript',
  'transcripts',
  'current semester',
  'which semester',
  'semester',
  'current year',
  'what year is he in',
  'which year is he in',
  'testimonial',
  'testimonials',
  'reference',
  'references',
  'referee',
  'referees',
  'recommendation',
  'recommendations',
  'endorsement',
  'endorsements',
  'manager feedback',

  // Category 5: Working style & compensation (unpublished specifics)
  'working style',
  'work style',
  'communication style',
  'collaboration style',
  'how does he communicate',
  'how does he collaborate',
  'how does he work',
  'team style',
  'work ethic',
  'management style',
  'leadership',
  'leadership style',
  'leadership approach',
  'feedback style',
  'handle feedback',
  'handles feedback',
  'receiving feedback',
  'giving feedback',
  'conflict',
  'disagreement',
  'mentoring',
  'mentor',
  'salary',
  'compensation',
  'ctc',
  'pay',
  'rate',
  'hourly rate',
  'expected pay',
  'expected salary',
  'wage',
  'stipend',
  'package',
  'freelance',
  'freelancing',
  'contract',
  'contracting',
  'consulting',
  'consultant',
  'part time',
  'parttime',

  // Category 6: Contact & next steps (unpublished specifics)
  'preferred contact',
  'best way to contact',
  'best way to reach',
  'how should i contact',
  'how should i reach',
  'prefer email',
  'prefer linkedin',
  'phone',
  'phone number',
  'mobile',
  'call him',
  'whatsapp',
  'telegram',
  'discord',
  'slack',
  'response time',
  'reply time',
  'how fast',
  'how soon',
  'how quickly',
  'when will he reply',
  'when will he respond',
  'turnaround',
  'get back to me',
  'calendar',
  'calendly',
  'book a call',
  'schedule a call',
  'schedule',
  'meeting link',
  'book a meeting',
  'appointment',
  'availability slot',
  'time slot',
  'interview slot',

  // Category 7: Personal touch (unpublished specifics)
  'hobby',
  'hobbies',
  'free time',
  'spare time',
  'outside work',
  'outside coding',
  'outside tech',
  'for fun',
  'personal interest',
  'personal interests',
  'interests',
  'fun fact',
  'fun facts',
  'music',
  'movie',
  'movies',
  'gaming',
  'games',
  'sports',
  'reading',
  'books',
  'travel',
  'origin story',
  'how did he start',
  'how did he get into',
  'why did he become',
  'why software',
  'why ai',
  'why engineering',
  'why coding',
  'childhood',
  'story behind',
  'inspired him',
  'working on right now',
  'currently working on',
  'currently building',
  'building right now',
  'side project',
  'current project',
  'current projects',
  'studying right now',
  'what is he building',
  'joke',
  'jokes',
  'tell me a joke',
  'make me laugh',
  'funny',
  'coffee',
  'tea',
  'coffee or tea',
  'coffee vs tea',
  'favorite color',
  'favorite food',
  'cat or dog',
  'cats or dogs',
  'dogs',
  'cats',
  'age',
  'how old',
  'birthday',
  'born',
  'zodiac',
  'mbti',
  'personality type',
];

const FALLBACK_RESPONSE: AssistantResponse = {
  text: FALLBACK_TEXT,
  links: [{ label: 'Contact page', to: '/contact' }],
};

export function matchAssistantResponse(rawInput: string): AssistantResponse {
  const q = normalize(rawInput);

  if (!q) {
    return WELCOME_MESSAGE;
  }

  // 1. Explicitly guard questions asking for unpublished details so we never invent answers
  if (hasAnyPhrase(q, UNKNOWN_DETAIL_GUARDS)) {
    return FALLBACK_RESPONSE;
  }

  // 2. Greetings
  if (
    hasAnyPhrase(q, [
      'hi',
      'hello',
      'hey',
      'good morning',
      'good afternoon',
      'good evening',
      'help',
      'what can you do',
    ]) &&
    q.split(' ').length <= 5
  ) {
    return {
      text: 'Hello! I’m a portfolio assistant here to share published details about Mohammed Afhaan — try asking about his projects, résumé, IEEE research, TechNova award, skills, education, or availability.',
      links: [
        { label: 'Work page', to: '/projects' },
        { label: 'Contact page', to: '/contact' },
      ],
    };
  }

  const asksWhyOrLearned =
    hasAnyPhrase(q, [
      'why built',
      'why did he build',
      'why developed',
      'why did he develop',
      'why create',
      'why created',
      'why did he create',
      'why make',
      'why made',
      'purpose',
      'problem',
      'solution',
      'problem and solution',
      'learned',
      'learn',
      'lesson',
      'lessons',
      'gained',
      'gain',
      'takeaway',
      'takeaways',
      'approach',
    ]) ||
    (hasAnyPhrase(q, ['why']) &&
      hasAnyPhrase(q, ['built', 'build', 'developed', 'develop', 'created', 'create', 'made', 'make']));

  // 3. Specific projects (checked before generic résumé/contact/projects keywords)
  if (hasAnySubstring(q, ['airnexus', 'air nexus', 'pollution', 'sih'])) {
    if (asksWhyOrLearned) {
      return {
        text: `AirNexus — Why developed: ${airnexus?.whyDeveloped ?? ''} What he gained: ${airnexus?.whatIGained ?? ''}`,
        links: [{ label: 'View AirNexus on Work page', to: '/projects#airnexus' }],
      };
    }
    return {
      text: `AirNexus: ${airnexus?.whyDeveloped ?? ''} ${airnexus?.whatIGained ?? ''}`,
      links: [
        { label: 'View on Work page', to: '/projects#airnexus' },
        ...(githubUrl ? [{ label: 'GitHub', to: githubUrl, external: true }] : []),
      ],
    };
  }

  if (hasAnySubstring(q, ['emission', 'industrial', 'iems', 'dynamic alert'])) {
    if (asksWhyOrLearned) {
      return {
        text: `Industrial Intelligent Emission Monitoring — Why developed: ${emission?.whyDeveloped ?? ''} What he gained: ${emission?.whatIGained ?? ''}`,
        links: [
          {
            label: 'View on Work page',
            to: '/projects#industrial-emission-monitoring',
          },
        ],
      };
    }
    return {
      text: `Industrial Intelligent Emission Monitoring: ${emission?.whyDeveloped ?? ''} ${emission?.whatIGained ?? ''}`,
      links: [
        {
          label: 'View on Work page',
          to: '/projects#industrial-emission-monitoring',
        },
        ...(ieeeUrl ? [{ label: 'IEEE Profile', to: ieeeUrl, external: true }] : []),
      ],
    };
  }

  if (
    hasAnySubstring(q, [
      'resume analyzer',
      'smart resume',
      'mini project',
      'first college project',
    ])
  ) {
    if (asksWhyOrLearned) {
      return {
        text: `Smart Resume Analyzer — Why developed: ${resumeAnalyzer?.whyDeveloped ?? ''} What he gained: ${resumeAnalyzer?.whatIGained ?? ''}`,
        links: [
          { label: 'View on Work page', to: '/projects#smart-resume-analyzer' },
        ],
      };
    }
    return {
      text: `Smart Resume Analyzer: ${resumeAnalyzer?.whyDeveloped ?? ''} ${resumeAnalyzer?.whatIGained ?? ''}`,
      links: [
        { label: 'View on Work page', to: '/projects#smart-resume-analyzer' },
      ],
    };
  }

  // 4. Awards & certificates (TechNova + IEEE publication)
  if (
    hasAnySubstring(q, [
      'award',
      'awards',
      'achievement',
      'achievements',
      'finalist',
      'technova',
      'certificate',
      'certificates',
      'certification',
      'certifications',
      'tsm',
    ])
  ) {
    return {
      text: `Verified achievements published here: ${technova?.note ?? 'Finalist — TSM-Technova 2026 National AI Innovation Challenge'}, and conference research presented at ${paper.venueShort} (“${paper.title}”). You can view the TechNova certificate preview on the Work page or open its PDF directly.`,
      links: [
        ...(technova?.pdfUrl
          ? [{ label: 'Open Certificate (PDF)', to: technova.pdfUrl, external: true }]
          : []),
        { label: 'Work page', to: '/projects#technova-finalist' },
        { label: 'IEEE Author Profile', to: paper.profileUrl, external: true },
      ],
    };
  }

  // 5. Research & IEEE publication
  if (
    hasAnySubstring(q, [
      'research',
      'paper',
      'ieee',
      'iccmc',
      'publication',
      'publications',
      'author profile',
    ]) &&
    !hasAnyPhrase(q, ['email', 'contact', 'message', 'linkedin'])
  ) {
    return {
      text: `Published conference paper (${paper.venueShort}): “${paper.title}.” ${paper.summary}`,
      links: [
        { label: 'IEEE Author Profile', to: paper.profileUrl, external: true },
        { label: 'About page', to: '/about' },
      ],
    };
  }

  // 6. Case studies (honest scope: visual summaries exist; full case-study pages are not published yet)
  if (hasAnyPhrase(q, ['case study', 'case studies', 'write up', 'writeup', 'writeups'])) {
    return {
      text: 'The Work page currently displays project screenshots with concise “Why I developed it” and “What I gained” notes for AirNexus, Industrial Intelligent Emission Monitoring, and Smart Resume Analyzer, plus the TechNova Finalist certificate. Full individual case-study pages are not published yet.',
      links: [
        { label: 'Work page', to: '/projects' },
        ...(githubUrl ? [{ label: 'GitHub', to: githubUrl, external: true }] : []),
      ],
    };
  }

  // 7. Repositories & source code (only general GitHub profile is published)
  if (
    hasAnyPhrase(q, [
      'repo',
      'repos',
      'repository',
      'repositories',
      'source code',
      'code',
      'github repo',
      'github repos',
    ])
  ) {
    return {
      text: 'Individual per-project repository links aren’t listed separately on this site, but you can browse Mohammed’s public repositories on GitHub.',
      links: [
        ...(githubUrl ? [{ label: 'GitHub Profile', to: githubUrl, external: true }] : []),
        { label: 'Work page', to: '/projects' },
      ],
    };
  }

  // 8. Project problem/solution & lessons learned (general)
  if (asksWhyOrLearned) {
    return {
      text: 'Here is what’s published across the three projects: AirNexus was built for SIH ’26 for location-based pollution visualization (gained live ML workflow experience). Industrial Intelligent Emission Monitoring accompanied his IEEE research for emission prediction and alerting (strengthened Python backend, ML components, and UI/UX). Smart Resume Analyzer was his first college mini-project (learned web design fundamentals).',
      links: [{ label: 'View Work page', to: '/projects' }],
    };
  }

  // 9. Résumé, CV & Experience
  if (
    hasAnyPhrase(q, [
      'resume',
      'cv',
      'download resume',
      'experience',
      'internship',
      'intern',
      'work history',
      'opti supply',
    ])
  ) {
    return {
      text: `Experience: ${internship.role} (${internship.focus}) at ${internship.organization}, ${internship.period}. ${internship.summary}`,
      links: [
        ...(PROFILE.resumeUrl
          ? [{ label: 'Download Résumé (PDF)', to: PROFILE.resumeUrl, external: true }]
          : []),
        { label: 'About page', to: '/about' },
      ],
    };
  }

  // 10. Projects (general) — checked before bare "ai"/"ml" role keywords
  if (
    hasAnyPhrase(q, [
      'project',
      'projects',
      'work',
      'portfolio',
      'project images',
    ]) &&
    !hasAnyPhrase(q, ['open to', 'looking for'])
  ) {
    return {
      text: 'The Work page features three published projects — AirNexus, Industrial Intelligent Emission Monitoring, and Smart Resume Analyzer — plus the TechNova Finalist certificate. You can also browse public code on GitHub.',
      links: [
        { label: 'Work page', to: '/projects' },
        ...(githubUrl ? [{ label: 'GitHub', to: githubUrl, external: true }] : []),
      ],
    };
  }

  // 11. Spoken vs. programming languages (both documented in portfolio.ts)
  const asksProgrammingLanguages = hasAnyPhrase(q, [
    'programming language',
    'programming languages',
    'coding language',
    'coding languages',
    'tech language',
  ]);
  const asksSpokenLanguages = hasAnyPhrase(q, [
    'spoken language',
    'spoken languages',
    'languages does he speak',
    'languages he speaks',
    'which languages',
    'what languages',
    'speak',
    'speaks',
    'english',
    'tamil',
    'hindi',
    'urdu',
  ]);
  if (asksSpokenLanguages && !asksProgrammingLanguages) {
    return {
      text: `Spoken languages listed on Mohammed’s résumé and About page: ${spokenLanguages.join(', ')}. (Programming languages documented: ${programmingLanguages.join(', ')}.)`,
      links: [
        { label: 'About page', to: '/about' },
        { label: 'Tools page', to: '/tools' },
      ],
    };
  }
  if (asksProgrammingLanguages) {
    return {
      text: `Programming languages documented on Mohammed’s résumé: ${programmingLanguages.join(', ')}.`,
      links: [{ label: 'Tools page', to: '/tools' }],
    };
  }
  if (hasAnyPhrase(q, ['language', 'languages'])) {
    return {
      text: `Spoken languages listed on Mohammed’s résumé: ${spokenLanguages.join(', ')}. Programming languages documented: ${programmingLanguages.join(', ')}.`,
      links: [
        { label: 'About page', to: '/about' },
        { label: 'Tools page', to: '/tools' },
      ],
    };
  }

  // 12. Education (degree, institution, listed 2024–2028 graduation period)
  if (
    hasAnyPhrase(q, [
      'education',
      'degree',
      'college',
      'university',
      'studies',
      'study',
      'b tech',
      'b.tech',
      'btech',
      'school',
      'anna university',
      'hakeem',
      'graduation',
      'graduation year',
      'graduate',
      'when does he graduate',
    ])
  ) {
    return {
      text: `Education: ${education.degree} at ${education.institution} (${education.period}). ${education.details}`,
      links: [{ label: 'About page', to: '/about' }],
    };
  }

  // 13. Skills & tools (exclude bare "stack" when it's actually "full stack" availability)
  const isFullStackPhrase = hasAnyPhrase(q, ['full stack', 'fullstack']);
  if (
    hasAnyPhrase(q, [
      'skill',
      'skills',
      'tool',
      'tools',
      'tech stack',
      'technology',
      'technologies',
      'framework',
      'frameworks',
      'python',
      'java',
      'javascript',
      'react',
      'fastapi',
      'flask',
      'django',
      'vite',
      'tailwind',
      'postgresql',
      'mysql',
      'pandas',
      'numpy',
      'scikit',
      'sqlalchemy',
      'jwt',
      'websocket',
      'websockets',
      'git',
      'postman',
      'vs code',
    ]) ||
    (hasAnyPhrase(q, ['stack']) && !isFullStackPhrase)
  ) {
    const summary = TOOL_GROUPS.map(
      (g) => `${g.category}: ${g.items.map((i) => i.name).join(', ')}`
    ).join(' · ');
    return {
      text: `Documented toolkit (no proficiency ratings implied) — ${summary}.`,
      links: [{ label: 'Tools page', to: '/tools' }],
    };
  }

  // 14. Roles, specialization & availability
  const asksAboutBio = hasAnyPhrase(q, [
    'who is mohammed',
    'who is he',
    'tell me about him',
    'tell me about mohammed',
    'about',
    'elevator pitch',
    'pitch',
    'intro',
    'introduction',
    'summary',
    'bio',
  ]);
  if (
    hasAnyPhrase(q, [
      'job',
      'jobs',
      'hire',
      'hiring',
      'opportunity',
      'opportunities',
      'role',
      'roles',
      'target role',
      'target roles',
      'specialization',
      'specialize',
      'available',
      'availability',
      'open to work',
      'looking for work',
      'open to',
      'full time',
      'fulltime',
    ]) ||
    (hasAnyPhrase(q, ['ai ml', 'ai', 'ml', 'full stack', 'fullstack']) && !asksAboutBio)
  ) {
    return {
      text: `Role & availability: ${PROFILE.role}. ${PROFILE.availabilityNote}. Specific role priorities, work mode, start date, or compensation details aren’t listed here — please reach out through the Contact page.`,
      links: [{ label: 'Contact page', to: '/contact' }],
    };
  }

  // 15. Contact & profiles
  if (
    hasAnyPhrase(q, [
      'contact',
      'contact form',
      'email',
      'mail',
      'message',
      'form',
      'reach',
      'collaborate',
      'connect',
      'social',
      'socials',
      'profiles',
      'developer profiles',
      'linkedin',
      'github',
      'ieee',
    ])
  ) {
    return {
      text: `You can email Mohammed directly at ${PROFILE.email} or use the Contact page form (messages are delivered by an email service). This assistant cannot send messages or promise a response time.`,
      links: [
        { label: 'Contact page', to: '/contact' },
        ...(githubUrl ? [{ label: 'GitHub', to: githubUrl, external: true }] : []),
        ...(linkedinUrl ? [{ label: 'LinkedIn', to: linkedinUrl, external: true }] : []),
        ...(ieeeUrl ? [{ label: 'IEEE Profile', to: ieeeUrl, external: true }] : []),
      ],
    };
  }

  // 16. Location (explicitly published city/state/country; no timezone inferred)
  if (
    hasAnyPhrase(q, [
      'location',
      'located',
      'where is he located',
      'where is he from',
      'where is he based',
      'where does he live',
      'based in',
      'city',
      'vellore',
      'tamil nadu',
      'india',
    ])
  ) {
    return {
      text: `Mohammed Afhaan is based in ${PROFILE.location}. Timezone, relocation, and remote/hybrid preferences aren’t published here.`,
      links: [
        { label: 'About page', to: '/about' },
        { label: 'Contact page', to: '/contact' },
      ],
    };
  }

  // 17. About Mohammed / elevator pitch
  if (
    hasAnyPhrase(q, [
      'about',
      'elevator pitch',
      'pitch',
      'intro',
      'introduction',
      'summary',
      'bio',
      'background',
      'who is mohammed',
      'who is he',
      'tell me about him',
      'tell me about mohammed',
      'developer',
      'engineer',
      'focus',
      'what does he do',
      'mohammed',
      'afhaan',
    ])
  ) {
    return {
      text: `${PROFILE.aboutIntro} ${PROFILE.availabilityNote}.`,
      links: [
        { label: 'About page', to: '/about' },
        { label: 'Work page', to: '/projects' },
        { label: 'Contact page', to: '/contact' },
      ],
    };
  }

  // 18. Reliable fallback for unknown or unrelated questions
  return FALLBACK_RESPONSE;
}
