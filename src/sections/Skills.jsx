import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, MousePointerClick } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useReducedMotion } from '../lib/useReducedMotion';
import { Reveal, SectionHeading } from '../components/ui/primitives';
import SkillUniverse from '../components/skills/SkillUniverse';
import { cn } from '../lib/cn';

export default function Skills() {
  const { skills, projects } = useSiteContent();
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const groups = useMemo(
    () => (filter === 'all' ? skills : skills.filter((group) => group.id === filter)),
    [skills, filter],
  );

  const activeSkill = selected || { name: 'Pick a technology', note: 'Select any technology to see how I’ve used it and which projects it appears in.' };

  return (
    <section id="skills" className="relative border-y border-line/10 bg-panel2/25 px-5 py-20 sm:px-8 lg:py-28">
      <div className="pointer-events-none absolute inset-0 grid-paper opacity-40" />
      <div className="shell relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="02 — Skills"
            title={<>The stack, without the score bars.</>}
            lead="An honest map of the technologies I work with. No invented proficiency percentages — select a technology to see where it appears."
          />
          <div className="rounded-2xl border border-line/10 bg-panel/60 p-4 text-xs text-muted backdrop-blur-sm lg:max-w-xs">
            <p className="flex items-center gap-2 font-medium text-ink">
              <MousePointerClick className="h-4 w-4 text-accent" /> Interactive map
            </p>
            <p className="mt-1.5 leading-5">Hover or tap a technology. Related work is linked where evidence exists.</p>
          </div>
        </div>

        <Reveal className="mt-8">
          <SkillUniverse groups={skills} activeId={filter} onSelect={setFilter} />
        </Reveal>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 no-scrollbar" role="tablist" aria-label="Skill categories">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
              filter === 'all' ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line/15 text-muted hover:text-ink',
            )}
          >
            All disciplines
          </button>
          {skills.map((group) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={filter === group.id}
              onClick={() => setFilter(group.id)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
                filter === group.id ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line/15 text-muted hover:text-ink',
              )}
            >
              {group.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="grid gap-4 sm:grid-cols-2">
              {groups.map((group, groupIndex) => (
                <Reveal key={group.id} delay={reduce ? 0 : groupIndex * 0.04}>
                  <div className="h-full rounded-2xl border border-line/10 bg-panel/55 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-ink">{group.name}</h3>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-faint">{group.skills.length} skills</span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-faint">{group.blurb}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {group.skills.map((skill) => {
                        const isActive = selected?.name === skill.name && selected?.group === group.name;
                        return (
                          <button
                            key={`${group.id}-${skill.name}`}
                            type="button"
                            onClick={() => setSelected({ ...skill, group: group.name })}
                            aria-pressed={isActive}
                            className={cn(
                              'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-200',
                              isActive
                                ? 'border-accent/60 bg-accent/15 text-accent'
                                : 'border-line/10 bg-panel2/60 text-muted hover:border-accent/30 hover:text-ink',
                            )}
                          >
                            {skill.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-28">
              <motion.div
                key={activeSkill.name}
                initial={reduce ? undefined : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-accent/25 bg-panel p-6"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-accent">Inspection panel</p>
                <h3 className="mt-3 font-display text-2xl text-ink">{activeSkill.name}</h3>
                {selected?.group ? <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-faint">{selected.group}</p> : null}
                <p className="mt-4 text-sm leading-6 text-muted">{activeSkill.note}</p>

                {selected?.projects?.length ? (
                  <div className="mt-5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Evidence in projects</p>
                    <div className="mt-2 space-y-1.5">
                      {selected.projects.map((slug) => {
                        const project = projects.find((p) => p.slug === slug);
                        if (!project) return null;
                        return (
                          <Link
                            key={slug}
                            to={`/projects/${slug}`}
                            className="flex items-center justify-between rounded-lg border border-line/10 bg-panel2/60 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent/40"
                          >
                            {project.name}
                            <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 rounded-lg border border-dashed border-line/15 px-3 py-2 text-[11px] text-faint">
                    No featured-project link for this skill yet.
                  </p>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
