import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MILESTONES,
  PROFILE,
  PROJECTS,
  PUBLICATIONS,
  TALKS_AND_EVENTS,
  WRITING,
} from '../data/portfolio';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  FileTextIcon,
  MailIcon,
} from '../components/Icons';
import { ProjectCard } from '../components/ProjectCard';
import { SystemDiagram } from '../components/SystemDiagram';
import { HeroPortfolioBook } from '../components/HeroPortfolioBook';
import './HomePage.css';

const shortCategoryLabels: Record<string, string> = {
  'LLM Systems': 'LLM',
  'Machine Learning': 'ML',
  'Computer Vision': 'Vision',
  'Full-Stack': 'Full-Stack',
  'MLOps & Data': 'MLOps',
};

export const HomePage: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const featured = PROJECTS[selectedIndex] ?? PROJECTS[0];
  const githubProfile = PROFILE.socials.find((s) => s.id === 'github');

  const hasOptionalContent =
    WRITING.length > 0 || TALKS_AND_EVENTS.length > 0 || MILESTONES.length > 0;

  return (
    <>
      {/* Hero Section */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="container hero__grid">
          <div className="hero__content animate-rise">
            <div className="hero__eyebrow-row">
              <span className="eyebrow">
                {PROFILE.role} · {PROFILE.location}
              </span>
            </div>

            <h1 id="hero-heading" className="display-title">
              {PROFILE.heroHeadline.lead}{' '}
              <em>{PROFILE.heroHeadline.emphasis}</em>{' '}
              {PROFILE.heroHeadline.tail}
            </h1>

            <p className="hero__intro">{PROFILE.heroIntro}</p>

            {/* Availability Callout */}
            {PROFILE.availabilityNote && (
              <div className="hero__availability" role="status">
                <span className="hero__availability-dot" aria-hidden="true" />
                <span>{PROFILE.availabilityNote}</span>
              </div>
            )}

            <div className="hero__actions">
              <Link to="/contact" className="btn btn--primary">
                <MailIcon size={16} />
                <span>Get in touch</span>
              </Link>
              <Link to="/projects" className="btn btn--secondary">
                <span>Selected work</span>
                <ArrowRightIcon size={16} />
              </Link>
              {PROFILE.resumeUrl && (
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-editorial"
                >
                  <FileTextIcon size={15} />
                  <span>Résumé (PDF)</span>
                </a>
              )}
            </div>

            <div className="hero__meta-strip" aria-label="Profile overview">
              <div className="hero__meta-item">
                <span>Core Focus</span>
                <span className="hero__meta-value">AI/ML &amp; Full-Stack</span>
              </div>
              <div className="hero__meta-item">
                <span>Education</span>
                <span className="hero__meta-value">B.Tech IT (2024–2028)</span>
              </div>
              <div className="hero__meta-item">
                <span>Research</span>
                <span className="hero__meta-value">IEEE ICCMC 2026</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Featured Project Blueprint when PROJECTS exist; verified dossier otherwise */}
          {featured ? (
            <aside
              className="hero-preview surface-burgundy animate-rise"
              aria-label="Featured work preview"
            >
              <div className="hero-preview__top">
                <span>Featured blueprint</span>
                <span>
                  {featured.number} / {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>

              <div className="hero-preview__diagram">
                <SystemDiagram variant={featured.diagramVariant} theme="burgundy" />
              </div>

              <div className="hero-preview__details">
                <span className="hero-preview__cat">
                  {featured.category} · {featured.status}
                </span>
                <h2 className="hero-preview__title">{featured.title}</h2>
                <p className="hero-preview__summary">{featured.plainLanguageBrief}</p>
                <Link
                  to={`/projects/${featured.slug}`}
                  className="btn btn--on-burgundy hero-preview__cta"
                >
                  <span>Inspect case study</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </div>

              <div
                className="hero-preview__tabs"
                role="tablist"
                aria-label="Switch featured project preview"
              >
                {PROJECTS.map((project, index) => (
                  <button
                    key={project.slug}
                    type="button"
                    role="tab"
                    aria-selected={index === selectedIndex}
                    className={`hero-preview__tab${
                      index === selectedIndex ? ' hero-preview__tab--active' : ''
                    }`}
                    onClick={() => setSelectedIndex(index)}
                  >
                    <span>{project.number}</span>
                    <span className="hero-preview__tab-label">
                      {shortCategoryLabels[project.category] ?? project.category}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          ) : (
            <HeroPortfolioBook />
          )}
        </div>
      </section>

      {/* Engineering Approach Band — Sage Grey surface */}
      <section
        className="section principles-band surface-sage"
        aria-labelledby="principles-heading"
      >
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="eyebrow">Engineering Approach</span>
              <h2 id="principles-heading" className="section-title">
                Practical software across <em>AI, backend, and UI</em>.
              </h2>
              <p className="section-header__desc">{PROFILE.approachSummary}</p>
            </div>
            <Link to="/about" className="link-editorial">
              <span>Explore About page</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          <div className="principles-grid">
            {PROFILE.engineeringPrinciples.map((principle) => (
              <article key={principle.index} className="principle-card">
                <span className="principle-card__index">
                  PRINCIPLE {principle.index}
                </span>
                <h3 className="principle-card__title">{principle.title}</h3>
                <p className="principle-card__desc">{principle.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Research & Publications — shown because real IEEE ICCMC 2026 paper exists */}
      {PUBLICATIONS.length > 0 && (
        <section
          className="section"
          id="research"
          aria-labelledby="research-heading"
        >
          <div className="container">
            <div className="section-header">
              <div className="section-header__copy">
                <span className="eyebrow">Research &amp; Publications</span>
                <h2 id="research-heading" className="section-title">
                  Published work in <em>intelligent monitoring</em>.
                </h2>
              </div>
            </div>

            {PUBLICATIONS.map((pub) => (
              <article key={pub.title} className="research-card">
                <div className="research-card__aside">
                  <span className="research-card__badge">{pub.venueShort}</span>
                  <span className="research-card__type">{pub.type}</span>
                </div>
                <div className="research-card__body">
                  <h3 className="research-card__title">{pub.title}</h3>
                  <p className="research-card__venue">{pub.venueFull}</p>
                  <p className="research-card__summary">{pub.summary}</p>
                  <div>
                    <a
                      href={pub.profileUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn--primary"
                    >
                      <span>{pub.profileLabel}</span>
                      <ArrowUpRightIcon size={15} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Selected Work Band */}
      <section
        className="section"
        style={{ borderTop: 'var(--border-strong)' }}
        aria-labelledby="projects-heading"
      >
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="eyebrow">Selected Work</span>
              <h2 id="projects-heading" className="section-title">
                Projects &amp; <em>case studies</em>
              </h2>
            </div>
            <Link to="/projects" className="btn btn--secondary">
              <span>View Work page</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          {PROJECTS.length > 0 ? (
            <div className="projects-grid">
              {PROJECTS.map((project, idx) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  diagramTheme={idx % 2 === 0 ? 'burgundy' : 'sage'}
                />
              ))}
            </div>
          ) : (
            <div className="coming-soon-card">
              <div className="coming-soon-card__copy">
                <span className="eyebrow">Status · In preparation</span>
                <h3 className="coming-soon-card__title">Projects coming soon</h3>
                <p>
                  Selected AI/ML and full-stack case studies will be published here
                  shortly. In the meantime, you can browse repositories on GitHub or
                  review my published IEEE research above.
                </p>
              </div>
              <div className="coming-soon-card__actions">
                {githubProfile?.url && (
                  <a
                    href={githubProfile.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn--primary"
                  >
                    <span>Visit GitHub</span>
                    <ArrowUpRightIcon size={15} />
                  </a>
                )}
                <Link to="/contact" className="btn btn--secondary">
                  <span>Get in touch</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Optional Writing / Talks / Milestones — strictly hidden while empty */}
      {hasOptionalContent && (
        <section className="section surface-cream" aria-labelledby="notes-heading">
          <div className="container">
            <hr className="divider divider--strong" style={{ marginBottom: '3rem' }} />
            <div className="section-header">
              <div className="section-header__copy">
                <span className="eyebrow">Writing &amp; Milestones</span>
                <h2 id="notes-heading" className="section-title">
                  Notes, talks, and <em>updates</em>.
                </h2>
              </div>
            </div>

            {WRITING.length > 0 && (
              <ul className="notes-list">
                {WRITING.map((item) => (
                  <li key={item.title} className="notes-list__item">
                    <span className="notes-list__date">
                      {item.date} · {item.venue}
                    </span>
                    <div>
                      <h3 className="notes-list__title">{item.title}</h3>
                      <p className="notes-list__summary">{item.summary}</p>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-editorial"
                    >
                      <span>Read</span>
                      <ArrowUpRightIcon size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {TALKS_AND_EVENTS.length > 0 && (
              <ul className="notes-list">
                {TALKS_AND_EVENTS.map((talk) => (
                  <li key={talk.title} className="notes-list__item">
                    <span className="notes-list__date">
                      {talk.date} · {talk.event}
                    </span>
                    <div>
                      <h3 className="notes-list__title">{talk.title}</h3>
                      <p className="notes-list__summary">{talk.summary}</p>
                    </div>
                    {talk.url && (
                      <a
                        href={talk.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="link-editorial"
                      >
                        <span>Details</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {MILESTONES.length > 0 && (
              <ul className="notes-list">
                {MILESTONES.map((milestone) => (
                  <li key={milestone.title} className="notes-list__item">
                    <span className="notes-list__date">{milestone.date}</span>
                    <div>
                      <h3 className="notes-list__title">{milestone.title}</h3>
                      <p className="notes-list__summary">{milestone.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* About Teaser Band */}
      <section className="section about-teaser" aria-labelledby="about-teaser-heading">
        <div className="container">
          <div className="about-teaser__card surface-sage">
            <div className="about-teaser__copy">
              <span className="eyebrow">About</span>
              <h2 id="about-teaser-heading" className="section-title">
                Rooted in <em>Python, React.js, APIs, and applied ML</em>.
              </h2>
              <p>
                Review verified education, skills, tools, software engineering
                internship experience, and IEEE conference research on the About page.
              </p>
              <div className="hero__actions">
                <Link to="/about" className="btn btn--primary">
                  <span>View About page</span>
                  <ArrowRightIcon size={15} />
                </Link>
                {PROFILE.resumeUrl && (
                  <a
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="link-editorial"
                  >
                    <FileTextIcon size={14} />
                    <span>Download Résumé</span>
                  </a>
                )}
              </div>
            </div>

            <ul className="about-teaser__list" aria-label="Core areas from résumé">
              <li>
                <span>01</span>
                <span>AI &amp; Data (Pandas, NumPy, Scikit-learn)</span>
              </li>
              <li>
                <span>02</span>
                <span>Backend (FastAPI, Flask, Django, REST)</span>
              </li>
              <li>
                <span>03</span>
                <span>Frontend (React.js, Vite, Tailwind CSS)</span>
              </li>
              <li>
                <span>04</span>
                <span>Databases (PostgreSQL, MySQL)</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};
