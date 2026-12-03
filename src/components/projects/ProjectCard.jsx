import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, ExternalLink, ArrowRight } from 'lucide-react';
import { TiltCard } from '../ui/primitives';
import ProjectVisual from './ProjectVisual';
import { cn } from '../../lib/cn';

const STATUS_STYLES = {
  Live: 'border-good/30 bg-good/10 text-good',
  'In Development': 'border-accent/30 bg-accent/10 text-accent',
};

export default function ProjectCard({ project, index, total, featured = false }) {
  return (
    <TiltCard className="relative h-full" max={5}>
      <article
        className={cn(
          'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/15 bg-panel/60 p-3 transition-all duration-500 hover:border-accent/30 hover:shadow-[0_28px_80px_-48px_rgb(var(--c-accent)/0.55)]',
          featured && 'sm:p-4',
        )}
      >
        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="flex items-center justify-between gap-3 px-2 pb-3">
          <span className="font-mono text-[10px] text-faint">{String(index + 1).padStart(2, '0')} / {String(total || 0).padStart(2, '0')}</span>
          <div className="flex items-center gap-2">
            <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]', STATUS_STYLES[project.status] || 'border-line/15 text-muted')}>
              {project.status}
            </span>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn h-7 w-7"
                aria-label={`Open ${project.name} live site`}
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn h-7 w-7"
                aria-label={`Open ${project.name} GitHub repository`}
              >
                <Github className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        </div>

        <Link to={`/projects/${project.slug}`} className="block overflow-hidden rounded-xl" aria-label={`Read ${project.name} case study`}>
          <div className="transition-transform duration-700 ease-studio group-hover:scale-[1.015]">
            <ProjectVisual project={project} tall={featured} />
          </div>
        </Link>

        <div className="flex flex-1 flex-col px-2 pb-1 pt-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-accent">{project.category}</p>
          <h3 className="mt-1.5 display text-2xl text-ink">
            <Link to={`/projects/${project.slug}`} className="transition-colors hover:text-accent">
              {project.name}
            </Link>
          </h3>
          <p className="mt-2 text-[13px] leading-6 text-muted">{project.description}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 6).map((tech) => (
              <span key={tech} className="tag">{tech}</span>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/10 pt-4">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition-colors hover:text-accent"
            >
              Read case study <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-ink"
              >
                Live demo <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-[11px] text-faint">Not deployed</span>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
