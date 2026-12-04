import { Link } from 'react-router-dom';
import { Code2, Sparkles, Layers, Compass, ArrowUpRight } from 'lucide-react';
import { Reveal, SectionHeading, StatusDot } from '../components/ui/primitives';
import { useSiteContent } from '../context/SiteContentContext';
import { stats } from '../data/portfolio';

const PRINCIPLES = [
  {
    Icon: Code2,
    title: 'Build the whole slice',
    text: 'From interface states to API contracts and database models — I like owning the path a feature takes end to end.',
  },
  {
    Icon: Layers,
    title: 'Make it understandable',
    text: 'Clear component boundaries, readable APIs and predictable data flow matter as much as the visual result.',
  },
  {
    Icon: Sparkles,
    title: 'Use AI with intent',
    text: 'AI features should earn their place: grounded in real data, validated on the server and useful to the workflow.',
  },
  {
    Icon: Compass,
    title: 'Stay honest about status',
    text: 'Live, in development, limited, unverified — the portfolio says what is true instead of overstating it.',
  },
];

export default function About() {
  const { personal, projects } = useSiteContent();
  const dynamicStats = stats.map((stat) => stat.label === 'Featured projects'
    ? { ...stat, value: String(projects.length).padStart(2, '0') }
    : stat);

  return (
    <section id="about" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeading eyebrow="01 — About" title={<>A developer with an editor’s eye.</>} />
              <div className="mt-6">
                <StatusDot label={personal.availability} />
              </div>
              <div className="mt-8 hidden gap-3 lg:grid">
                {dynamicStats.slice(0, 3).map((stat) => (
                  <div key={stat.label} className="panel-soft flex items-baseline justify-between gap-4 px-4 py-3">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-faint">{stat.label}</span>
                    <span className="font-display text-2xl text-ink">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Reveal>
              <p className="display text-2xl leading-snug text-ink sm:text-[1.75rem]">
                I’m a Computer Science undergraduate and full-stack developer from Vadodara, building
                intelligent, scalable and user-focused applications.
              </p>
            </Reveal>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Reveal delay={0.05}>
                <p className="prose-muted text-pretty">
                  My work sits between engineering and interface design: React frontends, Node.js and
                  Express APIs, MongoDB data models, and AI integrations that need to behave inside a
                  real product rather than a demo.
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="prose-muted text-pretty">
                  I’m currently pursuing a B.Tech in Computer Science and Engineering at Parul
                  University (2023–2027) and recently interned as a MERN stack developer at Deo Byte
                  Pvt. Ltd., where I worked across responsive interfaces, REST APIs and MongoDB operations.
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.12} className="mt-8">
              <div className="panel relative overflow-hidden p-6">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Professional summary</p>
                <p className="mt-3 text-[15px] leading-7 text-muted">{personal.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {['Full stack', 'Responsive interfaces', 'Backend APIs', 'Database operations', 'AI applications'].map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {PRINCIPLES.map(({ Icon, title, text }, index) => (
                <Reveal key={title} delay={index * 0.05}>
                  <div className="group h-full rounded-2xl border border-line/10 bg-panel/50 p-5 transition-colors hover:border-accent/30">
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl border border-line/10 bg-panel2 text-accent">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{title}</h3>
                    <p className="mt-1.5 text-[13px] leading-6 text-muted">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1} className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line/10 bg-panel2/50 px-5 py-4">
                <p className="text-sm text-muted">
                  Looking for the short version? Recruiter mode trims the studio to the essentials.
                </p>
                <Link to="/recruiter" className="btn-quiet text-xs">
                  Open recruiter mode <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
