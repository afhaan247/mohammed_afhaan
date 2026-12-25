import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PROFILE,
  type PortfolioBookEntry,
} from '../data/portfolio';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from './Icons';
import './PortfolioBook.css';

interface PortfolioBookProps {
  entries: PortfolioBookEntry[];
}

interface FolioPage {
  id: string;
  runningLabel: string;
  ariaTitle: string;
  render: (jumpToEntry: (entryId: string) => void) => React.ReactNode;
}

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"]';
const SWIPE_THRESHOLD_PX = 56;
const DRAG_MAX_TILT_DEG = 10;

function useIsMobileBook(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 860 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isMobile;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}

export const PortfolioBook: React.FC<PortfolioBookProps> = ({ entries }) => {
  const isMobile = useIsMobileBook();
  const reducedMotion = usePrefersReducedMotion();
  const githubProfile = PROFILE.socials.find((s) => s.id === 'github');
  const projectCount = entries.filter((e) => e.kind === 'project').length;
  const achievementCount = entries.filter((e) => e.kind === 'achievement').length;

  // Build ordered folio pages purely from verified portfolio data (zero invented items)
  const pages = useMemo<FolioPage[]>(() => {
    const built: FolioPage[] = [];

    // Page 01: Folio cover / Contents leaf
    built.push({
      id: 'folio-contents',
      runningLabel: 'Contents',
      ariaTitle: 'Folio contents',
      render: (jumpToEntry) => (
        <>
          <div className="book-badge-row">
            <span className="book-tag">Work &amp; Achievements Folio</span>
          </div>
          <h2 className="book-title">
            Selected <em>work</em> &amp; verified record.
          </h2>
          <p className="book-prose">
            An editorial edition collecting documented projects and verified
            achievements by {PROFILE.name}. Only real, supported entries are
            bound into these pages.
          </p>

          <dl className="book-meta-list" aria-label="Folio summary">
            <div className="book-meta-item">
              <dt className="book-meta-item__label">Verified achievements</dt>
              <dd className="book-meta-item__value">
                {achievementCount} {achievementCount === 1 ? 'entry' : 'entries'}
              </dd>
            </div>
            <div className="book-meta-item">
              <dt className="book-meta-item__label">Published projects</dt>
              <dd className="book-meta-item__value">
                {projectCount > 0
                  ? `${projectCount} ${projectCount === 1 ? 'project' : 'projects'}`
                  : 'Coming soon'}
              </dd>
            </div>
          </dl>

          {entries.length > 0 && (
            <ol className="book-toc" aria-label="Table of contents">
              {entries.map((entry, idx) => (
                <li key={entry.id} className="book-toc__row">
                  <span className="book-toc__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="book-toc__btn"
                    onClick={() => jumpToEntry(entry.id)}
                  >
                    {entry.title}
                  </button>
                  <span className="book-toc__meta">
                    {entry.category} · {entry.year}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </>
      ),
    });

    // Real verified entries (one featured per page)
    entries.forEach((entry, idx) => {
      const entryNumber = String(idx + 1).padStart(2, '0');
      const kindLabel = entry.kind === 'project' ? 'Project' : 'Achievement';
      built.push({
        id: entry.id,
        runningLabel: `${kindLabel} ${entryNumber}`,
        ariaTitle: `${kindLabel} ${entryNumber}: ${entry.title}`,
        render: () => (
          <>
            <div className="book-badge-row">
              <span className="book-tag">{entry.category}</span>
              <span className="book-year">{entry.year}</span>
            </div>

            <h2 className="book-title">{entry.title}</h2>
            <p className="book-prose">{entry.summary}</p>

            {(entry.role || (entry.tools && entry.tools.length > 0)) && (
              <dl className="book-meta-list">
                {entry.role && (
                  <div className="book-meta-item">
                    <dt className="book-meta-item__label">Role</dt>
                    <dd className="book-meta-item__value">{entry.role}</dd>
                  </div>
                )}
                {entry.tools && entry.tools.length > 0 && (
                  <div className="book-meta-item">
                    <dt className="book-meta-item__label">Tools</dt>
                    <dd>
                      <ul className="book-tools">
                        {entry.tools.map((tool) => (
                          <li key={tool} className="book-tool-chip">
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {entry.outcome && (
              <div className="book-callout">
                <span className="book-callout__label">
                  {entry.kind === 'project'
                    ? 'Verified outcome'
                    : 'Verified achievement'}
                </span>
                <p className="book-callout__text">{entry.outcome}</p>
              </div>
            )}

            {entry.links && (
              <div className="book-actions">
                {entry.links.caseStudy && (
                  <Link to={entry.links.caseStudy} className="btn btn--primary">
                    <span>Read case study</span>
                    <ArrowRightIcon size={15} />
                  </Link>
                )}
                {entry.links.repo && (
                  <a
                    href={entry.links.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn--secondary"
                  >
                    <span>Repository</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                )}
                {entry.links.demo && (
                  <a
                    href={entry.links.demo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn--secondary"
                  >
                    <span>Live demo</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                )}
                {entry.links.writeup && (
                  <a
                    href={entry.links.writeup}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={
                      entry.links.caseStudy ? 'btn btn--secondary' : 'btn btn--primary'
                    }
                  >
                    <span>{entry.linkLabel ?? 'Write-up'}</span>
                    <ArrowUpRightIcon size={14} />
                  </a>
                )}
              </div>
            )}
          </>
        ),
      });
    });

    // Honest in-theme empty / upcoming projects leaf (shown automatically while PROJECTS is empty)
    if (projectCount === 0) {
      built.push({
        id: 'coming-soon',
        runningLabel: 'Upcoming Chapter',
        ariaTitle: 'Projects and achievements coming soon',
        render: () => (
          <>
            <div className="book-badge-row">
              <span className="book-tag">Archive · Updating</span>
            </div>
            <h2 className="book-title">
              Projects and achievements <em>coming soon</em>
            </h2>
            <p className="book-prose">
              Real AI/ML and full-stack project case studies are being prepared
              and will be added directly to this publication. No fictional
              samples or placeholder metrics are shown.
            </p>
            <div className="book-actions">
              {githubProfile?.url && (
                <a
                  href={githubProfile.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--primary"
                >
                  <span>Browse GitHub</span>
                  <ArrowUpRightIcon size={15} />
                </a>
              )}
              <Link to="/contact" className="btn btn--secondary">
                <span>Get in touch</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </>
        ),
      });

      built.push({
        id: 'colophon-schema',
        runningLabel: 'Edition Notes',
        ariaTitle: 'Fields prepared for future entries',
        render: () => (
          <>
            <div className="book-badge-row">
              <span className="book-tag">Ready to Publish</span>
            </div>
            <h3 className="book-subtitle">
              Structured for future verified entries
            </h3>
            <p className="book-prose">
              Each new project or achievement added to{' '}
              <code>src/data/portfolio.ts</code> automatically binds into its
              own page in this book with support for:
            </p>
            <ul className="book-fields-grid" aria-label="Supported entry fields">
              <li>Title &amp; year</li>
              <li>Category</li>
              <li>Short summary</li>
              <li>Role &amp; tools</li>
              <li>Optional repo / demo / write-up links</li>
              <li>Optional verified outcome details</li>
            </ul>
            <div className="book-callout">
              <span className="book-callout__label">Editorial standard</span>
              <p className="book-callout__text">
                Verified facts only. Empty optional links and outcomes stay
                hidden automatically until supplied.
              </p>
            </div>
          </>
        ),
      });
    }

    // Guarantee even page count for clean 2-page desktop spreads
    if (built.length % 2 === 1) {
      built.push({
        id: 'colophon-end',
        runningLabel: 'Colophon',
        ariaTitle: 'End of folio',
        render: () => (
          <>
            <div className="book-badge-row">
              <span className="book-tag">End of Folio</span>
            </div>
            <h3 className="book-subtitle">Thank you for reading</h3>
            <p className="book-prose">
              More documented projects and verified milestones will appear here
              as they are completed and published.
            </p>
            <div className="book-actions">
              <Link to="/about" className="btn btn--secondary">
                <span>About {PROFILE.name}</span>
                <ArrowRightIcon size={15} />
              </Link>
              <Link to="/contact" className="btn btn--primary">
                <span>Get in touch</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </>
        ),
      });
    }

    return built;
  }, [entries, achievementCount, projectCount, githubProfile]);

  const totalSpreads = Math.ceil(pages.length / 2);
  const [pageIndex, setPageIndex] = useState(0); // mobile index (0..pages.length-1)
  const [spreadIndex, setSpreadIndex] = useState(0); // desktop index (0..totalSpreads-1)
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const didDragRef = useRef(false);
  const turnTimerRef = useRef<number | null>(null);

  const activeCount = isMobile ? pages.length : totalSpreads;
  const activeStep = isMobile ? pageIndex : spreadIndex;
  const canGoPrev = activeStep > 0;
  const canGoNext = activeStep < activeCount - 1;

  // Keep desktop spread & mobile page synchronized across viewport resizes
  const goToStep = (nextStep: number, dir: 'next' | 'prev') => {
    const clamped = Math.max(0, Math.min(nextStep, activeCount - 1));
    if (clamped === activeStep) return;

    if (isMobile) {
      setPageIndex(clamped);
      setSpreadIndex(Math.floor(clamped / 2));
    } else {
      setSpreadIndex(clamped);
      setPageIndex(clamped * 2);
    }

    if (!reducedMotion) {
      setTurnDir(dir);
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = window.setTimeout(() => setTurnDir(null), 380);
    }
  };

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current);
    };
  }, []);

  const handlePrev = () => goToStep(activeStep - 1, 'prev');
  const handleNext = () => goToStep(activeStep + 1, 'next');

  const jumpToEntry = (entryId: string) => {
    const targetPageIdx = pages.findIndex((p) => p.id === entryId);
    if (targetPageIdx === -1) return;
    if (isMobile) {
      goToStep(targetPageIdx, targetPageIdx > pageIndex ? 'next' : 'prev');
    } else {
      const targetSpread = Math.floor(targetPageIdx / 2);
      goToStep(targetSpread, targetSpread > spreadIndex ? 'next' : 'prev');
    }
  };

  // Keyboard navigation only when book region is focused
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  const isInteractiveTarget = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));

  // Mouse/trackpad drag & touch swipe (never hijacks clicks on links/buttons or vertical scroll)
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(event.target)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragStartRef.current = { x: event.clientX, y: event.clientY, active: true };
    didDragRef.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start || !start.active) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    // Ignore vertical scrolling gestures
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12 && !isDragging) {
      dragStartRef.current = null;
      return;
    }

    if (Math.abs(dx) > 10) {
      didDragRef.current = true;
      setIsDragging(true);
      setDragOffsetX(Math.max(-120, Math.min(120, dx)));
    }
  };

  const endDrag = (event?: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start && start.active && event) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0 && canGoNext) handleNext();
        else if (dx > 0 && canGoPrev) handlePrev();
      }
    }
    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  // Click left/right page edge to turn (never when clicking links, buttons, or selecting text)
  const handlePageClick = (side: 'left' | 'right', event: React.MouseEvent<HTMLElement>) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (isInteractiveTarget(event.target)) return;
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return;

    if (side === 'left' && canGoPrev) handlePrev();
    if (side === 'right' && canGoNext) handleNext();
  };

  const leftPage = isMobile ? pages[pageIndex] : pages[spreadIndex * 2];
  const rightPage = isMobile ? null : pages[spreadIndex * 2 + 1] ?? null;
  const leftNum = isMobile ? pageIndex + 1 : spreadIndex * 2 + 1;
  const rightNum = spreadIndex * 2 + 2;

  const dragTiltDeg =
    !reducedMotion && isDragging
      ? (dragOffsetX / 120) * DRAG_MAX_TILT_DEG
      : 0;
  const dragStyle =
    !reducedMotion && isDragging
      ? { transform: `perspective(1600px) rotateY(${dragTiltDeg.toFixed(2)}deg) translateX(${(dragOffsetX * 0.12).toFixed(1)}px)` }
      : undefined;

  const statusAnnouncement = isMobile
    ? `Page ${leftNum} of ${pages.length}: ${leftPage?.ariaTitle ?? ''}`
    : `Spread ${spreadIndex + 1} of ${totalSpreads}, pages ${leftNum} and ${rightNum}`;

  return (
    <div className="book-shell">
      <div
        className="book-viewport"
        tabIndex={0}
        role="region"
        aria-roledescription="interactive portfolio book"
        aria-label="Portfolio book of projects and achievements. Use Left and Right arrow keys to turn pages."
        onKeyDown={handleKeyDown}
      >
        <div
          className={`book-spread${isDragging ? ' book-spread--dragging' : ''}${
            turnDir === 'next' ? ' book-spread--turn-next' : ''
          }${turnDir === 'prev' ? ' book-spread--turn-prev' : ''}`}
          style={dragStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={() => endDrag()}
        >
          {/* Left Page (or single page on mobile) */}
          {leftPage && (
            <article
              className={`book-page book-page--left${
                !isMobile && canGoPrev ? ' book-page--turnable' : ''
              }`}
              onClick={isMobile ? undefined : (e) => handlePageClick('left', e)}
              aria-label={`Page ${leftNum}: ${leftPage.ariaTitle}`}
            >
              <header className="book-page__running">
                <span>Folio · {PROFILE.name}</span>
                <span>{leftPage.runningLabel}</span>
              </header>

              <div className="book-page__body">{leftPage.render(jumpToEntry)}</div>

              <footer className="book-page__footer">
                <span className="book-page__num">
                  {String(leftNum).padStart(2, '0')}
                </span>
                <span className="book-page__edge-cue">
                  {!isMobile && canGoPrev ? '← Click to turn back' : ''}
                </span>
              </footer>
            </article>
          )}

          {/* Subtle center stitched fold on desktop */}
          {!isMobile && (
            <div className="book-gutter" aria-hidden="true">
              <span className="book-stitch" />
              <span className="book-stitch" />
            </div>
          )}

          {/* Right Page on desktop */}
          {rightPage && (
            <article
              className={`book-page book-page--right${
                canGoNext ? ' book-page--turnable' : ''
              }`}
              onClick={(e) => handlePageClick('right', e)}
              aria-label={`Page ${rightNum}: ${rightPage.ariaTitle}`}
            >
              <header className="book-page__running">
                <span>{rightPage.runningLabel}</span>
                <span>{PROFILE.role}</span>
              </header>

              <div className="book-page__body">{rightPage.render(jumpToEntry)}</div>

              <footer className="book-page__footer">
                <span className="book-page__edge-cue">
                  {canGoNext ? 'Click to turn page →' : ''}
                </span>
                <span className="book-page__num">
                  {String(rightNum).padStart(2, '0')}
                </span>
              </footer>
            </article>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="book-controls surface-burgundy">
        <button
          type="button"
          className="book-nav-btn"
          onClick={handlePrev}
          disabled={!canGoPrev}
          aria-label={isMobile ? 'Previous page' : 'Previous spread'}
        >
          <ArrowLeftIcon size={14} />
          <span>Previous</span>
        </button>

        <div className="book-status">
          <span aria-live="polite" aria-atomic="true">
            {isMobile
              ? `Page ${leftNum} / ${pages.length}`
              : `Spread ${spreadIndex + 1} / ${totalSpreads} · pp. ${String(leftNum).padStart(2, '0')}–${String(rightNum).padStart(2, '0')}`}
          </span>
          <div className="book-pips" role="group" aria-label="Jump to page or spread">
            {Array.from({ length: activeCount }, (_, idx) => (
              <button
                key={idx}
                type="button"
                className={`book-pip${idx === activeStep ? ' book-pip--active' : ''}`}
                aria-label={
                  isMobile ? `Go to page ${idx + 1}` : `Go to spread ${idx + 1}`
                }
                aria-current={idx === activeStep ? 'page' : undefined}
                onClick={() => goToStep(idx, idx > activeStep ? 'next' : 'prev')}
              />
            ))}
          </div>
          <span className="sr-only">{statusAnnouncement}</span>
        </div>

        <button
          type="button"
          className="book-nav-btn"
          onClick={handleNext}
          disabled={!canGoNext}
          aria-label={isMobile ? 'Next page' : 'Next spread'}
        >
          <span>Next</span>
          <ArrowRightIcon size={14} />
        </button>
      </div>

      <p className="book-hint">
        Click a page, drag or swipe horizontally, or focus the book and use the
        Left / Right arrow keys.
      </p>
    </div>
  );
};
