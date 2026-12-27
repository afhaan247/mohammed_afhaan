import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  matchAssistantResponse,
  SUGGESTED_QUESTIONS,
  WELCOME_MESSAGE,
  type AssistantLink,
  type AssistantResponse,
} from '../data/assistantIntents';
import { ArrowUpRightIcon, CloseIcon, MessageSquareIcon, SendIcon } from './Icons';
import './PortfolioAssistant.css';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  links?: AssistantLink[];
}

const createWelcome = (id: number): ChatMessage => ({
  id,
  sender: 'assistant',
  text: WELCOME_MESSAGE.text,
  links: WELCOME_MESSAGE.links,
});

const REPLY_DELAY_MS = 2000;
const MOBILE_QUERY = '(max-width: 520px)';
const OBSTRUCTING_SELECTOR =
  'main .btn, main input, main textarea, main select, main .work-frame, footer a, footer button';

interface ViewportBounds {
  top: number;
  height: number;
}

export const PortfolioAssistant: React.FC = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isTucked, setIsTucked] = useState(false);
  const [mobileBounds, setMobileBounds] = useState<ViewportBounds | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcome(1)]);

  const nextIdRef = useRef(2);
  const replyTimerRef = useRef<number | null>(null);
  const restoreFocusRef = useRef(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);

  const closePanel = (restoreFocus: boolean) => {
    restoreFocusRef.current = restoreFocus;
    setOpen(false);
  };

  // Clear pending reply timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Restore focus to launcher after it becomes visible again on close
  useEffect(() => {
    if (!open && restoreFocusRef.current) {
      restoreFocusRef.current = false;
      window.requestAnimationFrame(() => {
        toggleRef.current?.focus();
      });
    }
  }, [open]);

  // Keep mobile launcher clear of interactive controls, media frames, and active form inputs
  useEffect(() => {
    if (open) {
      setIsTucked(false);
      return;
    }

    const mq = window.matchMedia(MOBILE_QUERY);
    let rafId: number | null = null;

    const evaluateOverlap = () => {
      rafId = null;
      if (!mq.matches) {
        setIsTucked(false);
        return;
      }

      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        !rootRef.current?.contains(active) &&
        active.matches('input, textarea, select')
      ) {
        setIsTucked(true);
        return;
      }

      // Compute the resting bottom-right launcher hit box (44x44 + safe margin)
      const margin = 8;
      const fabRight = window.innerWidth - 10;
      const fabBottom = window.innerHeight - 10;
      const fabLeft = fabRight - 44;
      const fabTop = fabBottom - 44;

      const targets = document.querySelectorAll<HTMLElement>(OBSTRUCTING_SELECTOR);
      let overlaps = false;
      for (const el of targets) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (
          rect.right + margin > fabLeft &&
          rect.left - margin < fabRight &&
          rect.bottom + margin > fabTop &&
          rect.top - margin < fabBottom
        ) {
          overlaps = true;
          break;
        }
      }
      setIsTucked(overlaps);
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(evaluateOverlap);
      }
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('focusin', schedule);
    document.addEventListener('focusout', schedule);
    mq.addEventListener('change', schedule);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('focusin', schedule);
      document.removeEventListener('focusout', schedule);
      mq.removeEventListener('change', schedule);
    };
  }, [open, location.pathname, location.hash]);

  // Fit open mobile panel within visualViewport so soft keyboard never hides header or input
  useEffect(() => {
    if (!open) {
      setMobileBounds(null);
      return;
    }

    const mq = window.matchMedia(MOBILE_QUERY);
    const vv = window.visualViewport;

    const syncViewport = () => {
      if (!mq.matches || !vv) {
        setMobileBounds(null);
        return;
      }
      setMobileBounds({
        top: Math.max(0, Math.round(vv.offsetTop)),
        height: Math.round(vv.height),
      });
    };

    syncViewport();
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    mq.addEventListener('change', syncViewport);

    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      mq.removeEventListener('change', syncViewport);
    };
  }, [open]);

  // Focus input when opening and restore focus to button on Escape
  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePanel(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Keep latest reply or typing indicator visible in the compact thread
  useEffect(() => {
    if (!open || !threadRef.current) return;
    threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages, isThinking, open]);

  const askQuestion = (rawText: string) => {
    if (isThinking) return;
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply: AssistantResponse = matchAssistantResponse(trimmed);
    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    replyTimerRef.current = window.setTimeout(() => {
      const botMsg: ChatMessage = {
        id: nextIdRef.current++,
        sender: 'assistant',
        text: reply.text,
        links: reply.links,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsThinking(false);
      replyTimerRef.current = null;
    }, REPLY_DELAY_MS);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestion(input);
  };

  const rootStyle: React.CSSProperties | undefined =
    open && mobileBounds
      ? {
          top: `${mobileBounds.top}px`,
          height: `${mobileBounds.height}px`,
          bottom: 'auto',
        }
      : undefined;

  return (
    <div
      ref={rootRef}
      className={`pa-root${open ? ' pa-root--open' : ''}`}
      style={rootStyle}
    >
      {open && (
        <section
          id="portfolio-assistant-panel"
          className="pa-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Portfolio assistant"
        >
          <header className="pa-header surface-burgundy">
            <div className="pa-header__copy">
              <span className="pa-header__eyebrow">Portfolio Assistant</span>
            </div>
            <button
              type="button"
              className="pa-close-btn"
              aria-label="Close portfolio assistant"
              onClick={() => closePanel(true)}
            >
              <CloseIcon size={16} />
            </button>
          </header>

          <div
            ref={threadRef}
            className="pa-thread"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`pa-msg pa-msg--${msg.sender}`}
              >
                <p className="pa-msg__text">{msg.text}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="pa-msg__links">
                    {msg.links.map((link) =>
                      link.external ? (
                        <a
                          key={`${msg.id}-${link.to}-${link.label}`}
                          href={link.to}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="pa-link-chip"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRightIcon size={11} />
                        </a>
                      ) : (
                        <Link
                          key={`${msg.id}-${link.to}-${link.label}`}
                          to={link.to}
                          className="pa-link-chip"
                          onClick={() => setOpen(false)}
                        >
                          <span>{link.label}</span>
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="pa-msg pa-msg--assistant pa-msg--typing">
                <span className="sr-only">Composing a reply…</span>
                <span className="pa-typing" aria-hidden="true">
                  <span className="pa-typing__dot" />
                  <span className="pa-typing__dot" />
                  <span className="pa-typing__dot" />
                </span>
              </div>
            )}
          </div>

          <div className="pa-suggestions" aria-label="Suggested questions">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="pa-chip"
                disabled={isThinking}
                onClick={() => askQuestion(question)}
              >
                {question}
              </button>
            ))}
          </div>

          <form className="pa-form" onSubmit={handleSubmit}>
            <label htmlFor="pa-input" className="sr-only">
              Ask about Mohammed’s portfolio
            </label>
            <input
              ref={inputRef}
              id="pa-input"
              type="text"
              className="pa-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects, skills…"
              autoComplete="off"
              maxLength={240}
              readOnly={isThinking}
              aria-busy={isThinking}
            />
            <button
              type="submit"
              className="pa-send-btn"
              aria-label="Send question"
              disabled={isThinking || input.trim().length === 0}
            >
              <SendIcon size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        className={`pa-fab${!open && isTucked ? ' pa-fab--tucked' : ''}`}
        aria-expanded={open}
        aria-controls="portfolio-assistant-panel"
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-hidden={!open && isTucked ? true : undefined}
        tabIndex={!open && isTucked ? -1 : undefined}
        onClick={() => {
          if (open) {
            closePanel(true);
          } else {
            setOpen(true);
          }
        }}
      >
        {open ? <CloseIcon size={18} /> : <MessageSquareIcon size={18} />}
        <span className="pa-fab__label">{open ? 'Close' : 'Assistant'}</span>
      </button>
    </div>
  );
};
