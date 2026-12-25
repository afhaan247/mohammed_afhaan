import React from 'react';
import { Link } from 'react-router-dom';
import type { ProjectCaseStudy } from '../data/portfolio';
import { ArrowRightIcon, ArrowUpRightIcon } from './Icons';
import { SystemDiagram } from './SystemDiagram';
import './ProjectCard.css';

interface ProjectCardProps {
  project: ProjectCaseStudy;
  diagramTheme?: 'burgundy' | 'sage' | 'cream';
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  diagramTheme = 'burgundy',
}) => {
  return (
    <article className="project-card">
      <Link
        to={`/projects/${project.slug}`}
        className="project-card__media"
        aria-label={`Open case study: ${project.title}`}
        tabIndex={-1}
      >
        <SystemDiagram variant={project.diagramVariant} theme={diagramTheme} />
      </Link>

      <div className="project-card__body">
        <div className="project-card__meta">
          <span className="project-card__category">{project.category}</span>
          <span>
            {project.number} · {project.year}
          </span>
        </div>

        <h3 className="project-card__title">
          <Link to={`/projects/${project.slug}`} className="project-card__title-link">
            {project.title}
          </Link>
        </h3>

        <p className="project-card__summary">{project.summary}</p>

        {project.isPlaceholder && (
          <div>
            <span className="placeholder-pill">Project details to add</span>
          </div>
        )}

        <ul className="project-card__tools" aria-label="Tools and technologies">
          {project.tools.map((tool) => (
            <li key={tool} className="project-card__tool">
              {tool}
            </li>
          ))}
        </ul>

        <div className="project-card__footer">
          <Link to={`/projects/${project.slug}`} className="project-card__cta">
            <span>Read case study</span>
            <ArrowRightIcon size={15} />
          </Link>

          {project.links.repo ? (
            <a
              href={project.links.repo}
              target="_blank"
              rel="noreferrer noopener"
              className="link-editorial"
            >
              <span>Code</span>
              <ArrowUpRightIcon size={14} />
            </a>
          ) : (
            <span className="project-card__ext-note">Repo link to add</span>
          )}
        </div>
      </div>
    </article>
  );
};
