import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';

export const NotFoundPage: React.FC = () => {
  return (
    <section className="section" aria-labelledby="not-found-heading">
      <div className="container container--narrow" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <span className="eyebrow">404 · Page not found</span>
        <h1 id="not-found-heading" className="page-title">
          This route isn&rsquo;t in the <em>index</em>.
        </h1>
        <p style={{ fontSize: 'var(--text-lg)', lineHeight: 'var(--leading-relaxed)' }}>
          The page you requested may have moved or the URL might contain a typo.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          <Link to="/" className="btn btn--primary">
            <ArrowLeftIcon size={15} />
            <span>Back to Home</span>
          </Link>
          <Link to="/projects" className="btn btn--secondary">
            <span>Browse Projects</span>
            <ArrowRightIcon size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
};
