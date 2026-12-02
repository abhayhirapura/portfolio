import { useState } from 'react';
import { Bot, Send, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal, SectionHeading } from '../components/ui/primitives';
import { cn } from '../lib/cn';

const SUGGESTIONS = [
  'What roles is Abhay targeting?',
  'Which project uses Gemini?',
  'Summarise the internship experience.',
  'What is the education and CGPA?',
  'How can I contact Abhay?',
];

export default function Assistant() {
  const { faqs, personal } = useSiteContent();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('idle');
  const [mode, setMode] = useState('ai');

  const ask = async (text) => {
    const q = (text ?? question).trim();
    if (!q || status === 'loading') return;
    setQuestion('');
    setMessages((current) => [...current, { role: 'user', text: q }]);
    setStatus('loading');
    try {
      const data = await api.ask(q);
      if (!data?.answer) throw new Error('No answer');
      setMessages((current) => [...current, { role: 'assistant', text: data.answer, grounded: data.grounded }]);
      setStatus('idle');
      setMode('ai');
    } catch (error) {
      setStatus('error');
      setMode('fallback');
      setMessages((current) => [
        ...current,
        {
          role: 'error',
          text:
            error?.status === 503
              ? 'The AI assistant is not configured on this deployment. The verified FAQ below is the static alternative.'
              : 'The AI assistant is temporarily unavailable. The verified FAQ below is the static alternative.',
        },
      ]);
    }
  };

  return (
    <section id="assistant" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="08 — Ask my portfolio"
              title={<>Ask APSR.</>}
              lead={`A grounded assistant for ${personal.name}. It answers recruiter questions from verified portfolio content and cannot invent achievements, reveal secrets or run commands.`}
            />
            <div className="mt-6 space-y-3">
              {[
                { Icon: Sparkles, title: 'Grounded answers', text: 'Responses use only the public portfolio record: education, skills, experience, projects and contact details.' },
                { Icon: MessageSquare, title: 'Honest fallback', text: 'If no AI key is configured, the static FAQ is shown and clearly labelled — never presented as AI.' },
              ].map(({ Icon, title, text }) => (
                <div key={title} className="flex gap-3 rounded-xl border border-line/10 bg-panel2/40 p-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-sm font-medium text-ink">{title}</p>
                    <p className="mt-1 text-[12px] leading-5 text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <div className="overflow-hidden rounded-2xl border border-line/15 bg-panel/60">
                <div className="flex items-center justify-between border-b border-line/10 px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Ask APSR</p>
                      <p className="text-[10px] text-faint">
                        {mode === 'ai' ? 'AI assistant · grounded in portfolio content' : 'Static FAQ fallback · not AI'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.16em]',
                      mode === 'ai' ? 'border-good/30 text-good' : 'border-accent/30 text-accent',
                    )}
                  >
                    {mode === 'ai' ? 'Assistant' : 'FAQ'}
                  </span>
                </div>

                <div className="max-h-[360px] min-h-[220px] space-y-3 overflow-y-auto p-5">
                  {messages.length === 0 ? (
                    <div className="rounded-xl bg-panel2/60 p-4 text-sm leading-6 text-muted">
                      Ask about Abhay’s education, skills, internship, projects or availability. Every answer stays grounded in the verified portfolio record.
                    </div>
                  ) : null}

                  {messages.map((message, index) => (
                    <div key={`${message.role}-${index}`} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                      <div
                        className={cn(
                          'max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-2.5 text-[13px] leading-6',
                          message.role === 'user' && 'bg-ink text-bg',
                          message.role === 'assistant' && 'border border-line/10 bg-panel2/70 text-muted',
                          message.role === 'error' && 'border border-accent/25 bg-accent/5 text-muted',
                        )}
                      >
                        {message.role === 'error' ? (
                          <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-accent">
                            <AlertCircle className="h-3.5 w-3.5" /> Fallback
                          </span>
                        ) : null}
                        {message.text}
                      </div>
                    </div>
                  ))}

                  {status === 'loading' ? (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-1.5 rounded-xl border border-line/10 bg-panel2/70 px-4 py-3">
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent"
                            style={{ animationDelay: `${dot * 160}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="border-t border-line/10 p-4">
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => ask(suggestion)}
                        className="rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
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
                    <label htmlFor="assistant-question" className="sr-only">Ask a question</label>
                    <input
                      id="assistant-question"
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      placeholder="Ask about education, projects, skills…"
                      maxLength={500}
                      className="field"
                      disabled={status === 'loading'}
                    />
                    <button type="submit" className="btn-accent shrink-0 px-4" disabled={status === 'loading' || !question.trim()}>
                      <Send className="h-4 w-4" />
                      <span className="sr-only">Send question</span>
                    </button>
                  </form>
                  <p className="mt-2 text-[10px] text-faint">
                    Requests are rate limited. Never send confidential information.
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="mt-4 rounded-2xl border border-line/10 bg-panel2/40 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-faint">Verified FAQ · static alternative</p>
              <div className="mt-3 divide-y divide-line/10">
                {faqs.map((faq) => (
                  <details key={faq.q} className="group py-2.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-medium text-ink">
                      {faq.q}
                      <span className="text-faint transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[12px] leading-6 text-muted">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
