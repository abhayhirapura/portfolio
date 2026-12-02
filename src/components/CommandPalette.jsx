import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Command, CornerDownLeft, Download, ExternalLink, FileText,
  Github, Linkedin, Mail, Moon, Search, Sun, UserRound, FolderKanban, Layers,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/cn';
import { useFocusTrap } from '../lib/useFocusTrap';

const optionId = (key) => `palette-item-${String(key).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

const SECTION_ITEMS = [
  { id: 'about', label: 'About', Icon: UserRound },
  { id: 'skills', label: 'Skills', Icon: Layers },
  { id: 'projects', label: 'Featured projects', Icon: FolderKanban },
  { id: 'experience', label: 'Experience', Icon: FileText },
  { id: 'terminal', label: 'Terminal', Icon: Command },
  { id: 'contact', label: 'Contact', Icon: Mail },
];

export default function CommandPalette({ open, onClose }) {
  const { projects, socials, personal, skills } = useSiteContent();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const dialogRef = useFocusTrap(open, { onEscape: onClose, initialFocus: inputRef });

  const items = useMemo(() => {
    const base = [
      ...SECTION_ITEMS.map((section) => ({
        key: `section-${section.id}`,
        label: section.label,
        group: 'Navigate',
        Icon: section.Icon,
        keywords: `section ${section.id}`,
        run: () => {
          navigate(`/#${section.id}`);
          const el = document.getElementById(section.id);
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - 76;
            window.scrollTo({ top, behavior: 'smooth' });
          }
        },
      })),
      ...projects.map((project) => ({
        key: `project-${project.slug}`,
        label: project.name,
        hint: project.category,
        group: 'Projects',
        Icon: FolderKanban,
        keywords: `${project.name} ${project.category} ${project.tech.join(' ')}`,
        run: () => navigate(`/projects/${project.slug}`),
      })),
      {
        key: 'recruiter',
        label: 'Recruiter mode',
        hint: 'Fast, printable profile',
        group: 'Navigate',
        Icon: UserRound,
        keywords: 'recruiter cv hire',
        run: () => navigate('/recruiter'),
      },
      {
        key: 'resume-view',
        label: 'View resume',
        group: 'Resume',
        Icon: FileText,
        keywords: 'cv pdf',
        run: () => window.open(personal.resumeUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        key: 'resume-download',
        label: 'Download resume',
        group: 'Resume',
        Icon: Download,
        keywords: 'cv pdf download',
        run: () => {
          const link = document.createElement('a');
          link.href = personal.resumeUrl;
          link.download = '';
          link.click();
        },
      },
      {
        key: 'theme',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
        group: 'Actions',
        Icon: theme === 'dark' ? Sun : Moon,
        keywords: 'theme appearance dark light',
        run: toggleTheme,
      },
      {
        key: 'contact-mail',
        label: `Email ${personal.email}`,
        group: 'Contact',
        Icon: Mail,
        keywords: 'email mail contact',
        run: () => { window.open(`mailto:${personal.email}`, '_self'); },
      },
    ];

    socials.forEach((social) => {
      base.push({
        key: `social-${social.name}`,
        label: `Open ${social.name}`,
        hint: social.handle,
        group: 'Profiles',
        Icon: social.icon === 'github' ? Github : social.icon === 'linkedin' ? Linkedin : ExternalLink,
        keywords: `${social.name} ${social.handle} profile`,
        run: () => window.open(social.href, '_blank', 'noopener,noreferrer'),
      });
    });

    skills.forEach((group) => {
      group.skills.forEach((skill) => {
        base.push({
          key: `skill-${group.id}-${skill.name}`,
          label: skill.name,
          hint: `${group.name} skill`,
          group: 'Technologies',
          Icon: Layers,
          keywords: `${skill.name} ${group.name} technology`,
          run: () => {
            navigate('/#skills');
            const el = document.getElementById('skills');
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
          },
        });
      });
    });

    return base;
  }, [projects, socials, personal, skills, navigate, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 30);
    return items
      .filter((item) => `${item.label} ${item.hint || ''} ${item.keywords} ${item.group}`.toLowerCase().includes(q))
      .slice(0, 40);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setIndex(0);
  }, [open]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setIndex((i) => (filtered.length ? Math.min(i + 1, filtered.length - 1) : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const item = filtered[index];
        if (item) {
          item.run();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, index, onClose]);

  useEffect(() => {
    const node = listRef.current?.querySelector(`[data-index="${index}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          data-print-hide
          ref={dialogRef}
          className="fixed inset-0 z-[130] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line/15 bg-bg shadow-soft"
          >
            <div className="flex items-center gap-3 border-b border-line/10 px-4">
              <Search className="h-4 w-4 shrink-0 text-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sections, projects, technologies…"
                className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint"
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-results"
                aria-activedescendant={filtered[index] ? optionId(filtered[index].key) : undefined}
              />
              <kbd className="shrink-0 rounded border border-line/15 bg-panel2 px-1.5 py-0.5 font-mono text-[9px] text-faint">esc</kbd>
            </div>

            <div id="palette-results" ref={listRef} className="max-h-[52vh] overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-faint">No results for “{query}”.</p>
              ) : (
                filtered.map((item, itemIndex) => {
                  const showGroup = item.group !== lastGroup;
                  lastGroup = item.group;
                  const Icon = item.Icon;
                  return (
                    <div key={item.key}>
                      {showGroup ? (
                        <p className="px-3 pb-1 pt-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-faint">{item.group}</p>
                      ) : null}
                      <button
                        type="button"
                        id={optionId(item.key)}
                        role="option"
                        aria-selected={itemIndex === index}
                        data-index={itemIndex}
                        onMouseEnter={() => setIndex(itemIndex)}
                        onClick={() => {
                          item.run();
                          onClose();
                        }}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                          itemIndex === index ? 'bg-panel2 text-ink' : 'text-muted hover:bg-panel2/60',
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-faint" />
                        <span className="min-w-0 flex-1 truncate text-sm">{item.label}</span>
                        {item.hint ? <span className="hidden truncate text-[11px] text-faint sm:block">{item.hint}</span> : null}
                        {itemIndex === index ? <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-faint" /> : <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0" />}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line/10 px-4 py-2 text-[10px] text-faint">
              <span>↑ ↓ navigate · ↵ open</span>
              <span className="flex items-center gap-1"><Command className="h-3 w-3" />K</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
