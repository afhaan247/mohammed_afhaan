import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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

export const PortfolioAssistant: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcome(1)]);

  const nextIdRef = useRef(2);
  const replyTimerRef = useRef<number | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);

  // Clear pending reply timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Focus input when opening and restore focus to button on Escape
  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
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

  return (
    <div className="pa-root">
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
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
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
        className="pa-fab"
        aria-expanded={open}
        aria-controls="portfolio-assistant-panel"
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? <CloseIcon size={18} /> : <MessageSquareIcon size={18} />}
        <span className="pa-fab__label">{open ? 'Close' : 'Assistant'}</span>
      </button>
    </div>
  );
};
