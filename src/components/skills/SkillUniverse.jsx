import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { cn } from '../../lib/cn';

const POSITIONS = [
  { x: 50, y: 9 },
  { x: 78, y: 19 },
  { x: 91, y: 50 },
  { x: 78, y: 81 },
  { x: 50, y: 91 },
  { x: 22, y: 81 },
  { x: 9, y: 50 },
  { x: 22, y: 19 },
];

const STARS = [
  [8, 18, 0], [17, 68, 1.4], [27, 30, 0.6], [34, 8, 2.2], [42, 72, 0.9],
  [58, 22, 1.8], [64, 62, 0.4], [70, 36, 2.6], [82, 70, 1.2], [88, 32, 0.7],
  [93, 14, 2.0], [73, 10, 1.1], [12, 40, 1.7], [38, 48, 2.4], [61, 84, 1.5],
];

export default function SkillUniverse({ groups, activeId = 'all', onSelect }) {
  const reduce = useReducedMotion();
  const active = groups.find((group) => group.id === activeId);
  const totalSkills = groups.reduce((sum, group) => sum + group.skills.length, 0);

  return (
    <div data-testid="skill-universe" className="relative mx-auto hidden aspect-[2/1] w-full max-w-3xl md:block">
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-line/10 bg-[radial-gradient(60%_60%_at_50%_50%,rgb(var(--c-accent)/0.10),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />

      <svg viewBox="0 0 800 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(245 181 68)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="rgb(245 181 68)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="400" cy="200" r="150" fill="url(#core-glow)" />
        <ellipse cx="400" cy="200" rx="342" ry="164" fill="none" stroke="rgb(255 255 255)" strokeOpacity="0.07" strokeDasharray="2 8" className={reduce ? '' : 'skill-orbit-spin'} />
        <ellipse cx="400" cy="200" rx="244" ry="118" fill="none" stroke="rgb(245 181 68)" strokeOpacity="0.12" strokeDasharray="1 7" className={reduce ? '' : 'skill-orbit-spin-reverse'} />

        {groups.map((group, index) => {
          const position = POSITIONS[index % POSITIONS.length];
          const x = (position.x / 100) * 800;
          const y = (position.y / 100) * 400;
          const isActive = activeId === group.id;
          return (
            <g key={group.id}>
              <line
                x1="400"
                y1="200"
                x2={x}
                y2={y}
                stroke="rgb(245 181 68)"
                strokeOpacity={isActive ? 0.55 : 0.12}
                strokeWidth={isActive ? 1.4 : 0.8}
                strokeDasharray="3 6"
                className={reduce ? '' : 'skill-line-pulse'}
              />
              <circle cx={x} cy={y} r={isActive ? 5 : 3} fill="rgb(245 181 68)" fillOpacity={isActive ? 0.95 : 0.4} />
            </g>
          );
        })}

        {STARS.map(([x, y, delay], index) => (
          <circle
            key={`star-${index}`}
            cx={(x / 100) * 800}
            cy={(y / 100) * 400}
            r={index % 4 === 0 ? 1.6 : 1}
            fill="rgb(255 255 255)"
            fillOpacity="0.35"
            className={reduce ? '' : 'skill-star'}
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </svg>

      <button
        type="button"
        onClick={() => onSelect('all')}
        aria-pressed={activeId === 'all'}
        aria-label={`Show all ${groups.length} skill disciplines`}
        className={cn(
          'group absolute left-1/2 top-1/2 z-10 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border text-center transition-all duration-500',
          activeId === 'all'
            ? 'border-accent/50 bg-accent/10 shadow-[0_0_60px_-16px_rgb(var(--c-accent)/0.8)]'
            : 'border-line/20 bg-bg/70 hover:border-accent/40',
        )}
      >
        <Sparkles className="h-4 w-4 text-accent" />
        <span className="mt-1 font-display text-2xl text-ink">APSR</span>
        <span className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-faint">
          {active ? active.name : `${totalSkills} skills`}
        </span>
      </button>

      {groups.map((group, index) => {
        const position = POSITIONS[index % POSITIONS.length];
        const isActive = activeId === group.id;
        return (
          <motion.button
            key={group.id}
            type="button"
            onClick={() => onSelect(isActive ? 'all' : group.id)}
            aria-pressed={isActive}
            aria-label={`${group.name}, ${group.skills.length} skills${isActive ? ', selected' : ''}`}
            whileHover={reduce ? undefined : { scale: 1.06 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            className={cn(
              'absolute z-10 min-w-[84px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-2.5 py-2 text-center backdrop-blur-sm transition-colors duration-300',
              isActive
                ? 'border-accent/60 bg-accent/12 text-accent shadow-[0_0_30px_-12px_rgb(var(--c-accent)/0.9)]'
                : 'border-line/15 bg-bg/65 text-muted hover:border-accent/40 hover:text-ink',
            )}
            style={{ left: `${position.x}%`, top: `${position.y}%` }}
          >
            <span className="block font-mono text-[9px] text-faint">{String(group.skills.length).padStart(2, '0')}</span>
            <span className="mt-0.5 block text-[10px] font-semibold leading-tight">{group.name}</span>
          </motion.button>
        );
      })}

      {activeId !== 'all' ? (
        <button
          type="button"
          onClick={() => onSelect('all')}
          className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-line/15 bg-bg/70 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
        >
          <RotateCcw className="h-2.5 w-2.5" /> Reset
        </button>
      ) : null}
    </div>
  );
}
