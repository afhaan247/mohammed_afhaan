import React, { useState } from 'react';
import {
  HERO_BOOK_MEDIA,
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
} from '../data/portfolio';
import { ArrowUpRightIcon, FileTextIcon } from '../components/Icons';
import { OptimizedPicture, specKeyFromSrc } from '../components/OptimizedPicture';
import { ProjectCard } from '../components/ProjectCard';
import './ProjectsPage.css';

interface WorkShowcaseItem {
  id: string;
  number: string;
  kind: 'project' | 'achievement';
  label: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  whyDeveloped?: string;
  whatIGained?: string;
  achievementNote?: string;
  pdfUrl?: string;
  repoUrl?: string;
}

const IMAGE_ALTS: Record<string, string> = {
  airnexus:
    'AirNexus project screenshot showing location-based air pollution visualization',
  'industrial-emission-monitoring':
    'Industrial Intelligent Emission Monitoring dashboard screenshot showing live emission readings and alerts',
  'smart-resume-analyzer': 'Smart Resume Analyzer web application screenshot',
  'technova-finalist':
    'TSM-Technova 2026 National AI Innovation Challenge finalist certificate preview',
};

const WORK_ITEMS: WorkShowcaseItem[] = HERO_BOOK_MEDIA.map((entry, idx) => ({
  id: entry.id,
  number: String(idx + 1).padStart(2, '0'),
  kind: entry.kind === 'pdf' ? 'achievement' : 'project',
  label: entry.kind === 'pdf' ? 'Achievement' : 'Project',
  title: entry.title,
  imageSrc: entry.kind === 'pdf' ? entry.previewSrc ?? '' : entry.src ?? '',
  imageAlt: IMAGE_ALTS[entry.id] ?? entry.alt ?? entry.title,
  whyDeveloped: entry.whyDeveloped,
  whatIGained: entry.whatIGained,
  achievementNote: entry.note,
  pdfUrl: entry.pdfUrl,
  repoUrl: entry.repoUrl,
}));

export const ProjectsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');

  const filteredProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeCategory);

  return (
    <>
      <section className="page-hero" aria-labelledby="projects-page-heading">
        <div className="container page-hero__inner animate-rise">
          <span className="eyebrow">Selected Work &amp; Achievements</span>
          <h1 id="projects-page-heading" className="page-title">
            Selected <em>projects &amp; milestones</em>.
          </h1>
          <p className="page-hero__lead">
            A clear visual record of real software projects and verified
            recognition — presented as evidence of what I built and learned.
          </p>
        </div>
      </section>

      <div className="work-zigzag" aria-label="Projects and achievements showcase">
        {WORK_ITEMS.map((item, idx) => {
          const isReversed = idx % 2 === 1;
          const bandTone = isReversed ? 'sage' : 'cream';

          return (
            <section
              key={item.id}
              id={item.id}
              className={`work-row work-row--${bandTone}${isReversed ? ' work-row--reverse' : ''}`}
              aria-labelledby={`${item.id}-heading`}
            >
              <div className="container work-row__grid">
                {/* Media stays first in DOM so mobile stacks image -> content cleanly */}
                <div className="work-row__media">
                  <figure className="work-frame">
                    <div className="work-frame__inner">
                      {(() => {
                        const key = specKeyFromSrc(item.imageSrc);
                        return key ? (
                          <OptimizedPicture
                            specKey={key}
                            alt={item.imageAlt}
                            className="work-frame__img"
                            sizes="(max-width: 900px) 92vw, 560px"
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding={idx === 0 ? 'sync' : 'async'}
                            fetchPriority={idx === 0 ? 'high' : undefined}
                          />
                        ) : (
                          <img
                            src={item.imageSrc}
                            alt={item.imageAlt}
                            className="work-frame__img"
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                          />
                        );
                      })()}
                    </div>
                  </figure>
                </div>

                <div className="work-row__content">
                  <div className="work-row__meta">
                    <span className="work-row__num">{item.number}</span>
                    <span className="work-row__tag">{item.label}</span>
                  </div>

                  <h2 id={`${item.id}-heading`} className="work-row__title">
                    {item.title}
                  </h2>

                  {item.kind === 'project' ? (
                    <div className="work-row__sections">
                      {item.whyDeveloped && (
                        <div className="work-row__block">
                          <h3 className="work-row__subhead">Why I developed it</h3>
                          <p className="work-row__text">{item.whyDeveloped}</p>
                        </div>
                      )}

                      {item.whatIGained && (
                        <div className="work-row__block">
                          <h3 className="work-row__subhead">What I gained</h3>
                          <p className="work-row__text">{item.whatIGained}</p>
                        </div>
                      )}

                      {item.repoUrl && (
                        <div className="work-row__actions">
                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="btn btn--secondary"
                            aria-label={`View ${item.title} repository on GitHub`}
                          >
                            <span>View repository</span>
                            <ArrowUpRightIcon size={15} />
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="work-row__sections">
                      {item.achievementNote && (
                        <p className="work-row__achievement">{item.achievementNote}</p>
                      )}

                      {item.pdfUrl && (
                        <div className="work-row__actions">
                          <a
                            href={item.pdfUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="btn btn--primary"
                          >
                            <span>Open PDF</span>
                            <ArrowUpRightIcon size={15} />
                          </a>
                          <a
                            href={item.pdfUrl}
                            download
                            className="btn btn--secondary"
                          >
                            <FileTextIcon size={15} />
                            <span>Download</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Case-study archive grid activates automatically once real entries are added to PROJECTS */}
      {PROJECTS.length > 0 && (
        <section
          className="section"
          style={{ borderTop: 'var(--border-strong)' }}
          aria-label="Filterable project case studies"
        >
          <div className="container">
            <div className="filter-bar">
              <div
                className="filter-group"
                role="group"
                aria-label="Filter projects by category"
              >
                {PROJECT_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={activeCategory === category}
                    className={`filter-btn${
                      activeCategory === category ? ' filter-btn--active' : ''
                    }`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <span className="filter-count" aria-live="polite">
                Showing {filteredProjects.length} of {PROJECTS.length}
              </span>
            </div>

            <div className="projects-grid">
              {filteredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  diagramTheme={idx % 2 === 0 ? 'burgundy' : 'sage'}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
