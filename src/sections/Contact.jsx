import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Mail, MapPin, Phone, RotateCcw, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useSiteContent } from '../context/SiteContentContext';
import { CopyButton, Reveal, SectionHeading } from '../components/ui/primitives';
import { cn } from '../lib/cn';

const REASONS = [
  'Internship opportunity',
  'Full-time role',
  'Freelance / contract',
  'Collaboration',
  'General question',
];

const initialForm = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  company: '',
  reason: '',
  website: '',
};

function validate(form) {
  const errors = {};
  if (form.fullName.trim().length < 2) errors.fullName = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Please enter a valid email address.';
  if (form.subject.trim().length < 3) errors.subject = 'Please add a short subject.';
  if (form.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  if (form.message.length > 4000) errors.message = 'Message must be under 4000 characters.';
  return errors;
}

export default function Contact() {
  const { personal } = useSiteContent();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const lastSubmit = useRef(0);
  const [reference, setReference] = useState('');
  const [delivery, setDelivery] = useState('unknown');

  const errorsList = useMemo(() => Object.values(errors), [errors]);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return;
    const now = Date.now();
    if (now - lastSubmit.current < 15000) {
      setServerError('Please wait a few seconds before sending another message.');
      return;
    }
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus('submitting');
    setServerError('');
    try {
      const result = await api.submitContact({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        company: form.company.trim() || undefined,
        reason: form.reason || undefined,
        website: form.website,
      });
      lastSubmit.current = Date.now();
      setStatus('success');
      setDelivery(result?.notification?.status || 'unknown');
      setReference(result?.id ? String(result.id).slice(-8).toUpperCase() : '');
      setForm(initialForm);
      api.track({ type: 'contact_submitted' });
    } catch (error) {
      setStatus('error');
      setServerError(
        error?.message?.includes('rate')
          ? 'Too many messages from this network. Please try again later or email directly.'
          : 'The message could not be confirmed by the server. Nothing was marked as sent. You can retry or email directly.',
      );
    }
  };

  return (
    <section id="contact" className="relative border-t border-line/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 lamp-wash opacity-70" />
      <div className="shell relative">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="09 — Contact"
              title={<>Let’s build something useful.</>}
              lead="Internships, full-time roles, collaborations or a specific question — send a message that reaches a real inbox."
            />

            <div className="mt-7 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-line/10 bg-panel/60 p-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Email</p>
                  <a href={`mailto:${personal.email}`} className="mt-0.5 block truncate text-sm font-medium text-ink hover:text-accent">
                    {personal.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-line/10 bg-panel/60 p-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Phone</p>
                  <a href={personal.phoneHref} className="mt-0.5 block text-sm font-medium text-ink hover:text-accent">
                    {personal.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-line/10 bg-panel/60 p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Location</p>
                  <p className="mt-0.5 text-sm font-medium text-ink">{personal.location}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <CopyButton value={personal.email} label="Copy email" />
              <a href={`mailto:${personal.email}`} className="btn-quiet text-xs">
                <Mail className="h-3.5 w-3.5" /> Open mail app
              </a>
              <a href={personal.phoneHref} className="btn-quiet text-xs">
                <Phone className="h-3.5 w-3.5" /> Call
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <div className="rounded-2xl border border-line/15 bg-panel/60 p-5 sm:p-7">
                <AnimatePresence mode="wait">
                  {status === 'success' ? (
                    <motion.div
                      key="success"
                      role="status"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex min-h-[420px] flex-col items-start justify-center"
                    >
                      <span className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-full border',
                        delivery === 'sent' ? 'border-good/30 bg-good/10 text-good' : 'border-accent/30 bg-accent/10 text-accent',
                      )}>
                        {delivery === 'sent' ? <Check className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
                      </span>
                      <h3 className="mt-5 display text-2xl text-ink">
                        {delivery === 'sent' ? 'Message stored and delivered.' : 'Message stored.'}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                        {delivery === 'sent'
                          ? 'The server confirmed the message was saved and an email notification was accepted by the mail provider.'
                          : delivery === 'skipped'
                            ? 'The server saved your message. Email notifications are not configured in this environment, so the message is waiting in the admin inbox rather than being emailed.'
                            : 'The server saved your message, but email delivery could not be confirmed. It is waiting in the admin inbox; direct email is the safest fallback.'}
                        {reference ? <> Reference: <span className="font-mono text-ink">{reference}</span>.</> : null}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStatus('idle');
                            setReference('');
                            setDelivery('unknown');
                          }}
                          className="btn-quiet text-xs"
                        >
                          Send another message
                        </button>
                        <a href={`mailto:${personal.email}`} className="btn-ghost text-xs">
                          Email directly instead
                        </a>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onSubmit={submit}
                      noValidate
                      className="space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="fullName" className="mb-1.5 block text-[11px] font-medium text-muted">Full name *</label>
                          <input id="fullName" name="fullName" value={form.fullName} onChange={update} className="field" autoComplete="name" aria-invalid={Boolean(errors.fullName)} />
                          {errors.fullName ? <p className="mt-1 text-[11px] text-accent">{errors.fullName}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="email" className="mb-1.5 block text-[11px] font-medium text-muted">Email *</label>
                          <input id="email" name="email" type="email" value={form.email} onChange={update} className="field" autoComplete="email" aria-invalid={Boolean(errors.email)} />
                          {errors.email ? <p className="mt-1 text-[11px] text-accent">{errors.email}</p> : null}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="company" className="mb-1.5 block text-[11px] font-medium text-muted">Company (optional)</label>
                          <input id="company" name="company" value={form.company} onChange={update} className="field" autoComplete="organization" />
                        </div>
                        <div>
                          <label htmlFor="reason" className="mb-1.5 block text-[11px] font-medium text-muted">Reason (optional)</label>
                          <select id="reason" name="reason" value={form.reason} onChange={update} className="field">
                            <option value="">Select a reason</option>
                            {REASONS.map((reason) => (
                              <option key={reason} value={reason}>{reason}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="subject" className="mb-1.5 block text-[11px] font-medium text-muted">Subject *</label>
                        <input id="subject" name="subject" value={form.subject} onChange={update} className="field" aria-invalid={Boolean(errors.subject)} />
                        {errors.subject ? <p className="mt-1 text-[11px] text-accent">{errors.subject}</p> : null}
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label htmlFor="message" className="text-[11px] font-medium text-muted">Message *</label>
                          <span className={cn('text-[10px]', form.message.length > 3800 ? 'text-accent' : 'text-faint')}>{form.message.length}/4000</span>
                        </div>
                        <textarea id="message" name="message" rows={6} value={form.message} onChange={update} maxLength={4000} className="field resize-y" aria-invalid={Boolean(errors.message)} />
                        {errors.message ? <p className="mt-1 text-[11px] text-accent">{errors.message}</p> : null}
                      </div>

                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="website">Website</label>
                        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update} />
                      </div>

                      {serverError ? (
                        <div role="alert" className="rounded-xl border border-accent/25 bg-accent/5 p-3 text-[12px] leading-5 text-muted">
                          {serverError}
                          {status === 'error' ? (
                            <button type="button" onClick={submit} className="ml-2 inline-flex items-center gap-1 font-medium text-accent">
                              <RotateCcw className="h-3 w-3" /> Retry
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                      {errorsList.length ? (
                        <p className="text-[11px] text-accent">Please fix the highlighted fields before sending.</p>
                      ) : null}

                      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[10px] leading-4 text-faint">
                          Messages are stored securely and never exposed through a public API. Your email is used only to reply.
                        </p>
                        <button type="submit" disabled={status === 'submitting'} className="btn-accent shrink-0">
                          {status === 'submitting' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                          {status === 'submitting' ? 'Sending…' : 'Send message'}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
            <p className="mt-3 text-[10px] text-faint">
              If the backend is offline or email delivery is not configured, this form reports that exact state and offers direct email and phone alternatives.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
