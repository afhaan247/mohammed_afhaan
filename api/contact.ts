/**
 * Vercel Serverless Function: POST /api/contact
 * ---------------------------------------------------------------------------
 * Delivers contact form submissions directly to Mohammed Afhaan via Resend's
 * REST API (no extra npm dependency required).
 *
 * Required server-side environment variables in Vercel:
 *   - RESEND_API_KEY       (your secret Resend API key)
 *   - RESEND_FROM_EMAIL    (sender on your verified custom domain, e.g.
 *                           "Portfolio Contact <contact@yourdomain.com>")
 * Optional:
 *   - CONTACT_TO_EMAIL     (defaults to mohammedafhaann@gmail.com)
 *
 * Privacy: Message contents, names, and emails are never logged or stored.
 */

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
}

const DEFAULT_TO_EMAIL = 'mohammedafhaann@gmail.com';
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
const MIN_NAME_LEN = 2;
const MAX_NAME_LEN = 120;
const MAX_EMAIL_LEN = 254;
const MIN_MESSAGE_LEN = 10;
const MAX_MESSAGE_LEN = 5000;

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseBody(raw: unknown): ContactPayload | null {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as ContactPayload;
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as ContactPayload)
        : null;
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = parseBody(req.body);
  if (!body) {
    return res.status(400).json({ error: 'Invalid request payload.' });
  }

  // Honeypot spam protection: silently pretend success if hidden field is populated.
  if (readString(body.website).length > 0) {
    return res.status(200).json({ ok: true });
  }

  const name = stripLineBreaks(readString(body.name));
  const email = readString(body.email);
  const message = readString(body.message);

  const fieldErrors: Record<string, string> = {};

  if (name.length < MIN_NAME_LEN) {
    fieldErrors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > MAX_NAME_LEN) {
    fieldErrors.name = `Please keep your name under ${MAX_NAME_LEN} characters.`;
  }

  if (
    !email ||
    email.length > MAX_EMAIL_LEN ||
    /[\r\n]/.test(email) ||
    !EMAIL_PATTERN.test(email)
  ) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (message.length < MIN_MESSAGE_LEN) {
    fieldErrors.message = 'Please write a short message (at least 10 characters).';
  } else if (message.length > MAX_MESSAGE_LEN) {
    fieldErrors.message = `Please keep your message under ${MAX_MESSAGE_LEN} characters.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({
      error: 'Please check the highlighted fields and try again.',
      fieldErrors,
    });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;

  if (!apiKey || !fromEmail) {
    return res.status(500).json({
      error: `Email delivery is not configured yet. Please email ${DEFAULT_TO_EMAIL} directly.`,
    });
  }

  const subject = `Portfolio inquiry from ${name}`.slice(0, 140);
  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const htmlBody = [
    '<div style="font-family: Georgia, serif; color: #590907; line-height: 1.6;">',
    '<h2 style="margin: 0 0 12px; font-size: 20px;">New portfolio message</h2>',
    `<p style="margin: 0 0 4px;"><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `<p style="margin: 0 0 16px;"><strong>Reply-To:</strong> ${escapeHtml(email)}</p>`,
    '<div style="padding: 14px 16px; border-left: 3px solid #B66A50; background: #E8D2B5; white-space: pre-wrap;">',
    escapeHtml(message),
    '</div>',
    '</div>',
  ].join('\n');

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendResponse.ok) {
      return res.status(502).json({
        error: `Could not deliver your message right now. Please try again or email ${DEFAULT_TO_EMAIL} directly.`,
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({
      error: `Could not reach the email service right now. Please try again or email ${DEFAULT_TO_EMAIL} directly.`,
    });
  }
}
