import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowLeft, Check, FileText, Inbox, Loader2, Lock, LogOut, Mail,
  Pencil, Plus, RefreshCw, Save, Settings, Trash2, Upload, FolderKanban,
  ShieldCheck, Eye, EyeOff, Reply, Send,
} from 'lucide-react';
import { api } from '../lib/api';
import { useSiteContent } from '../context/SiteContentContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { cn } from '../lib/cn';
import { Monogram } from '../components/ui/primitives';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: Activity },
  { id: 'messages', label: 'Messages', Icon: Inbox },
  { id: 'projects', label: 'Projects', Icon: FolderKanban },
  { id: 'content', label: 'Content', Icon: Pencil },
  { id: 'media', label: 'Resume & media', Icon: FileText },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

function Notice({ tone = 'neutral', children }) {
  const styles = {
    neutral: 'border-line/15 bg-panel2/60 text-muted',
    good: 'border-good/30 bg-good/5 text-muted',
    warn: 'border-accent/30 bg-accent/5 text-muted',
    error: 'border-red-500/30 bg-red-500/5 text-muted',
  };
  return <div className={cn('rounded-xl border p-3 text-[12px] leading-6', styles[tone])}>{children}</div>;
}

function Login({ onSuccess, offline }) {
  const { personal } = useSiteContent();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setStatus('loading');
    setError('');
    try {
      await api.admin.login(email, password);
      setStatus('idle');
      onSuccess();
    } catch (err) {
      setStatus('error');
      setError(err?.status === 401 ? 'Invalid email or password.' : err?.message || 'Login failed. The backend may be unavailable.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-5 py-24">
      <div className="rounded-2xl border border-line/15 bg-panel/70 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Monogram size={40} />
          <div>
            <p className="text-sm font-semibold text-ink">Studio admin</p>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-faint">{personal.name}</p>
          </div>
        </div>
        <h1 className="display mt-6 text-2xl text-ink">Sign in to manage the studio.</h1>
        <p className="mt-2 text-[12px] leading-5 text-muted">
          No public registration. The first admin is created with a documented server setup command.
        </p>

        {offline ? (
          <div className="mt-4">
            <Notice tone="warn">
              The API at <code className="font-mono">/api</code> is not reachable from this environment. Set
              <code className="font-mono"> VITE_API_URL</code> and start the backend, or deploy it to Render.
            </Notice>
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-5 space-y-3">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-[11px] font-medium text-muted">Email</label>
            <input id="admin-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" autoComplete="username" />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-[11px] font-medium text-muted">Password</label>
            <div className="relative">
              <input
                id="admin-password"
                type={show ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-11"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-faint hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <button type="submit" disabled={status === 'loading'} className="btn-accent w-full">
            {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {status === 'loading' ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link to="/" className="mt-4 inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
          <ArrowLeft className="h-3 w-3" /> Return to portfolio
        </Link>
      </div>
    </div>
  );
}

function Overview({ data, loading, onRefresh }) {
  if (loading) return <LoadingBlock label="Loading analytics…" />;
  if (!data) return <Notice tone="warn">Analytics could not be loaded. The backend may be unavailable or the database is not connected.</Notice>;

  const metrics = [
    { label: 'Page views', value: data.totals?.pageViews ?? 0 },
    { label: 'Project views', value: data.totals?.projectViews ?? 0 },
    { label: 'Resume downloads', value: data.totals?.resumeDownloads ?? 0 },
    { label: 'Messages', value: data.totals?.messages ?? 0 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">Anonymous events stored in MongoDB. No fabricated metrics.</p>
        <button type="button" onClick={onRefresh} className="btn-quiet text-xs"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-line/10 bg-panel/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-faint">{metric.label}</p>
            <p className="mt-2 font-display text-3xl text-ink">{metric.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line/10 bg-panel/60 p-5">
          <h3 className="text-sm font-semibold text-ink">Popular projects</h3>
          {data.popularProjects?.length ? (
            <ul className="mt-3 space-y-2">
              {data.popularProjects.map((row) => (
                <li key={row._id} className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted">{row._id}</span>
                  <span className="text-ink">{row.count} views</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-xs text-faint">No project views recorded yet.</p>}
        </div>
        <div className="rounded-2xl border border-line/10 bg-panel/60 p-5">
          <h3 className="text-sm font-semibold text-ink">Event breakdown</h3>
          {data.breakdown?.length ? (
            <ul className="mt-3 space-y-2">
              {data.breakdown.map((row) => (
                <li key={row._id} className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted">{row._id}</span>
                  <span className="text-ink">{row.count}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-xs text-faint">No events recorded yet.</p>}
        </div>
      </div>
      <Notice>
        Analytics records are anonymised. The dashboard only reports stored events; empty values are shown as zero
        rather than replaced with invented data.
      </Notice>
    </div>
  );
}

function LoadingBlock({ label }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line/10 bg-panel2/50 p-4 text-xs text-muted">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

function MessagesPanel() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      if (query.trim()) params.set('q', query.trim());
      const data = await api.admin.messages(`?${params.toString()}`);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err?.message || 'Could not load messages.');
    } finally {
      setLoading(false);
    }
  }, [filter, query]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const update = async (id, payload) => {
    setBusyId(id);
    try {
      await api.admin.updateMessage(id, payload);
      await load();
    } catch (err) {
      setError(err?.message || 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this message permanently? This cannot be undone.')) return;
    setBusyId(id);
    try {
      await api.admin.deleteMessage(id);
      await load();
    } catch (err) {
      setError(err?.message || 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const retry = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await api.admin.retryNotification(id);
      await load();
    } catch (err) {
      setError(err?.message || 'Notification retry failed.');
    } finally {
      setBusyId(null);
    }
  };

  const sendReply = async (message) => {
    if (replyBody.trim().length < 2) {
      setReplyError('Write a reply before sending.');
      return;
    }
    setBusyId(message._id);
    setReplyError('');
    try {
      await api.admin.replyToMessage(message._id, replyBody.trim());
      setReplyOpenId(null);
      setReplyBody('');
      await load();
    } catch (err) {
      setReplyError(err?.message || 'Reply could not be delivered. The attempt is recorded.');
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {['all', 'unread', 'archived'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[11px] font-medium capitalize',
                filter === option ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line/15 text-muted',
              )}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search messages…" className="field h-9 py-1.5 text-xs" />
          <button type="button" onClick={load} className="btn-quiet text-xs"><RefreshCw className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}
      {loading ? <LoadingBlock label="Loading messages…" /> : null}
      {!loading && messages.length === 0 ? <Notice>No messages match this view.</Notice> : null}

      <div className="space-y-3">
        {messages.map((message) => (
          <article key={message._id} className={cn('rounded-2xl border bg-panel/60 p-4', message.read ? 'border-line/10' : 'border-accent/25')}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{message.subject}</p>
                  {!message.read ? <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent">Unread</span> : null}
                  {message.archived ? <span className="rounded-full bg-panel2 px-2 py-0.5 text-[9px] uppercase tracking-wide text-faint">Archived</span> : null}
                  {message.notification?.status === 'failed' ? <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[9px] uppercase tracking-wide text-red-400">Email failed</span> : null}
                  {message.notification?.status === 'skipped' ? <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[9px] uppercase tracking-wide text-accent">Email skipped</span> : null}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {message.fullName} · <a href={`mailto:${message.email}`} className="hover:text-ink">{message.email}</a>
                  {message.company ? ` · ${message.company}` : ''}
                </p>
                <p className="text-[10px] text-faint">{new Date(message.createdAt).toLocaleString()}{message.reason ? ` · ${message.reason}` : ''}</p>
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setReplyOpenId(replyOpenId === message._id ? null : message._id);
                    setReplyBody('');
                    setReplyError('');
                  }}
                  disabled={busyId === message._id}
                  className="icon-btn h-8 w-8"
                  aria-label="Reply by email"
                  title="Reply by email"
                >
                  <Reply className="h-3.5 w-3.5" />
                </button>
                {['failed', 'skipped'].includes(message.notification?.status) ? (
                  <button type="button" onClick={() => retry(message._id)} disabled={busyId === message._id} className="icon-btn h-8 w-8" aria-label="Retry email notification" title="Retry email notification">
                    <RefreshCw className={cn('h-3.5 w-3.5', busyId === message._id && 'animate-spin')} />
                  </button>
                ) : null}
                <button type="button" onClick={() => update(message._id, { read: !message.read })} disabled={busyId === message._id} className="icon-btn h-8 w-8" aria-label={message.read ? 'Mark unread' : 'Mark read'} title={message.read ? 'Mark unread' : 'Mark read'}>
                  <Mail className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => update(message._id, { archived: !message.archived })} disabled={busyId === message._id} className="icon-btn h-8 w-8" aria-label={message.archived ? 'Unarchive' : 'Archive'} title={message.archived ? 'Unarchive' : 'Archive'}>
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => remove(message._id)} disabled={busyId === message._id} className="icon-btn h-8 w-8 hover:border-red-500/40 hover:text-red-400" aria-label="Delete message" title="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap rounded-xl bg-panel2/50 p-3 text-[12px] leading-6 text-muted">{message.message}</p>
            {message.notification?.status === 'failed' ? (
              <p className="mt-2 text-[10px] text-red-400">Notification error: {message.notification.error || 'unknown'} — message is preserved.</p>
            ) : null}
            {message.notification?.status === 'skipped' ? (
              <p className="mt-2 text-[10px] text-faint">Email delivery is not configured in this environment. Retrying keeps the message stored.</p>
            ) : null}
            {message.replies?.length ? (
              <div className="mt-2 space-y-1.5">
                {message.replies.map((reply, replyIndex) => (
                  <p key={`${message._id}-reply-${replyIndex}`} className="rounded-lg border border-line/10 bg-panel2/40 px-3 py-2 text-[11px] text-muted">
                    <span className={cn('font-semibold', reply.status === 'sent' ? 'text-good' : 'text-red-400')}>{reply.status === 'sent' ? 'Reply sent' : 'Reply failed'}</span>
                    {' · '}{new Date(reply.sentAt).toLocaleString()} — {reply.body}
                  </p>
                ))}
              </div>
            ) : null}
            {replyOpenId === message._id ? (
              <div className="mt-3 rounded-xl border border-accent/25 bg-accent/5 p-3">
                <label htmlFor={`reply-${message._id}`} className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                  Reply to {message.fullName}
                </label>
                <textarea
                  id={`reply-${message._id}`}
                  value={replyBody}
                  onChange={(event) => setReplyBody(event.target.value)}
                  rows={4}
                  maxLength={4000}
                  placeholder="Write a concise reply…"
                  className="field mt-2 resize-y text-[12px]"
                />
                {replyError ? <p className="mt-1 text-[11px] text-red-400">{replyError}</p> : null}
                <div className="mt-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setReplyOpenId(null)} className="btn-quiet text-xs">Cancel</button>
                  <button type="button" onClick={() => sendReply(message)} disabled={busyId === message._id} className="btn-accent text-xs">
                    {busyId === message._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Send reply
                  </button>
                </div>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function ProjectsPanel() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [newProject, setNewProject] = useState(null);
  const [newImage, setNewImage] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.admin.projects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err?.message || 'Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const setField = (id, field, value) => {
    setDrafts((current) => ({ ...current, [id]: { ...(current[id] || {}), [field]: value } }));
  };

  const setNewField = (field, value) => setNewProject((current) => ({ ...current, [field]: value }));

  const listValue = (value) => (Array.isArray(value) ? value : String(value || '').split('\n')).map((item) => item.trim()).filter(Boolean);

  const normalise = (draft, project = {}) => ({
    slug: draft.slug ?? project.slug ?? '',
    name: draft.name ?? project.name ?? '',
    category: draft.category ?? project.category ?? 'Web application',
    status: draft.status ?? project.status ?? 'In Development',
    year: draft.year ?? project.year ?? '',
    tagline: draft.tagline ?? project.tagline ?? '',
    description: draft.description ?? project.description ?? '',
    longDescription: draft.longDescription ?? project.longDescription ?? '',
    tech: String(draft.tech ?? (project.tech || []).join(', ')).split(',').map((item) => item.trim()).filter(Boolean),
    liveUrl: draft.liveUrl ?? project.liveUrl ?? '',
    githubUrl: draft.githubUrl ?? project.githubUrl ?? '',
    order: Number(draft.order ?? project.order ?? 0),
    featured: draft.featured ?? Boolean(project.featured),
    published: draft.published ?? project.published !== false,
    accent: draft.accent ?? project.accent ?? 'amber',
    implemented: listValue(draft.implemented ?? project.implemented),
    planned: listValue(draft.planned ?? project.planned),
    problem: draft.problem ?? project.problem ?? '',
    solution: draft.solution ?? project.solution ?? '',
    architecture: listValue(draft.architecture ?? project.architecture),
    contribution: draft.contribution ?? project.contribution ?? '',
    challenges: listValue(draft.challenges ?? project.challenges),
    limitations: listValue(draft.limitations ?? project.limitations),
    future: listValue(draft.future ?? project.future),
    statusNote: draft.statusNote ?? project.statusNote ?? '',
  });

  const save = async (project) => {
    const draft = drafts[project._id] || {};
    setSaving(project._id);
    setError(''); setNotice('');
    try {
      await api.admin.updateProject(project._id, normalise(draft, project));
      setDrafts((current) => ({ ...current, [project._id]: {} }));
      setNotice(`${project.name} saved.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Save failed.');
    } finally {
      setSaving(null);
    }
  };

  const create = async (event) => {
    event.preventDefault();
    setSaving('new'); setError(''); setNotice('');
    try {
      const data = await api.admin.createProject(normalise(newProject || {}));
      if (newImage) await api.admin.uploadProjectImage(data.project._id, newImage);
      setNewProject(null);
      setNewImage(null);
      setNotice(`${data.project.name} added.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Could not create project.');
    } finally { setSaving(null); }
  };

  const remove = async (project) => {
    if (!window.confirm(`Delete ${project.name}? This removes it from the portfolio and cannot be undone.`)) return;
    setSaving(project._id); setError(''); setNotice('');
    try {
      await api.admin.deleteProject(project._id);
      setNotice(`${project.name} deleted.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Could not delete project.');
    } finally { setSaving(null); }
  };

  const upload = async (project, file) => {
    if (!file) return;
    setSaving(project._id);
    try {
      await api.admin.uploadProjectImage(project._id, file);
      await load();
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <LoadingBlock label="Loading projects…" />;

  return (
    <div className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}
      {notice ? <Notice tone="good">{notice}</Notice> : null}
      <Notice>
        Projects are stored in MongoDB and published automatically when visible. URLs are validated server-side; uploaded images use the configured durable media storage.
      </Notice>
      <div className="flex justify-end">
        <button type="button" onClick={() => setNewProject({})} className="btn-accent text-xs"><Plus className="h-3.5 w-3.5" /> Add new project</button>
      </div>
      {newProject ? (
        <ProjectEditor title="New project" value={newProject} setValue={setNewField} setImage={setNewImage} onSubmit={create} onCancel={() => { setNewProject(null); setNewImage(null); }} busy={saving === 'new'} />
      ) : null}
      {projects.map((project) => {
        const draft = drafts[project._id] || {};
        return (
          <article key={project._id} className="rounded-2xl border border-line/10 bg-panel/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink">{project.name}</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-faint">{project.slug} · order {project.order} · {project.published === false ? 'hidden' : 'public'}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => save(project)} disabled={saving === project._id} className="btn-quiet text-xs">
                  {saving === project._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save
                </button>
                <button type="button" onClick={() => remove(project)} disabled={saving === project._id} className="icon-btn h-8 w-8 hover:border-red-500/40 hover:text-red-400" aria-label={`Delete ${project.name}`} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block text-[11px] text-muted">Slug <span className="text-faint">(URL identity)</span><input value={draft.slug ?? project.slug} onChange={(e) => setField(project._id, 'slug', e.target.value)} className="field mt-1" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
              <label className="block text-[11px] text-muted">Title<input value={draft.name ?? project.name} onChange={(e) => setField(project._id, 'name', e.target.value)} className="field mt-1" /></label>
              <label className="block text-[11px] text-muted">Category<input value={draft.category ?? project.category} onChange={(e) => setField(project._id, 'category', e.target.value)} className="field mt-1" /></label>
              <label className="block text-[11px] text-muted">
                Status
                <select value={draft.status ?? project.status} onChange={(e) => setField(project._id, 'status', e.target.value)} className="field mt-1">
                  <option>Live</option>
                  <option>In Development</option>
                  <option>Completed</option>
                  <option>Archived</option>
                </select>
              </label>
              <label className="block text-[11px] text-muted">Year<input value={draft.year ?? project.year ?? ''} onChange={(e) => setField(project._id, 'year', e.target.value)} className="field mt-1" /></label>
              <label className="block text-[11px] text-muted">Display order<input type="number" min="0" max="100" value={draft.order ?? project.order ?? 0} onChange={(e) => setField(project._id, 'order', Number(e.target.value))} className="field mt-1" /></label>
              <label className="block text-[11px] text-muted">
                Live URL
                <input value={draft.liveUrl ?? project.liveUrl ?? ''} onChange={(e) => setField(project._id, 'liveUrl', e.target.value)} className="field mt-1" placeholder="https://" />
              </label>
              <label className="block text-[11px] text-muted">
                GitHub URL
                <input value={draft.githubUrl ?? project.githubUrl ?? ''} onChange={(e) => setField(project._id, 'githubUrl', e.target.value)} className="field mt-1" placeholder="https://github.com/" />
              </label>
              <label className="block text-[11px] text-muted">
                Replace screenshot
                <span className="mt-1 flex items-center gap-2">
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(project, e.target.files?.[0])} className="block w-full text-[11px] text-muted file:mr-2 file:rounded-full file:border-0 file:bg-panel2 file:px-3 file:py-1.5 file:text-[11px] file:text-ink" />
                </span>
              </label>
              <label className="block text-[11px] text-muted">Technologies<input value={draft.tech ?? (project.tech || []).join(', ')} onChange={(e) => setField(project._id, 'tech', e.target.value)} className="field mt-1" placeholder="React, Node.js, MongoDB" /></label>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={draft.featured ?? Boolean(project.featured)} onChange={(e) => setField(project._id, 'featured', e.target.checked)} /> Featured project</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={draft.published ?? project.published !== false} onChange={(e) => setField(project._id, 'published', e.target.checked)} /> Show on public portfolio</label>
            </div>
            <label className="mt-3 block text-[11px] text-muted">Tagline<input value={draft.tagline ?? project.tagline ?? ''} onChange={(e) => setField(project._id, 'tagline', e.target.value)} className="field mt-1" /></label>
            <label className="mt-3 block text-[11px] text-muted">
              Description
              <textarea
                value={draft.description ?? project.description}
                onChange={(e) => setField(project._id, 'description', e.target.value)}
                rows={2}
                className="field mt-1 resize-y text-xs"
              />
            </label>
          </article>
        );
      })}
    </div>
  );
}

function ProjectEditor({ title, value, setValue, setImage, onSubmit, onCancel, busy }) {
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-accent/25 bg-panel/60 p-4">
      <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-ink">{title}</h3><button type="button" onClick={onCancel} className="btn-quiet text-xs">Cancel</button></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-[11px] text-muted">Slug <span className="text-faint">(unique URL identity)</span><input required value={value.slug || ''} onChange={(e) => setValue('slug', e.target.value)} className="field mt-1" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="my-project" /></label>
        <label className="block text-[11px] text-muted">Title<input required value={value.name || ''} onChange={(e) => setValue('name', e.target.value)} className="field mt-1" /></label>
        <label className="block text-[11px] text-muted">Category<input value={value.category || ''} onChange={(e) => setValue('category', e.target.value)} className="field mt-1" /></label>
        <label className="block text-[11px] text-muted">Status<select value={value.status || 'In Development'} onChange={(e) => setValue('status', e.target.value)} className="field mt-1"><option>Live</option><option>In Development</option><option>Completed</option></select></label>
        <label className="block text-[11px] text-muted">GitHub URL<input value={value.githubUrl || ''} onChange={(e) => setValue('githubUrl', e.target.value)} className="field mt-1" placeholder="https://github.com/" /></label>
        <label className="block text-[11px] text-muted">Live website URL<input value={value.liveUrl || ''} onChange={(e) => setValue('liveUrl', e.target.value)} className="field mt-1" placeholder="https://" /></label>
        <label className="block text-[11px] text-muted">Technologies<input value={value.tech || ''} onChange={(e) => setValue('tech', e.target.value)} className="field mt-1" placeholder="React, Node.js, MongoDB" /></label>
        <label className="block text-[11px] text-muted">Display order<input type="number" min="0" max="100" value={value.order ?? 0} onChange={(e) => setValue('order', Number(e.target.value))} className="field mt-1" /></label>
        <label className="block text-[11px] text-muted">Year<input value={value.year || ''} onChange={(e) => setValue('year', e.target.value)} className="field mt-1" /></label>
        <label className="block text-[11px] text-muted">Accent<select value={value.accent || 'amber'} onChange={(e) => setValue('accent', e.target.value)} className="field mt-1"><option>amber</option><option>violet</option><option>emerald</option><option>sky</option></select></label>
        <label className="block text-[11px] text-muted">Project image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setImage(e.target.files?.[0] || null)} className="mt-1 block w-full text-[11px] text-muted file:mr-2 file:rounded-full file:border-0 file:bg-panel2 file:px-3 file:py-1.5 file:text-[11px] file:text-ink" /></label>
      </div>
      <label className="mt-3 block text-[11px] text-muted">Tagline<input value={value.tagline || ''} onChange={(e) => setValue('tagline', e.target.value)} className="field mt-1" /></label>
      <label className="mt-3 block text-[11px] text-muted">Description<textarea required rows={3} value={value.description || ''} onChange={(e) => setValue('description', e.target.value)} className="field mt-1 resize-y text-xs" /></label>
      <label className="mt-3 block text-[11px] text-muted">Long case-study description<textarea rows={3} value={value.longDescription || ''} onChange={(e) => setValue('longDescription', e.target.value)} className="field mt-1 resize-y text-xs" /></label>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {[
          ['problem', 'Problem'], ['solution', 'Solution'], ['contribution', 'Contribution'], ['statusNote', 'Status note'],
        ].map(([field, label]) => <label key={field} className="block text-[11px] text-muted">{label}<textarea rows={3} value={value[field] || ''} onChange={(e) => setValue(field, e.target.value)} className="field mt-1 resize-y text-xs" /></label>)}
      </div>
      {[
        ['implemented', 'Implemented features'], ['planned', 'Planned features'], ['architecture', 'Architecture'],
        ['challenges', 'Challenges'], ['limitations', 'Limitations'], ['future', 'Future work'],
      ].map(([field, label]) => <label key={field} className="mt-3 block text-[11px] text-muted">{label} <span className="text-faint">(one item per line)</span><textarea rows={2} value={Array.isArray(value[field]) ? value[field].join('\n') : value[field] || ''} onChange={(e) => setValue(field, e.target.value)} className="field mt-1 resize-y text-xs" /></label>)}
      <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted"><label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(value.featured)} onChange={(e) => setValue('featured', e.target.checked)} /> Featured project</label><label className="inline-flex items-center gap-2"><input type="checkbox" checked={value.published !== false} onChange={(e) => setValue('published', e.target.checked)} /> Show on public portfolio</label></div>
      <button type="submit" disabled={busy} className="btn-accent mt-4 text-xs">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Create project</button>
    </form>
  );
}

function ContentPanel() {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPortfolio()
      .then((data) => {
        const personal = data?.content?.personal || {};
        setForm({
          name: personal.name || '',
          designation: personal.designation || '',
          summary: personal.summary || '',
          availability: personal.availability || '',
        });
      })
      .catch((err) => setError(err?.message || 'Could not load content.'))
      .finally(() => setLoading(false));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setSaved(false);
    try {
      await api.admin.updateContent({ personal: form });
      setSaved(true);
    } catch (err) {
      setError(err?.message || 'Save failed.');
    }
  };

  if (loading) return <LoadingBlock label="Loading content…" />;

  return (
    <form onSubmit={save} className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}
      {saved ? <Notice tone="good">Saved. Public portfolio content refreshes from the database.</Notice> : null}
      <Notice>Only the fields below are edited here. Other content is managed safely through the versioned seed data.</Notice>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-[11px] text-muted">Full name
          <input value={form?.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field mt-1" />
        </label>
        <label className="block text-[11px] text-muted">Designation
          <input value={form?.designation || ''} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="field mt-1" />
        </label>
      </div>
      <label className="block text-[11px] text-muted">Availability
        <input value={form?.availability || ''} onChange={(e) => setForm({ ...form, availability: e.target.value })} className="field mt-1" />
      </label>
      <label className="block text-[11px] text-muted">Professional summary
        <textarea value={form?.summary || ''} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={5} className="field mt-1 resize-y" />
      </label>
      <button type="submit" className="btn-accent text-xs"><Save className="h-3.5 w-3.5" /> Save content</button>
    </form>
  );
}

function MediaPanel() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const upload = async (event) => {
    event.preventDefault();
    if (!file) return;
    setStatus('loading');
    setError('');
    try {
      const data = await api.admin.uploadResume(file);
      setResult(data);
      setStatus('done');
    } catch (err) {
      setError(err?.message || 'Upload failed.');
      setStatus('error');
    }
  };

  return (
    <div className="space-y-4">
      <Notice>
        Upload the updated resume PDF. Durable storage must be configured in production — Render’s temporary
        filesystem is not used for persistent media.
      </Notice>
      <form onSubmit={upload} className="rounded-2xl border border-line/10 bg-panel/60 p-5">
        <label className="block text-[11px] text-muted">Resume PDF
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-2 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-panel2 file:px-4 file:py-2 file:text-xs file:text-ink" />
        </label>
        {error ? <div className="mt-3"><Notice tone="error">{error}</Notice></div> : null}
        {result?.url ? <div className="mt-3"><Notice tone="good">Uploaded: <span className="font-mono">{result.url}</span></Notice></div> : null}
        <button type="submit" disabled={!file || status === 'loading'} className="btn-accent mt-4 text-xs">
          {status === 'loading' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload resume
        </button>
      </form>
    </div>
  );
}

function SettingsPanel({ onLogout }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      await api.admin.changePassword(currentPassword, newPassword);
      setStatus('done');
      setMessage('Password updated. Other sessions have been signed out; this browser stays signed in.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setStatus('error');
      setMessage(err?.message || 'Password change failed.');
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="max-w-md space-y-3 rounded-2xl border border-line/10 bg-panel/60 p-5">
        <h3 className="text-sm font-semibold text-ink">Change password</h3>
        <label className="block text-[11px] text-muted">Current password
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="field mt-1" autoComplete="current-password" />
        </label>
        <label className="block text-[11px] text-muted">New password (min 10 characters)
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={10} className="field mt-1" autoComplete="new-password" />
        </label>
        {message ? <Notice tone={status === 'error' ? 'error' : 'good'}>{message}</Notice> : null}
        <button type="submit" disabled={status === 'loading'} className="btn-accent text-xs">
          {status === 'loading' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />} Update password
        </button>
      </form>
      <div className="rounded-2xl border border-line/10 bg-panel/60 p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink"><ShieldCheck className="h-4 w-4 text-good" /> Session</h3>
        <p className="mt-1 text-xs text-muted">Signing out clears the HttpOnly authentication cookie.</p>
        <button type="button" onClick={onLogout} className="btn-quiet mt-3 text-xs"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
      </div>
    </div>
  );
}

export default function Admin() {
  const { personal } = useSiteContent();
  useDocumentMeta(`Studio Admin — ${personal.name}`, 'Private portfolio administration.');
  const [auth, setAuth] = useState('loading');
  const [tab, setTab] = useState('overview');
  const [admin, setAdmin] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    const existing = document.querySelector('meta[name="robots"]');
    const previous = existing?.getAttribute('content');
    const robots = existing || document.createElement('meta');
    if (!existing) {
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex,nofollow');
    return () => {
      if (!existing) robots.remove();
      else if (previous === null) robots.removeAttribute('content');
      else robots.setAttribute('content', previous);
    };
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const data = await api.admin.me();
      setAdmin(data.admin);
      setAuth('authed');
    } catch (err) {
      setAuth(err?.status === 401 ? 'anon' : 'offline');
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const data = await api.admin.analytics();
      setAnalytics(data);
    } catch {
      setAnalytics(null);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (auth === 'authed' && tab === 'overview') loadAnalytics();
  }, [auth, tab, loadAnalytics]);

  const logout = async () => {
    try {
      await api.admin.logout();
    } catch {
      /* cookie may already be gone */
    }
    setAdmin(null);
    setAuth('anon');
  };

  return (
    <div className="min-h-screen px-5 pb-16 pt-24 sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to portfolio
          </Link>
          {auth === 'authed' ? (
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <span className="flex h-2 w-2 rounded-full bg-good" /> {admin?.email}
              <button type="button" onClick={logout} className="btn-quiet ml-2 text-xs"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
            </div>
          ) : null}
        </div>

        {auth === 'loading' ? (
          <div className="mt-10"><LoadingBlock label="Checking session…" /></div>
        ) : auth === 'anon' || auth === 'offline' ? (
          <Login offline={auth === 'offline'} onSuccess={checkAuth} />
        ) : (
          <div className="mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-accent">Private dashboard</p>
                <h1 className="display mt-1 text-3xl text-ink">Studio control room</h1>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-faint">{personal.name}</p>
              </div>
              <p className="text-[11px] text-faint">No public registration · server-side authorization</p>
            </div>

            <div className="mt-4 flex gap-1.5 overflow-x-auto pb-2 no-scrollbar" role="tablist" aria-label="Admin sections">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-medium',
                    tab === id ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line/15 text-muted hover:text-ink',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {tab === 'overview' ? <Overview data={analytics} loading={analyticsLoading} onRefresh={loadAnalytics} /> : null}
              {tab === 'messages' ? <MessagesPanel /> : null}
              {tab === 'projects' ? <ProjectsPanel /> : null}
              {tab === 'content' ? <ContentPanel /> : null}
              {tab === 'media' ? <MediaPanel /> : null}
              {tab === 'settings' ? <SettingsPanel onLogout={logout} /> : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
