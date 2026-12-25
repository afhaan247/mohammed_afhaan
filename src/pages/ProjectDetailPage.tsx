import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { PROJECTS } from '../data/portfolio';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from '../components/Icons';
import { SystemDiagram } from '../components/SystemDiagram';
import { NotFoundPage } from './NotFoundPage';
import './ProjectDetailPage.css';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const index = PROJECTS.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return <NotFoundPage />;
  }

  const project = PROJECTS[index];
  const prevProject = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <article>
      <header className="case-hero">
        <div className="container animate-rise">
          <Link to="/projects" className="link-editorial case-back">
            <ArrowLeftIcon size={15} />
            <span>Back to all projects</span>
          </Link>

          <div className="case-hero__meta-row">
            <span className="case-hero__category">{project.category}</span>
            <span className="mono-label">
              Case Study {project.number} · {project.year}
            </span>
            {project.isPlaceholder && (
              <span className="placeholder-pill">Template — replace with verified details</span>
            )}
          </div>

          <h1 className="case-hero__title">{project.title}</h1>
          <p className="case-hero__summary">{project.summary}</p>

          <dl className="case-specs">
            <div className="case-spec">
              <dt className="case-spec__label">Role</dt>
              <dd className="case-spec__value">{project.role}</dd>
            </div>
            <div className="case-spec">
              <dt className="case-spec__label">Category</dt>
              <dd className="case-spec__value">{project.category}</dd>
            </div>
            <div className="case-spec">
              <dt className="case-spec__label">Status</dt>
              <dd className="case-spec__value">{project.status}</dd>
            </div>
            <div className="case-spec">
              <dt className="case-spec__label">Stack</dt>
              <dd className="case-spec__value">{project.tools.join(', ')}</dd>
            </div>
          </dl>

          <div className="case-links-row">
            {project.links.repo ? (
              <a
                href={project.links.repo}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--primary"
              >
                <span>View repository</span>
                <ArrowUpRightIcon size={15} />
              </a>
            ) : (
              <span className="placeholder-pill">Repository URL to add</span>
            )}

            {project.links.demo ? (
              <a
                href={project.links.demo}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--secondary"
              >
                <span>Live demo</span>
                <ArrowUpRightIcon size={15} />
              </a>
            ) : (
              <span className="placeholder-pill">Demo URL optional / to add</span>
            )}

            {project.links.writeup && (
              <a
                href={project.links.writeup}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--secondary"
              >
                <span>Technical write-up</span>
                <ArrowUpRightIcon size={15} />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Architecture Visual & Non-Specialist Summary */}
      <section className="section section--tight" aria-label="Architecture preview and plain-language summary">
        <div className="container">
          <div className="case-diagram-frame surface-burgundy">
            <SystemDiagram variant={project.diagramVariant} theme="burgundy" />
          </div>

          <aside className="brief-box surface-sage" aria-labelledby="plain-brief-heading">
            <h2 id="plain-brief-heading" className="brief-box__label">
              Plain-language brief (for hiring managers &amp; non-specialists)
            </h2>
            <p className="brief-box__text">{project.plainLanguageBrief}</p>
          </aside>
        </div>
      </section>

      {/* Four Narrative Chapters */}
      <div className="container">
        <section className="case-chapter" aria-labelledby="chapter-problem">
          <div className="case-chapter__aside">
            <span className="case-chapter__num">Chapter 01</span>
            <h2 id="chapter-problem" className="case-chapter__heading">
              {project.problem.heading}
            </h2>
          </div>
          <div className="case-chapter__body">
            <p className="case-chapter__prose">{project.problem.body}</p>
            <ul className="case-list">
              {project.problem.constraints.map((constraint, i) => (
                <li key={constraint}>
                  <span className="case-list__marker">{String(i + 1).padStart(2, '0')}</span>
                  <span>{constraint}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="case-chapter" aria-labelledby="chapter-approach">
          <div className="case-chapter__aside">
            <span className="case-chapter__num">Chapter 02</span>
            <h2 id="chapter-approach" className="case-chapter__heading">
              {project.approach.heading}
            </h2>
          </div>
          <div className="case-chapter__body">
            <p className="case-chapter__prose">{project.approach.body}</p>
            <div className="case-cards">
              {project.approach.steps.map((step) => (
                <div key={step.stage} className="case-stage-card">
                  <h3 className="case-stage-card__title">{step.stage}</h3>
                  <p className="case-stage-card__detail">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="case-chapter" aria-labelledby="chapter-implementation">
          <div className="case-chapter__aside">
            <span className="case-chapter__num">Chapter 03</span>
            <h2 id="chapter-implementation" className="case-chapter__heading">
              {project.implementation.heading}
            </h2>
          </div>
          <div className="case-chapter__body">
            <p className="case-chapter__prose">{project.implementation.body}</p>
            <ul className="case-list">
              {project.implementation.highlights.map((item) => (
                <li key={item.component}>
                  <span className="case-list__marker">→</span>
                  <span>
                    <strong>{item.component}:</strong> {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="case-chapter" aria-labelledby="chapter-outcome">
          <div className="case-chapter__aside">
            <span className="case-chapter__num">Chapter 04</span>
            <h2 id="chapter-outcome" className="case-chapter__heading">
              {project.outcome.heading}
            </h2>
          </div>
          <div className="case-chapter__body">
            <p className="case-chapter__prose">{project.outcome.body}</p>

            <div className="outcome-metrics surface-burgundy" aria-label="Evaluation metrics placeholders">
              {project.outcome.metrics.map((metric) => (
                <div key={metric.label} className="outcome-metric">
                  <span className="outcome-metric__label">{metric.label}</span>
                  <span className="outcome-metric__value">{metric.value}</span>
                </div>
              ))}
            </div>

            <ul className="case-list">
              {project.outcome.lessonsToDocument.map((lesson, i) => (
                <li key={lesson}>
                  <span className="case-list__marker">L{i + 1}</span>
                  <span>{lesson}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Previous / Next Navigation */}
      <nav className="case-pagination" aria-label="Case study pagination">
        <Link to={`/projects/${prevProject.slug}`} className="case-pagination__link">
          <span className="case-pagination__dir">
            <ArrowLeftIcon size={14} />
            <span>Previous case study</span>
          </span>
          <span className="case-pagination__title">{prevProject.title}</span>
        </Link>

        <Link
          to={`/projects/${nextProject.slug}`}
          className="case-pagination__link case-pagination__link--next"
        >
          <span className="case-pagination__dir">
            <span>Next case study</span>
            <ArrowRightIcon size={14} />
          </span>
          <span className="case-pagination__title">{nextProject.title}</span>
        </Link>
      </nav>
    </article>
  );
};
