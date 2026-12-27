import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { PROFILE } from '../data/portfolio';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BrandMarkIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  FileTextIcon,
  MenuIcon,
} from './Icons';
import { PortfolioAssistant } from './PortfolioAssistant';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About', end: false },
  { to: '/tools', label: 'Tools', end: false },
  { to: '/projects', label: 'Work', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuAnchorRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  // Close mobile menu and scroll to target hash or top on route navigation
  useEffect(() => {
    setMenuOpen(false);
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);

  // Close dropdown with Escape key and return focus to toggle button
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Close dropdown when tapping or clicking outside the menu anchor
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        menuAnchorRef.current &&
        target instanceof Node &&
        !menuAnchorRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand-link" aria-label={`${PROFILE.name} — Home`}>
            <BrandMarkIcon size={30} />
            <span className="brand-link__text">
              <span>{PROFILE.name}</span>
              <span className="brand-link__role">{PROFILE.role}</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mobile-menu-anchor" ref={menuAnchorRef}>
            <button
              ref={menuBtnRef}
              type="button"
              className="mobile-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>

            {menuOpen && (
              <nav
                id="mobile-navigation-menu"
                className="mobile-dropdown surface-burgundy"
                aria-label="Mobile navigation"
              >
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `mobile-dropdown__link${
                        isActive ? ' mobile-dropdown__link--active' : ''
                      }`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="site-main" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer surface-burgundy">
        <div className="container">
          <div className="site-footer__grid">
            <div className="site-footer__lead">
              <h2 className="site-footer__heading">
                Open to full-time <em>AI/ML</em> &amp; <em>Full-Stack</em> opportunities.
              </h2>
              <div className="site-footer__copy-row">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="site-footer__email"
                  aria-label={`Send email to ${PROFILE.email}`}
                >
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  className="site-footer__copy-btn"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                >
                  {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  <span>{copied ? 'Copied' : 'Copy email'}</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="site-footer__col-title">Navigation</h3>
              <ul className="site-footer__list">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="site-footer__link">
                      <ArrowRightIcon size={14} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
                {PROFILE.resumeUrl && (
                  <li>
                    <a
                      href={PROFILE.resumeUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="site-footer__link"
                    >
                      <FileTextIcon size={14} />
                      <span>Résumé (PDF)</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="site-footer__col-title">Profiles</h3>
              <ul className="site-footer__list">
                {PROFILE.socials.map((social) =>
                  social.url ? (
                    <li key={social.id}>
                      <a
                        href={social.url}
                        className="site-footer__link"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>
              {PROFILE.name} · {PROFILE.role} · {PROFILE.location}
            </span>
            <span>B.Tech IT, Anna University (2024–2028)</span>
          </div>
        </div>
      </footer>

      <PortfolioAssistant />
    </>
  );
};
