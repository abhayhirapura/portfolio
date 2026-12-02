import { Lock, Radio } from 'lucide-react';
import { cn } from '../../lib/cn';

const ACCENTS = {
  amber: { text: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/25', glow: 'rgba(242,187,100,0.2)' },
  violet: { text: 'text-[#b49bff]', bg: 'bg-[#b49bff]/10', border: 'border-[#b49bff]/25', glow: 'rgba(180,155,255,0.2)' },
  emerald: { text: 'text-[#6ee7a0]', bg: 'bg-[#6ee7a0]/10', border: 'border-[#6ee7a0]/25', glow: 'rgba(110,231,160,0.18)' },
  sky: { text: 'text-[#7db8ff]', bg: 'bg-[#7db8ff]/10', border: 'border-[#7db8ff]/25', glow: 'rgba(125,184,255,0.2)' },
};

export default function ProjectVisual({ project, tall = false }) {
  const accent = ACCENTS[project.accent] || ACCENTS.amber;
  const url = project.liveUrl ? new URL(project.liveUrl).host : 'local · not deployed';
  const initials = project.name.split(' ').map((word) => word[0]).join('').slice(0, 2);

  return (
    <div
      className={cn(
        'group/visual relative overflow-hidden rounded-xl border border-line/15 bg-elev',
        tall ? 'aspect-[16/10]' : 'aspect-[16/11]',
      )}
      style={{ boxShadow: `inset 0 1px 0 rgba(255,255,255,0.045), 0 30px 80px -50px ${accent.glow}` }}
      role="img"
      aria-label={`${project.name} browser-frame interface study`}
    >
      <div className="flex items-center gap-2 border-b border-line/10 bg-panel2/80 px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]/70" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]/70" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]/70" />
        </div>
        <div className="mx-auto flex min-w-0 items-center gap-1.5 rounded-md border border-line/10 bg-bg/60 px-2.5 py-1">
          {url === 'local · not deployed' ? <Lock className="h-2.5 w-2.5 text-faint" /> : <Radio className="h-2.5 w-2.5 text-good" />}
          <span className="truncate font-mono text-[9px] text-faint">{url}</span>
        </div>
        <span className={cn('hidden rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] sm:inline-flex', accent.border, accent.bg, accent.text)}>
          {project.status === 'Live' ? 'Live' : 'Build'}
        </span>
      </div>

      {project.screenshot ? (
        <img
          src={project.screenshot}
          alt={`${project.name} application screenshot`}
          loading="lazy"
          className="h-[calc(100%-33px)] w-full object-cover object-top"
        />
      ) : (
        <div className="relative h-[calc(100%-33px)] overflow-hidden p-4 sm:p-5">
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(80% 80% at 72% 4%, ${accent.glow}, transparent 68%)` }}
          />
          <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,rgb(var(--c-line)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--c-line)/0.05)_1px,transparent_1px)] [background-size:32px_32px]" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]', accent.border, accent.bg, accent.text)}>
                  {project.status}
                </span>
                <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-faint">{project.category}</p>
              </div>
              <span className="font-mono text-[9px] text-faint">{project.year}</span>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className={cn('relative flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.35rem] border bg-panel/40 backdrop-blur-sm sm:h-24 sm:w-24', accent.border)}>
                <span className="absolute inset-2 rounded-[1rem] border border-line/10" />
                <span className={cn('font-display text-4xl tracking-tight sm:text-5xl', accent.text)}>{initials}</span>
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-xl leading-tight text-ink sm:text-2xl">{project.name}</p>
                <p className="mt-1.5 max-w-[230px] text-[11px] leading-5 text-faint">{project.tagline}</p>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-wrap gap-1">
                {project.tech.slice(0, 3).map((tech) => (
                  <span key={tech} className="rounded border border-line/10 bg-panel2/60 px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-faint">
                    {tech}
                  </span>
                ))}
              </div>
              <span className="shrink-0 rounded border border-dashed border-line/20 px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-faint">
                Identity study · no screenshot
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
