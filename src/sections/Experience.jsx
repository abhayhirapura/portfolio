import { useState } from 'react';
import { BriefcaseBusiness, CalendarDays, ChevronDown, MapPin } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal, SectionHeading } from '../components/ui/primitives';
import { cn } from '../lib/cn';

export default function Experience() {
  const { experience, projects } = useSiteContent();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="experience" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow="03 — Experience"
                title={<>Where I’ve worked.</>}
                lead="A short, honest record of professional experience. No invented years, clients or metrics."
              />
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="relative border-l border-line/15 pl-6 sm:pl-8">
              <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_16px_rgba(245,181,68,0.7)]" />
              {experience.map((job, index) => {
                const open = openIndex === index;
                return (
                  <Reveal key={`${job.company}-${job.role}`} delay={index * 0.06}>
                    <article className="relative">
                      <div className="flex flex-col gap-3 border-b border-line/10 pb-6">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-faint">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-line/15 px-2.5 py-1">
                            <BriefcaseBusiness className="h-3 w-3" /> {job.type}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" /> {job.start} – {job.end}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" /> {job.location}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                          <div>
                            <h3 className="display text-2xl text-ink sm:text-[1.7rem]">{job.role}</h3>
                            <p className="mt-0.5 text-sm font-semibold text-accent">{job.company}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOpenIndex(open ? -1 : index)}
                            aria-expanded={open}
                            className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-muted transition-colors hover:text-ink sm:self-auto"
                          >
                            {open ? 'Hide details' : 'Show details'}
                            <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
                          </button>
                        </div>
                        <p className="prose-muted max-w-2xl text-sm">{job.summary}</p>
                      </div>

                      <div
                        className={cn(
                          'grid transition-all duration-500 ease-studio',
                          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="pt-6">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-faint">Responsibilities</p>
                            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                              {job.responsibilities.map((item) => (
                                <li key={item} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                            <div className="mt-5 flex flex-wrap gap-1.5">
                              {job.tech.map((tech) => (
                                <span key={tech} className="tag">{tech}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}

              <Reveal delay={0.1}>
                <div className="mt-8 rounded-2xl border border-dashed border-line/15 bg-panel2/40 p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-faint">Also</p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Independent project work — {projects.map((project) => project.name).join(', ')} — is
                    self-directed and documented as project case studies rather than employment.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
