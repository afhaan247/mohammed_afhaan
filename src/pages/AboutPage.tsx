import React from 'react';
import { Link } from 'react-router-dom';
import {
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PUBLICATIONS,
  SKILL_GROUPS,
} from '../data/portfolio';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  FileTextIcon,
} from '../components/Icons';
import './AboutPage.css';

export const AboutPage: React.FC = () => {
  return (
    <>
      <section className="page-hero" aria-labelledby="about-heading">
        <div className="container page-hero__inner animate-rise">
          <span className="eyebrow">
            About · {PROFILE.location}
          </span>
          <h1 id="about-heading" className="page-title">
            About <em>{PROFILE.name}</em>
          </h1>
          <p className="page-hero__lead">{PROFILE.aboutIntro}</p>
        </div>
      </section>

      {/* Bio + Résumé & Profiles Split */}
      <section className="section" aria-labelledby="approach-heading">
        <div className="container about-split">
          <div className="about-prose">
            <span className="eyebrow">Background &amp; focus</span>
            <h2 id="approach-heading" className="section-title">
              Connecting intelligent systems with <em>reliable web engineering</em>.
            </h2>
            <p>{PROFILE.aboutSecondary}</p>
            <p>{PROFILE.approachSummary}</p>
            {PROFILE.availabilityNote && (
              <p>
                <strong>Availability:</strong> {PROFILE.availabilityNote}.
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/projects" className="btn btn--primary">
                <span>Selected work</span>
                <ArrowRightIcon size={15} />
              </Link>
              <Link to="/contact" className="btn btn--secondary">
                <span>Get in touch</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>

          <aside
            className="about-sidebar-card surface-burgundy"
            aria-label="Résumé and professional profiles"
          >
            <h2 className="about-sidebar-card__title">Résumé &amp; Profiles</h2>

            {PROFILE.resumeUrl && (
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--on-burgundy"
              >
                <FileTextIcon size={16} />
                <span>Download Résumé (PDF)</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}

            <ul className="about-profile-links">
              {PROFILE.socials.map((social) =>
                social.url ? (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="about-profile-link"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRightIcon size={15} />
                    </a>
                  </li>
                ) : null
              )}
            </ul>
          </aside>
        </div>
      </section>

      {/* Skills & Tools — Sage Supporting Surface (no implied proficiency levels) */}
      <section
        className="section surface-sage"
        style={{ borderBlock: 'var(--border-strong)' }}
        aria-labelledby="skills-heading"
      >
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <span className="eyebrow">Skills &amp; Tools</span>
              <h2 id="skills-heading" className="section-title">
                Technical toolkit &amp; <em>languages</em>
              </h2>
              <p className="section-header__desc">
                Technologies, concepts, and spoken languages documented in my résumé.
              </p>
            </div>
          </div>

          <div className="skills-grid">
            {SKILL_GROUPS.map((group) => (
              <article key={group.category} className="skill-card">
                <div className="skill-card__header">
                  <h3 className="skill-card__title">{group.category}</h3>
                </div>
                <ul className="skill-card__list">
                  {group.items.map((item) => (
                    <li key={item} className="skill-card__chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experience */}
      {EXPERIENCE.length > 0 && (
        <section className="section" aria-labelledby="experience-heading">
          <div className="container">
            <div className="section-header">
              <div className="section-header__copy">
                <span className="eyebrow">Experience</span>
                <h2 id="experience-heading" className="section-title">
                  Industry <em>internship</em>
                </h2>
              </div>
            </div>

            <ol className="timeline">
              {EXPERIENCE.map((item) => (
                <li
                  key={`${item.organization}-${item.period}`}
                  className="timeline__item"
                >
                  <div className="timeline__period">{item.period}</div>
                  <div className="timeline__body">
                    <div className="timeline__role-row">
                      <h3 className="timeline__role">{item.role}</h3>
                      {item.focus && (
                        <span className="placeholder-pill">{item.focus}</span>
                      )}
                    </div>
                    <div className="timeline__org">
                      {item.organization} · {item.location}
                    </div>
                    <p className="timeline__summary">{item.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Research Publication */}
      {PUBLICATIONS.length > 0 && (
        <section
          className="section section--tight"
          aria-labelledby="about-research-heading"
        >
          <div className="container">
            <div className="section-header">
              <div className="section-header__copy">
                <span className="eyebrow">Research</span>
                <h2 id="about-research-heading" className="section-title">
                  Conference <em>publication</em>
                </h2>
              </div>
            </div>

            <ol className="timeline">
              {PUBLICATIONS.map((pub) => (
                <li key={pub.title} className="timeline__item">
                  <div className="timeline__period">
                    {pub.venueShort} · {pub.year}
                  </div>
                  <div className="timeline__body">
                    <h3 className="timeline__role">{pub.title}</h3>
                    <div className="timeline__org">{pub.venueFull}</div>
                    <p className="timeline__summary">{pub.summary}</p>
                    <div>
                      <a
                        href={pub.profileUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="link-editorial"
                      >
                        <span>{pub.profileLabel}</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Education */}
      {EDUCATION.length > 0 && (
        <section
          className="section section--tight"
          style={{ paddingBottom: 'clamp(4rem, 7vw, 6.5rem)' }}
          aria-labelledby="education-heading"
        >
          <div className="container">
            <div className="section-header">
              <div className="section-header__copy">
                <span className="eyebrow">Education</span>
                <h2 id="education-heading" className="section-title">
                  Academic <em>background</em>
                </h2>
              </div>
            </div>

            <ol className="timeline">
              {EDUCATION.map((item) => (
                <li key={`${item.degree}-${item.period}`} className="timeline__item">
                  <div className="timeline__period">{item.period}</div>
                  <div className="timeline__body">
                    <h3 className="timeline__role">{item.degree}</h3>
                    <div className="timeline__org">{item.institution}</div>
                    <p className="timeline__summary">{item.details}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
};
