import { Link } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, Mail, Phone, Printer, MapPin, GraduationCap, BriefcaseBusiness } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useAnalyticsPage } from '../hooks/useAnalytics';
import { SocialIcon } from '../components/ui/primitives';
import { api } from '../lib/api';

export default function Recruiter() {
  const { personal, experience, education, skills, projects, socials } = useSiteContent();
  useDocumentMeta(
    'Recruiter Profile — Abhay Pratap Singh Rajawat',
    'Fast, printable recruiter view: summary, experience, education, skills, projects, resume and contact.',
  );
  useAnalyticsPage('recruiter_mode', 'recruiter');

  return (
    <div className="px-5 pb-16 pt-24 sm:px-8 lg:pt-28">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to studio
          </Link>
          <div className="flex gap-2">
            <button type="button" onClick={() => window.print()} className="btn-quiet text-xs">
              <Printer className="h-3.5 w-3.5" /> Print profile
            </button>
            <a href={personal.resumeUrl} download onClick={() => api.track({ type: 'resume_download', label: 'recruiter' })} className="btn-accent text-xs">
              <Download className="h-3.5 w-3.5" /> Download resume
            </a>
          </div>
        </div>

        <header className="mt-6 border-b border-line/15 pb-6">
          <p className="text-[10px] uppercase tracking-[0.28em] text-accent">Recruiter mode · concise profile</p>
          <h1 className="display mt-2 text-4xl text-ink sm:text-5xl">{personal.name}</h1>
          <p className="mt-2 text-sm font-medium text-muted">{personal.designation}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {personal.location}</span>
            <a href={`mailto:${personal.email}`} className="inline-flex items-center gap-1.5 hover:text-ink"><Mail className="h-3.5 w-3.5" /> {personal.email}</a>
            <a href={personal.phoneHref} className="inline-flex items-center gap-1.5 hover:text-ink"><Phone className="h-3.5 w-3.5" /> {personal.phone}</a>
            <span className="inline-flex items-center gap-1.5 text-good">{personal.availability}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 print:hidden">
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target={social.href.startsWith('http') ? '_blank' : undefined}
                rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-full border border-line/15 px-3 py-1.5 text-[11px] text-muted hover:text-ink"
              >
                <SocialIcon icon={social.icon} className="h-3.5 w-3.5" /> {social.handle}
              </a>
            ))}
          </div>
        </header>

        <main className="mt-8 space-y-10">
          <section>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Professional summary</h2>
            <p className="mt-3 text-sm leading-7 text-muted">{personal.summary}</p>
            <p className="mt-2 text-sm leading-7 text-muted">
              Open to internships and full-time software development opportunities. Based in Vadodara, Gujarat, India.
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">
              <BriefcaseBusiness className="h-3.5 w-3.5" /> Experience
            </h2>
            <div className="mt-3 space-y-5">
              {experience.map((job) => (
                <div key={job.company}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{job.role} · <span className="text-accent">{job.company}</span></p>
                    <p className="text-[11px] text-faint">{job.start} – {job.end}</p>
                  </div>
                  <p className="text-[11px] text-faint">{job.location} · {job.type}</p>
                  <ul className="mt-2 space-y-1.5">
                    {job.responsibilities.map((item) => (
                      <li key={item} className="flex gap-2 text-[13px] leading-6 text-muted">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">
              <GraduationCap className="h-3.5 w-3.5" /> Education
            </h2>
            <div className="mt-3 space-y-3">
              {education.map((entry) => (
                <div key={entry.institution + entry.degree} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-ink">{entry.degree}</p>
                    <p className="text-[11px] text-muted">{entry.institution} · {entry.duration}</p>
                  </div>
                  <p className="text-[11px] font-medium text-accent">{entry.scoreLabel}: {entry.score}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Technical skills</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {skills.map((group) => (
                <div key={group.id} className="rounded-lg border border-line/10 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{group.name}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted">{group.skills.map((skill) => skill.name).join(' · ')}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Featured projects</h2>
            <div className="mt-3 space-y-4">
              {projects.map((project) => (
                <div key={project.slug} className="rounded-lg border border-line/10 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{project.name} <span className="text-faint">· {project.category}</span></p>
                    <span className="text-[10px] uppercase tracking-wide text-accent">{project.status}</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-6 text-muted">{project.description}</p>
                  <p className="mt-2 text-[10px] text-faint">{project.tech.join(' · ')}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] print:hidden">
                    <Link to={`/projects/${project.slug}`} className="font-medium text-ink hover:text-accent">Case study</Link>
                    {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink">Live</a> : null}
                    {project.githubUrl ? <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink">GitHub</a> : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Coding profiles</h2>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
              {socials.filter((s) => ['github', 'linkedin', 'leetcode', 'codolio'].includes(s.icon)).map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line/15 px-3 py-1.5 text-muted hover:text-ink">
                  <SocialIcon icon={social.icon} className="h-3 w-3" /> {social.name}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-line/15 bg-panel2/40 p-4 print:hidden">
            <p className="text-[10px] uppercase tracking-[0.2em] text-faint">Resume</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs">View PDF</a>
              <a href={personal.resumeUrl} download className="btn-quiet text-xs">Download PDF</a>
            </div>
            <p className="mt-2 text-[10px] text-faint">Uses the updated resume PDF: Abhay_Updated_Resume.pdf</p>
          </section>
        </main>

        <footer data-print-hide className="mt-10 border-t border-line/10 pt-5 text-[10px] text-faint">
          Recruiter mode is a static-friendly, printable view. No decorative animation is required to read this page.
          <Link to="/" className="ml-1 text-muted hover:text-ink print:hidden">Return to the interactive studio.</Link>
        </footer>
      </div>
    </div>
  );
}
