import React from 'react';
import { Link } from 'react-router-dom';
import { PROFILE, TOOL_GROUPS } from '../data/portfolio';
import { ArrowRightIcon, FileTextIcon } from '../components/Icons';
import { ToolLogo } from '../components/ToolLogo';
import './ToolsPage.css';

export const ToolsPage: React.FC = () => {
  const totalCount = TOOL_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <>
      <section className="page-hero" aria-labelledby="tools-heading">
        <div className="container page-hero__inner animate-rise">
          <span className="eyebrow">
            Stack &amp; Environment · {totalCount} documented items
          </span>
          <h1 id="tools-heading" className="page-title">
            Tools I carry to ship
          </h1>
          <p className="page-hero__lead">
            The libraries, languages, frameworks, databases, and engineering
            practices documented in my résumé — grouped by layer, with no invented
            skills or proficiency ratings.
          </p>

          <nav className="tools-index" aria-label="Jump to tool group">
            {TOOL_GROUPS.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="tools-index__link"
              >
                {group.category}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {TOOL_GROUPS.map((group, index) => {
        const isSage = index % 2 === 1;
        return (
          <section
            key={group.id}
            id={group.id}
            className={`tool-band ${isSage ? 'tool-band--sage surface-sage' : 'tool-band--cream surface-cream'}`}
            aria-labelledby={`${group.id}-heading`}
          >
            <div className="container tool-band__grid">
              <div className="tool-band__aside">
                <span className="tool-band__num">Group {group.number}</span>
                <h2 id={`${group.id}-heading`} className="tool-band__title">
                  {group.category}
                </h2>
                <span className="tool-band__count">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <ul
                className={`tool-grid${group.items.length === 2 || group.items.length === 4 ? ' tool-grid--pair' : ''}`}
                aria-label={`${group.category} tools`}
              >
                {group.items.map((tool) => (
                  <li key={tool.name} className="tool-tile">
                    <span className="tool-tile__mark">
                      <ToolLogo icon={tool.icon} size={24} />
                    </span>
                    <span className="tool-tile__name">{tool.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section className="section tools-cta-band" aria-label="Next steps">
        <div className="container">
          <div className="tools-cta-card surface-burgundy">
            <div className="tools-cta-card__copy">
              <h2 className="tools-cta-card__title">
                See how this background fits together
              </h2>
              <p className="tools-cta-card__desc">
                Review verified education, internship experience, and IEEE ICCMC
                2026 research on the About page, or download the full résumé.
              </p>
            </div>
            <div className="tools-cta-card__actions">
              <Link to="/about" className="btn btn--on-burgundy">
                <span>View About page</span>
                <ArrowRightIcon size={15} />
              </Link>
              {PROFILE.resumeUrl && (
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--outline-burgundy"
                >
                  <FileTextIcon size={15} />
                  <span>Résumé (PDF)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
