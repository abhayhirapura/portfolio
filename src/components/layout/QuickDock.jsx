import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, User, Layers, FolderKanban, BriefcaseBusiness, Mail, Command, Lightbulb } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { cn } from '../../lib/cn';

const DOCK = [
  { hash: 'home', label: 'Home', Icon: Home },
  { hash: 'about', label: 'About', Icon: User },
  { hash: 'skills', label: 'Skills', Icon: Layers },
  { hash: 'projects', label: 'Work', Icon: FolderKanban },
  { hash: 'experience', label: 'Experience', Icon: BriefcaseBusiness },
  { hash: 'contact', label: 'Contact', Icon: Mail },
];

export default function QuickDock({ onOpenPalette }) {
  const { lampOn, toggleLamp } = useStudio();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (hash) => {
    const el = document.getElementById(hash);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  if (!visible) return null;

  return (
    <div data-print-hide className="fixed inset-x-0 bottom-5 z-40 hidden justify-center md:flex" aria-label="Quick navigation dock">
      <div className="flex items-center gap-0.5 rounded-full border border-line/15 bg-bg/85 p-1.5 shadow-soft backdrop-blur-xl">
        {DOCK.map(({ hash, label, Icon }) => (
          <button
            key={hash}
            type="button"
            onClick={() => go(hash)}
            title={label}
            aria-label={`Go to ${label}`}
            className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel2 hover:text-ink"
          >
            <Icon className="h-4 w-4" />
            <span className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-md border border-line/10 bg-elev px-2 py-1 text-[10px] text-ink opacity-0 transition-opacity group-hover:opacity-100">
              {label}
            </span>
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-line/15" />
        <button
          type="button"
          onClick={toggleLamp}
          aria-label={lampOn ? 'Turn studio lamp off' : 'Turn studio lamp on'}
          title="Studio lamp"
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-panel2',
            lampOn ? 'text-accent' : 'text-muted hover:text-ink',
          )}
        >
          <Lightbulb className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          title="Command palette"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel2 hover:text-ink"
        >
          <Command className="h-4 w-4" />
        </button>
        <Link
          to="/recruiter"
          aria-label="Open recruiter mode"
          className="ml-1 inline-flex items-center rounded-full bg-ink px-3.5 py-2 text-[11px] font-semibold text-bg"
        >
          Recruiter
        </Link>
      </div>
    </div>
  );
}
