import React, { useState } from 'react';
import { PROFILE } from '../data/portfolio';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  FileTextIcon,
  MailIcon,
} from '../components/Icons';
import './ContactPage.css';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio inquiry from ${name.trim() || 'a visitor'}`
    );
    const body = encodeURIComponent(
      `${message.trim()}\n\n—\nFrom: ${name.trim()}\nReply to: ${senderEmail.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setStatusNote(
      `Opened your email client with a draft to ${PROFILE.email}.`
    );
  };

  return (
    <>
      <section className="page-hero" aria-labelledby="contact-heading">
        <div className="container page-hero__inner animate-rise">
          <span className="eyebrow">Contact</span>
          <h1 id="contact-heading" className="page-title">
            Let&rsquo;s build something <em>practical &amp; impactful</em>.
          </h1>
          <p className="page-hero__lead">
            {PROFILE.availabilityNote
              ? `${PROFILE.availabilityNote}. Reach out directly by email or connect through the profiles below.`
              : 'Reach out directly by email or connect through the profiles below.'}
          </p>
        </div>
      </section>

      <section className="section" aria-label="Contact details and email draft form">
        <div className="container contact-grid">
          <aside className="contact-card surface-burgundy">
            <div className="contact-card__section">
              <span className="contact-card__label">Direct email</span>
              <a href={`mailto:${PROFILE.email}`} className="contact-card__email">
                {PROFILE.email}
              </a>
              <div className="hero__actions" style={{ paddingTop: '0.25rem' }}>
                <button
                  type="button"
                  className="btn btn--on-burgundy"
                  onClick={handleCopy}
                >
                  {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                  <span>{copied ? 'Email copied' : 'Copy email'}</span>
                </button>
              </div>
            </div>

            <div className="contact-card__section">
              <span className="contact-card__label">Location</span>
              <span>{PROFILE.location}</span>
            </div>

            {PROFILE.resumeUrl && (
              <div className="contact-card__section">
                <span className="contact-card__label">Résumé</span>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="about-profile-link"
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileTextIcon size={15} />
                    <span>Download Résumé (PDF)</span>
                  </span>
                  <ArrowUpRightIcon size={15} />
                </a>
              </div>
            )}

            <div className="contact-card__section">
              <span className="contact-card__label">Profiles</span>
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
            </div>
          </aside>

          <form className="contact-form surface-sage" onSubmit={handleSubmit}>
            <h2 className="contact-form__title">Draft an email</h2>
            <p className="contact-form__note">
              This static site does not store submissions or use third-party tracking.
              Submitting opens a pre-filled draft in your email client.
            </p>

            <div className="form-field">
              <label htmlFor="contact-name" className="form-field__label">
                Your name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                className="form-field__input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-email" className="form-field__label">
                Your email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                className="form-field__input"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-message" className="form-field__label">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                className="form-field__textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the AI/ML or Full-Stack role, team, or project."
              />
            </div>

            <button type="submit" className="btn btn--primary">
              <MailIcon size={16} />
              <span>Open email draft</span>
            </button>

            {statusNote && (
              <div className="form-status" role="status" aria-live="polite">
                {statusNote}
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
};
