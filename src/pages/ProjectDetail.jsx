import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, CircleDashed, ExternalLink,
  Github, Layers3, ShieldAlert, Wrench,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import ProjectVisual from '../components/projects/ProjectVisual';
import NotFound from './NotFound';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useAnalyticsPage } from '../hooks/useAnalytics';
import { api } from '../lib/api';
import { cn } from '../lib/cn';

const STATUS_STYLES = {
  Live: 'border-good/30 bg-good/10 text-good',
  'In Development': 'border-accent/30 bg-accent/10 text-accent',
};

function Block({ title, children, icon: Icon }) {
  return (
    <section className="border-t border-line/10 py-8 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-2">
        {Icon ? <Icon className="h-4 w-4 text-accent" /> : null}
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-faint">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { projects } = useSiteContent();
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];

  useDocumentMeta(
    project ? `${project.name} — ${project.category} | Abhay Pratap Singh Rajawat` : 'Project not found',
    project?.description,
  );
  useAnalyticsPage(project ? 'project_view' : 'page_view', project?.slug);

  if (!project) return <NotFound />;

  const next = projects[(index + 1) % projects.length];

  const trackLink = (kind) => api.track({ type: 'project_click', label: `${project.slug}:${kind}` });

  return (
    <article className="relative isolate overflow-hidden px-5 pb-20 pt-28 sm:px-8 lg:pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(60%_70%_at_72%_0%,rgb(var(--c-accent)/0.12),transparent_70%)]" />
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/#projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All projects
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">Case study {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
        </div>

        <header className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn('rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]', STATUS_STYLES[project.status] || 'border-line/15 text-muted')}>
                {project.status}
              </span>
              <span className="tag">{project.category}</span>
              <span className="text-[11px] text-faint">{project.year}</span>
            </div>
            <h1 className="display mt-4 text-balance text-4xl leading-[1.02] text-ink sm:text-6xl">{project.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{project.longDescription}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {project.liveUrl ? (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackLink('live')} className="btn-accent text-xs">
                  <ExternalLink className="h-3.5 w-3.5" /> Live demo
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/5 px-4 py-3 text-xs font-medium text-accent">
                  <CircleDashed className="h-3.5 w-3.5" /> In development · not deployed
                </span>
              )}
              {project.githubUrl ? (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackLink('github')} className="btn-ghost text-xs">
                  <Github className="h-3.5 w-3.5" /> Repository
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-line/15 px-4 py-3 text-xs text-faint">
                  No repository link provided
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="mt-8 rounded-2xl border border-line/15 bg-panel/50 p-3 shadow-soft">
          <ProjectVisual project={project} tall />
          <p className="px-2 pb-1 pt-3 text-[10px] text-faint">
            {project.screenshot
              ? 'Screenshot supplied by the project owner.'
              : 'No genuine screenshot has been supplied, so this project uses an identity card instead of a fabricated screenshot.'}
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Block title="Problem" icon={ShieldAlert}>
              <p className="text-[15px] leading-7 text-muted">{project.problem}</p>
            </Block>
            <Block title="Solution" icon={CheckCircle2}>
              <p className="text-[15px] leading-7 text-muted">{project.solution}</p>
            </Block>
            <Block title="Technical architecture" icon={Layers3}>
              <ol className="space-y-2.5">
                {project.architecture.map((entry, i) => (
                  <li key={entry} className="flex gap-3 rounded-xl border border-line/10 bg-panel2/40 px-4 py-3 text-[13px] leading-6 text-muted">
                    <span className="font-mono text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                    {entry}
                  </li>
                ))}
              </ol>
            </Block>
            <Block title="Features & implementation" icon={Wrench}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {project.implemented.map((feature) => (
                  <li key={feature} className="flex gap-2.5 rounded-xl border border-line/10 bg-panel/50 px-4 py-3 text-[13px] leading-6 text-muted">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-good" />
                    {feature}
                  </li>
                ))}
              </ul>
              {project.planned?.length ? (
                <div className="mt-4 rounded-xl border border-dashed border-accent/25 bg-accent/5 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">Planned — not yet implemented</p>
                  <ul className="mt-2 space-y-1.5">
                    {project.planned.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                        <CircleDashed className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Block>
            <Block title="My contribution">
              <p className="text-[15px] leading-7 text-muted">{project.contribution}</p>
            </Block>
            <Block title="Development challenges">
              <ul className="space-y-2">
                {project.challenges.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </Block>
            <Block title="Known limitations">
              <ul className="space-y-2">
                {project.limitations.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-faint" />
                    {item}
                  </li>
                ))}
              </ul>
            </Block>
            <Block title="Future improvements">
              <ul className="space-y-2">
                {project.future.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-line/10 bg-panel/60 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-faint">Stack</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tech.map((tech) => (
                    <span key={tech} className="tag">{tech}</span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line/10 bg-panel2/50 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-faint">Status note</p>
                <p className="mt-2 text-[12px] leading-6 text-muted">{project.statusNote}</p>
              </div>

              <div className="rounded-2xl border border-line/10 bg-panel/60 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-faint">Project links</p>
                <div className="mt-3 space-y-2 text-[12px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-faint">Live</span>
                    {project.liveUrl ? (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackLink('live')} className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent">
                        Visit <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : <span className="text-muted">Not deployed</span>}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-faint">Repository</span>
                    {project.githubUrl ? (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackLink('github')} className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent">
                        GitHub <Github className="h-3 w-3" />
                      </a>
                    ) : <span className="text-muted">Not provided</span>}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line/10 bg-panel2/40 p-6 shadow-[0_20px_60px_-50px_rgb(var(--c-accent)/0.5)] sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-faint">Next case study</p>
            <p className="mt-1 display text-2xl text-ink">{next.name}</p>
            <p className="text-xs text-muted">{next.category}</p>
          </div>
          <Link to={`/projects/${next.slug}`} className="btn-ghost text-xs">
            Continue reading <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
