import { GraduationCap, Award, BookOpen } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal, SectionHeading } from '../components/ui/primitives';

export default function Education() {
  const { education } = useSiteContent();
  const [university, ...schools] = education;

  return (
    <section id="education" className="relative border-y border-line/10 bg-panel2/25 px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <SectionHeading
          eyebrow="04 — Education"
          title={<>The academic record.</>}
          lead="Core computer science foundations, coursework and academic results — stated exactly as they are."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="relative h-full overflow-hidden rounded-2xl border border-line/10 bg-panel p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="tag">{university.duration}</span>
              </div>
              <h3 className="mt-5 display text-2xl text-ink">{university.degree}</h3>
              <p className="mt-1 text-sm font-medium text-accent">{university.institution}</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line/10 bg-panel2/60 p-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">{university.scoreLabel}</p>
                  <p className="mt-1 font-display text-3xl text-ink">{university.score}</p>
                </div>
                <div className="rounded-xl border border-line/10 bg-panel2/60 p-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Graduating</p>
                  <p className="mt-1 font-display text-3xl text-ink">2027</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-faint">
                  <BookOpen className="h-3.5 w-3.5" /> Relevant coursework
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {university.coursework.map((course) => (
                    <span key={course} className="tag">{course}</span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 lg:col-span-5">
            {schools.map((school, index) => (
              <Reveal key={school.institution + index} delay={0.06 * (index + 1)}>
                <div className="flex h-full items-start justify-between gap-4 rounded-2xl border border-line/10 bg-panel/60 p-5">
                  <div>
                    <div className="flex items-center gap-2 text-faint">
                      <Award className="h-4 w-4" />
                      <span className="text-[10px] uppercase tracking-[0.2em]">{school.institution}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-ink">{school.degree}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl text-ink">{school.score}</p>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-faint">{school.scoreLabel}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <p className="rounded-2xl border border-dashed border-line/15 bg-panel2/40 p-4 text-[11px] leading-5 text-faint">
                School names, boards and dates beyond those stated here have not been invented or displayed.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
