import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, Send, Sparkles, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useSiteContent } from '../../context/SiteContentContext';
import { useFocusTrap } from '../../lib/useFocusTrap';
import { Monogram } from '../ui/primitives';
import { cn } from '../../lib/cn';

const SUGGESTIONS = [
  'Which project uses Gemini?',
  'What roles is Abhay targeting?',
  'Summarise the internship experience.',
  'What is the education and CGPA?',
];

export default function FloatingAssistant() {
  const { personal, faqs } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('idle');
  const [mode, setMode] = useState('ai');
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const panelRef = useFocusTrap(open, { onEscape: () => setOpen(false), initialFocus: inputRef });

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, status]);

  const ask = async (text) => {
    const q = (text ?? question).trim();
    if (!q || status === 'loading') return;
    setQuestion('');
    setMessages((current) => [...current, { role: 'user', text: q }]);
    setStatus('loading');
    try {
      const data = await api.ask(q);
      if (!data?.answer) throw new Error('No answer');
      setMessages((current) => [...current, { role: 'assistant', text: data.answer }]);
      setMode('ai');
      setStatus('idle');
    } catch (error) {
      setMode('fallback');
      setStatus('error');
      setMessages((current) => [
        ...current,
        {
          role: 'error',
          text:
            error?.status === 503
              ? 'The AI key is not configured here. These verified answers are the honest fallback.'
              : 'The assistant is temporarily unavailable. These verified answers are the honest fallback.',
        },
      ]);
    }
  };

  return (
    <>
      <div data-print-hide className="fixed bottom-5 right-5 z-[120] sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2 rounded-full border border-accent/30 bg-bg/90 p-1.5 pr-2 text-ink shadow-soft backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/55 sm:pr-3"
          aria-label="Open Ask APSR assistant"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(145deg,rgb(var(--c-accent)),rgb(var(--c-accent)/0.72))] text-[#1a1206] shadow-[0_8px_24px_-10px_rgb(var(--c-accent)/0.9)]">
            <span className="absolute inset-0 rounded-full border border-white/20" />
            <Sparkles className="relative h-4 w-4" />
          </span>
          <span className="hidden text-[11px] font-semibold tracking-wide sm:block">Ask APSR</span>
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[125] flex items-end justify-end bg-black/25 p-4 backdrop-blur-[2px] sm:items-end sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
            data-print-hide
          >
            <motion.section
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Ask APSR assistant"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex max-h-[min(680px,calc(100vh-2rem))] w-full max-w-[390px] flex-col overflow-hidden rounded-[1.5rem] border border-line/15 bg-bg shadow-soft"
            >
              <header className="flex items-center gap-3 border-b border-line/10 bg-panel/60 px-4 py-3.5">
                <Monogram size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">Ask APSR</p>
                  <p className="truncate text-[9px] uppercase tracking-[0.2em] text-faint">{personal.name}</p>
                </div>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.14em]',
                    mode === 'ai' ? 'border-good/30 text-good' : 'border-accent/30 text-accent',
                  )}
                >
                  {mode === 'ai' ? 'Grounded' : 'FAQ'}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="icon-btn h-8 w-8 shrink-0"
                  aria-label="Close assistant"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </header>

              <div ref={scrollRef} className="min-h-[240px] flex-1 space-y-3 overflow-y-auto p-4">
                {messages.length === 0 ? (
                  <div className="rounded-2xl border border-line/10 bg-panel2/50 p-4 text-[12px] leading-6 text-muted">
                    Ask about projects, skills, experience, education or availability. Answers stay grounded in
                    the verified portfolio record.
                  </div>
                ) : null}

                {messages.map((message, index) => (
                  <div key={`${message.role}-${index}`} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                    <div
                      className={cn(
                        'max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[12px] leading-6',
                        message.role === 'user' && 'rounded-br-md bg-ink text-bg',
                        message.role === 'assistant' && 'rounded-bl-md border border-line/10 bg-panel2/70 text-muted',
                        message.role === 'error' && 'rounded-bl-md border border-accent/25 bg-accent/5 text-muted',
                      )}
                    >
                      {message.role === 'error' ? (
                        <span className="mb-1 flex items-center gap-1.5 text-[10px] font-medium text-accent">
                          <AlertCircle className="h-3 w-3" /> Honest fallback
                        </span>
                      ) : null}
                      {message.text}
                    </div>
                  </div>
                ))}

                {status === 'loading' ? (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1.5 rounded-2xl border border-line/10 bg-panel2/70 px-3.5 py-3">
                      {[0, 1, 2].map((dot) => (
                        <span key={dot} className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" style={{ animationDelay: `${dot * 150}ms` }} />
                      ))}
                    </div>
                  </div>
                ) : null}

                {mode === 'fallback' ? (
                  <div className="rounded-2xl border border-line/10 bg-panel2/40 p-3">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-faint">Verified FAQ</p>
                    <div className="mt-2 space-y-2">
                      {faqs.slice(0, 3).map((faq) => (
                        <details key={faq.q} className="group">
                          <summary className="cursor-pointer list-none text-[11px] font-medium leading-5 text-ink">
                            {faq.q}
                          </summary>
                          <p className="mt-1 text-[11px] leading-5 text-muted">{faq.a}</p>
                        </details>
                      ))}
                    </div>
                    <a href="/#assistant" className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-accent">
                      Open the full assistant <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-line/10 p-3.5">
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => ask(suggestion)}
                      className="rounded-full border border-line/15 px-2.5 py-1 text-[9px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    ask();
                  }}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="floating-assistant-question" className="sr-only">Ask a question</label>
                  <input
                    ref={inputRef}
                    id="floating-assistant-question"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Ask about projects, skills…"
                    maxLength={500}
                    className="field h-10 py-2 text-xs"
                    disabled={status === 'loading'}
                  />
                  <button type="submit" className="btn-accent h-10 shrink-0 px-3" disabled={status === 'loading' || !question.trim()}>
                    <Send className="h-3.5 w-3.5" />
                    <span className="sr-only">Send question</span>
                  </button>
                </form>
                <p className="mt-2 text-[9px] text-faint">Grounded in verified content · rate limited</p>
              </div>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
