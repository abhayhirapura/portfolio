import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal, SectionHeading } from '../components/ui/primitives';
import ProjectCard from '../components/projects/ProjectCard';

export default function Projects() {
  const { projects } = useSiteContent();

  return (
    <section id="projects" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-[400px] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(var(--c-accent)/0.06),transparent_70%)]" />
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="05 — Selected work"
            title={<>Selected work, managed from the studio.</>}
            lead="Shipped products and active builds. Each card links to a case study covering the problem, architecture, contribution and known limitations."
          />
          <div className="flex items-center gap-2 rounded-full border border-line/15 bg-panel/60 px-4 py-2 text-[11px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-good" />
            No fabricated screenshots or links
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.06} y={24}>
              <ProjectCard project={project} index={index} total={projects.length} featured={Boolean(project.featured) || (!projects.some((item) => item.featured) && index === 0)} />
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-line/10 bg-panel2/40 px-5 py-4 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            Projects, links, visibility, order and featured status are managed from the private studio dashboard.
          </p>
          <Link to="/projects/framenex-ai" className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent">
            Read the FrameNex note <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
