import React, { useState } from 'react';
import {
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
}

const WORK_ITEMS: WorkShowcaseItem[] = [
  {
    id: 'airnexus',
    number: '01',
    kind: 'project',
    label: 'Project',
    title: 'AirNexus',
    imageSrc: '/book/airnexus.png',
    imageAlt: 'AirNexus project screenshot showing location-based air pollution visualization',
    whyDeveloped:
      'Developed for SIH ’26 to make pollution easier to understand through location-based visualizations. The goal was to show how pollution affects specific areas instead of presenting only numerical readings.',
    whatIGained:
      'Built hands-on experience developing machine-learning workflows for live pollution data, including satellite-informed inputs and real-time visualization.',
  },
  {
    id: 'industrial-emission-monitoring',
    number: '02',
    kind: 'project',
    label: 'Project',
    title: 'Industrial Intelligent Emission Monitoring',
    imageSrc: '/book/industrial-emission-monitoring.png',
    imageAlt:
      'Industrial Intelligent Emission Monitoring dashboard screenshot showing live emission readings and alerts',
    whyDeveloped:
      'Developed alongside my IEEE research to predict industrial emissions during live monitoring and trigger dynamic alerts when readings cross critical levels.',
    whatIGained:
      'Strengthened my Python backend skills, developed separate machine-learning components for emission prediction and alerting, and gained practical UI/UX design experience.',
  },
  {
    id: 'smart-resume-analyzer',
    number: '03',
    kind: 'project',
    label: 'Project',
    title: 'Smart Resume Analyzer',
    imageSrc: '/book/smart-resume-analyzer.jpg',
    imageAlt: 'Smart Resume Analyzer web application screenshot',
    whyDeveloped:
      'My first college project, built for a semester mini-project competition. It was my introduction to turning an idea into a working web application.',
    whatIGained:
      'Learned the fundamentals of web design and gained my first experience building a complete project.',
  },
  {
    id: 'technova-finalist',
    number: '04',
    kind: 'achievement',
    label: 'Achievement',
    title: 'TechNova Finalist',
    imageSrc: '/book/technova-finalist-preview.jpg',
    imageAlt: 'TSM-Technova 2026 National AI Innovation Challenge finalist certificate preview',
    achievementNote: 'Finalist — TSM-Technova 2026 National AI Innovation Challenge',
    pdfUrl: '/book/technova-finalist-certificate.pdf',
  },
];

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
