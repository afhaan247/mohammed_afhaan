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

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

function validateFields(name: string, email: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (trimmedName.length > 120) {
    errors.name = 'Please keep your name under 120 characters.';
  }

  if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please write a short message (at least 10 characters).';
  } else if (trimmedMessage.length > 5000) {
    errors.message = 'Please keep your message under 5,000 characters.';
  }

  return errors;
}

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  // Hidden honeypot field for basic spam protection
  const [website, setWebsite] = useState('');
  const [copied, setCopied] = useState(false);

  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const isSending = submitState === 'sending';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitState === 'error' || submitState === 'success') {
      setSubmitState('idle');
      setStatusMessage(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;

    const errors = validateFields(name, senderEmail, message);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitState('error');
      setStatusMessage('Please fix the highlighted fields before sending.');
      return;
    }

    setFieldErrors({});
    setSubmitState('sending');
    setStatusMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: senderEmail.trim(),
          message: message.trim(),
          website,
        }),
      });

      let payload: { ok?: boolean; error?: string; fieldErrors?: FieldErrors } | null = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSubmitState('error');
        setStatusMessage(
          payload?.error ||
            `Could not send your message right now. Please try again or email ${PROFILE.email} directly.`
        );
        return;
      }

      setName('');
      setSenderEmail('');
      setMessage('');
      setWebsite('');
      setSubmitState('success');
      setStatusMessage(
        'Your message has been sent. I’ll reply to your email as soon as I can.'
      );
    } catch {
      setSubmitState('error');
      setStatusMessage(
        `Network error while sending your message. Please check your connection or email ${PROFILE.email} directly.`
      );
    }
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
              ? `${PROFILE.availabilityNote}. Send a message using the form below or connect through my profiles.`
              : 'Send a message using the form below or connect through my profiles.'}
          </p>
        </div>
      </section>

      <section className="section" aria-label="Contact details and message form">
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

          <form
            className="contact-form surface-sage"
            onSubmit={handleSubmit}
            noValidate
          >
            <h2 className="contact-form__title">Send a message</h2>
            <p className="contact-form__note">
              Messages are delivered directly to my inbox through an email service
              and are not stored on this site or used for tracking.
            </p>

            {/* Hidden honeypot field to filter automated spam */}
            <div className="form-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-name" className="form-field__label">
                Your name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                disabled={isSending}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                className={`form-field__input${fieldErrors.name ? ' form-field__input--invalid' : ''}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError('name');
                }}
                placeholder="Your name"
              />
              {fieldErrors.name && (
                <p id="contact-name-error" className="form-field__error" role="alert">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-email" className="form-field__label">
                Your email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                disabled={isSending}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                className={`form-field__input${fieldErrors.email ? ' form-field__input--invalid' : ''}`}
                value={senderEmail}
                onChange={(e) => {
                  setSenderEmail(e.target.value);
                  clearFieldError('email');
                }}
                placeholder="you@company.com"
              />
              {fieldErrors.email && (
                <p id="contact-email-error" className="form-field__error" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-message" className="form-field__label">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={5000}
                disabled={isSending}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                className={`form-field__textarea${fieldErrors.message ? ' form-field__input--invalid' : ''}`}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  clearFieldError('message');
                }}
                placeholder="Tell me about the AI/ML or Full-Stack role, team, or project."
              />
              {fieldErrors.message && (
                <p id="contact-message-error" className="form-field__error" role="alert">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSending}
              aria-busy={isSending}
            >
              {submitState === 'success' ? <CheckIcon size={16} /> : <MailIcon size={16} />}
              <span>{isSending ? 'Sending…' : 'Send message'}</span>
            </button>

            {statusMessage && (
              <div
                className={`form-status${
                  submitState === 'error'
                    ? ' form-status--error'
                    : submitState === 'success'
                      ? ' form-status--success'
                      : ''
                }`}
                role={submitState === 'error' ? 'alert' : 'status'}
                aria-live="polite"
              >
                {statusMessage}
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
};
