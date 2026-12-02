import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, Moon, Sun, X, BriefcaseBusiness } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { Monogram } from '../ui/primitives';
import { cn } from '../../lib/cn';

const NAV_ITEMS = [
  { label: 'Home', hash: 'home' },
  { label: 'About', hash: 'about' },
  { label: 'Skills', hash: 'skills' },
  { label: 'Work', hash: 'projects' },
  { label: 'Experience', hash: 'experience' },
  { label: 'Terminal', hash: 'terminal' },
  { label: 'Contact', hash: 'contact' },
];

export default function Navbar({ onOpenPalette }) {
  const { theme, toggleTheme } = useTheme();
  const { personal } = useSiteContent();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    NAV_ITEMS.forEach(({ hash }) => {
      const el = document.getElementById(hash);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  const goTo = (hash) => (event) => {
    event.preventDefault();
    setOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(hash);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({
          top,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
      }
    } else {
      navigate(`/#${hash}`);
    }
  };

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <nav
        aria-label="Primary"
        data-print-hide
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'border-b border-line/10 bg-bg/80 py-2.5 backdrop-blur-xl'
            : 'border-b border-transparent py-4',
        )}
      >
        <div className="shell flex items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label={`APSR Studio home — ${personal.name}`}>
            <Monogram size={32} className="shrink-0" />
            <span className="flex min-w-0 max-w-[118px] flex-col leading-none sm:max-w-none">
              <span className="text-[13px] font-semibold tracking-tight text-ink sm:text-sm">APSR Studio</span>
              <span className="mt-1 text-[7px] uppercase leading-[1.35] tracking-[0.12em] text-faint sm:text-[9px] sm:tracking-[0.2em]">
                {personal.name}
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((nav) => {
              const isActive = location.pathname === '/' && active === nav.hash;
              return (
                <a
                  key={nav.hash}
                  href={`/#${nav.hash}`}
                  onClick={goTo(nav.hash)}
                  className={cn(
                    'relative rounded-full px-3 py-2 text-[13px] font-medium transition-colors',
                    isActive ? 'text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {nav.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-0.5 h-px bg-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  ) : null}
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenPalette}
              className="hidden items-center gap-2 rounded-full border border-line/15 bg-panel/60 px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink sm:flex"
              aria-label="Open command palette"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="rounded border border-line/15 bg-panel2 px-1.5 py-0.5 font-mono text-[9px] text-faint">⌘K</kbd>
            </button>
            <Link
              to="/recruiter"
              className="hidden items-center gap-1.5 rounded-full border border-line/15 px-3 py-2 text-[11px] font-medium text-muted transition-colors hover:border-accent/40 hover:text-ink md:inline-flex"
            >
              <BriefcaseBusiness className="h-3.5 w-3.5" />
              Recruiter
            </Link>
            <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="icon-btn lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 top-[60px] z-40 mx-3 rounded-2xl border border-line/15 bg-bg/95 p-4 shadow-soft backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1">
              {NAV_ITEMS.map((nav) => (
                <a
                  key={nav.hash}
                  href={`/#${nav.hash}`}
                  onClick={goTo(nav.hash)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-muted transition-colors hover:bg-panel2 hover:text-ink"
                >
                  {nav.label}
                </a>
              ))}
            </div>
            <div className="my-3 hairline" />
            <Link
              to="/recruiter"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-accent"
            >
              <BriefcaseBusiness className="h-4 w-4" />
              Recruiter mode
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenPalette();
              }}
              className="mt-1 flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-muted hover:bg-panel2 hover:text-ink"
            >
              <span className="flex items-center gap-2"><Command className="h-4 w-4" /> Command palette</span>
              <span className="font-mono text-[10px] text-faint">⌘K</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
