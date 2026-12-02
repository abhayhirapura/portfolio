import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Mail, Phone } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { useStudio } from '../../context/StudioContext';
import { Monogram, SocialIcon } from '../ui/primitives';

export default function Footer() {
  const { personal, socials } = useSiteContent();
  const { resetIntro } = useStudio();
  const year = new Date().getFullYear();

  return (
    <footer data-print-hide className="relative overflow-hidden border-t border-line/10 px-5 py-14 sm:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 lamp-wash opacity-60" />
      <div className="shell relative">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <Monogram size={38} />
              <div>
                <p className="text-sm font-semibold tracking-tight text-ink">{personal.name}</p>
                <p className="text-[10px] uppercase tracking-[0.28em] text-faint">Developer Studio · Est. 2023</p>
              </div>
            </div>
            <p className="prose-muted mt-4 text-sm">
              An interactive portfolio for full-stack, frontend and AI application work. Built with
              care, kept honest, and open to opportunities.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`mailto:${personal.email}`} className="btn-quiet text-xs">
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
              <a href={personal.phoneHref} className="btn-quiet text-xs">
                <Phone className="h-3.5 w-3.5" /> Call
              </a>
              <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-quiet text-xs">
                Resume <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Studio</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li><Link className="link-underline" to="/#about">About</Link></li>
                <li><Link className="link-underline" to="/#projects">Projects</Link></li>
                <li><Link className="link-underline" to="/#experience">Experience</Link></li>
                <li><Link className="link-underline" to="/recruiter">Recruiter mode</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Elsewhere</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {socials.slice(0, 4).map((social) => (
                  <li key={social.name}>
                    <a
                      className="link-underline inline-flex items-center gap-1.5"
                      href={social.href}
                      target={social.href.startsWith('http') ? '_blank' : undefined}
                      rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      <SocialIcon icon={social.icon} className="h-3.5 w-3.5" />
                      {social.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-faint">Details</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li><Link className="link-underline" to="/privacy">Privacy notice</Link></li>
                <li><Link className="link-underline" to="/admin">Admin</Link></li>
                <li>
                  <button type="button" onClick={resetIntro} className="link-underline inline-flex items-center gap-1.5 text-left">
                    <RotateCcw className="h-3.5 w-3.5" /> Replay intro
                  </button>
                </li>
                <li className="text-faint">{personal.location}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line/10 pt-5 text-[11px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {personal.name}. Built as an original portfolio, not a template.</p>
          <p className="flex items-center gap-3">
            <span>APSR monogram · custom identity</span>
            <span className="hidden h-3 w-px bg-line/20 sm:block" />
            <Link to="/privacy" className="hover:text-ink">Privacy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
