import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, TerminalSquare } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useTheme } from '../context/ThemeContext';
import { useReducedMotion } from '../lib/useReducedMotion';
import { terminalCommands } from '../data/portfolio';
import { cn } from '../lib/cn';

function buildResponses({ personal, projects, experience, education, skills }) {
  const projectLines = projects.map((p, i) => `  ${i + 1}. ${p.name} [${p.status}] — ${p.category}\n     /projects/${p.slug}`);
  return {
    help: [
      'Available commands:',
      '  help        show this list',
      '  whoami      identity and availability',
      '  about       professional summary',
      '  skills      grouped technical skills',
      `  projects    the ${projects.length} public projects`,
      '  experience  professional experience',
      '  education   academic record',
      '  github      open GitHub profile',
      '  linkedin    open LinkedIn profile',
      '  leetcode    open LeetCode profile',
      '  codolio     open Codolio profile',
      '  resume      open the updated resume',
      '  contact     email, phone and location',
      '  theme       toggle the theme; or `theme light` / `theme dark`',
      '  clear       clear the terminal',
      '  exit        close the session',
      '',
      'Tip: use ↑ ↓ for history and Tab to complete commands.',
    ].join('\n'),
    whoami: `${personal.name}\n${personal.designation}\n${personal.location}\nStatus: ${personal.availability}`,
    about: personal.summary,
    skills: skills
      .map((group) => `${group.name}: ${group.skills.map((s) => s.name).join(', ')}`)
      .join('\n'),
    projects: [`Public projects (${projects.length}):`, ...projectLines, '', 'Open a case study with: open <slug>'].join('\n'),
    experience: experience
      .map((job) => `${job.role} — ${job.company}\n  ${job.start} – ${job.end} · ${job.location}\n  ${job.summary}`)
      .join('\n\n'),
    education: education
      .map((entry) => `${entry.institution} — ${entry.degree}\n  ${entry.duration} · ${entry.scoreLabel}: ${entry.score}`)
      .join('\n\n'),
    contact: `Email: ${personal.email}\nPhone: ${personal.phone}\nLocation: ${personal.location}`,
    github: 'Opening GitHub profile…',
    linkedin: 'Opening LinkedIn profile…',
    leetcode: 'Opening LeetCode profile…',
    codolio: 'Opening Codolio profile…',
    resume: 'Opening the updated resume PDF…',
  };
}

export default function DeveloperTerminal() {
  const { personal, projects, experience, education, skills, socials } = useSiteContent();
  const { toggleTheme, setTheme } = useTheme();
  const reduce = useReducedMotion();
  const responses = useMemo(
    () => buildResponses({ personal, projects, experience, education, skills }),
    [personal, projects, experience, education, skills],
  );

  const [lines, setLines] = useState([
    { kind: 'system', text: 'APSR studio shell — restricted portfolio interface. Type `help` to begin.' },
  ]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [exited, setExited] = useState(false);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const print = (text, kind = 'output') => setLines((current) => [...current, { kind, text }]);

  const openUrl = (url) => {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const run = (raw) => {
    const input = raw.trim();
    if (!input) return;
    print(`abhay@studio ~ % ${input}`, 'command');
    setHistory((current) => [...current, input]);
    setHistoryIndex(-1);
    setValue('');

    const [command, ...args] = input.toLowerCase().split(/\s+/);
    const target = args[0];

    if (command === 'clear') {
      setLines([]);
      return;
    }
    if (command === 'exit') {
      setExited(true);
      print('Session closed. Press “New session” to start again.', 'system');
      return;
    }
    if (command === 'theme') {
      if (target === 'light' || target === 'dark') {
        setTheme(target);
        print(`Theme set to ${target}.`, 'system');
      } else {
        toggleTheme();
        print('Theme toggled.', 'system');
      }
      return;
    }
    if (command === 'open') {
      const project = projects.find((p) => p.slug === target);
      if (!project) {
        print(`Project not found: ${target || '(missing slug)'}. Try \`projects\`.`, 'error');
      } else {
        window.location.assign(`/projects/${project.slug}`);
      }
      return;
    }
    if (command === 'sudo') {
      print('Nice try. This shell only knows the portfolio. Nothing arbitrary is executed here.', 'system');
      return;
    }
    if (command === 'hello' || command === 'hi') {
      print(`Hello, and welcome to the studio. ${personal.firstName} builds full-stack and AI applications. Type \`projects\`.`);
      return;
    }
    if (command === 'github' || command === 'linkedin' || command === 'leetcode' || command === 'codolio' || command === 'resume') {
      const social = socials.find((s) => s.icon === command);
      const url = command === 'resume' ? personal.resumeUrl : social?.href;
      if (!url) {
        print(`No verified URL is configured for ${command}.`, 'error');
        return;
      }
      openUrl(url);
      print(responses[command], 'system');
      return;
    }
    if (command === 'contact') {
      print(responses.contact);
      return;
    }
    if (responses[command]) {
      print(responses[command]);
      return;
    }
    print(`Command not found: ${command}. Type \`help\` for the available commands.`, 'error');
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (exited) return;
      run(value);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!history.length) return;
      const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex < 0) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(-1);
        setValue('');
      } else {
        setHistoryIndex(next);
        setValue(history[next]);
      }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const match = terminalCommands.find((cmd) => cmd.startsWith(value.toLowerCase()) && cmd !== value.toLowerCase());
      if (match) setValue(match);
    }
  };

  return (
    <section id="terminal" className="relative border-y border-line/10 bg-panel2/25 px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">07 — Terminal</span>
            <h2 className="section-title mt-3">A portfolio you can query.</h2>
            <p className="prose-muted mt-3 max-w-xl">
              A sandboxed interface with a fixed set of commands. It never executes shell commands,
              JavaScript or operating-system calls — only curated portfolio responses.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['help', 'whoami', 'projects', 'resume', 'theme'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  setExited(false);
                  run(cmd);
                }}
                className="rounded-full border border-line/15 bg-panel/60 px-3 py-1.5 font-mono text-[10px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-line/15 bg-[#0b0c0f] shadow-soft">
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#14161a] px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="flex items-center gap-1.5 text-[10px] text-white/45">
              <TerminalSquare className="h-3 w-3" /> abhay@studio — zsh
            </span>
            <span className="ml-auto text-[9px] uppercase tracking-[0.18em] text-white/25">Restricted</span>
          </div>

          <div
            ref={scrollRef}
            className="h-[340px] overflow-y-auto p-4 font-mono text-[12px] leading-6 sm:h-[380px] sm:p-5"
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            onClick={() => inputRef.current?.focus()}
          >
            {lines.map((line, index) => (
              <pre
                key={`${index}-${line.text.slice(0, 12)}`}
                className={cn(
                  'whitespace-pre-wrap break-words',
                  line.kind === 'command' && 'text-[#f5b544]',
                  line.kind === 'error' && 'text-[#ff7a7a]',
                  line.kind === 'system' && 'text-[#9fb7ff]',
                  line.kind === 'output' && 'text-white/70',
                )}
              >
                {line.text}
              </pre>
            ))}

            {!exited ? (
              <div className="mt-2 flex items-center gap-2">
                <span className="shrink-0 text-[#5cff9d]">abhay@studio</span>
                <span className="shrink-0 text-white/40">~ %</span>
                <input
                  ref={inputRef}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  onKeyDown={onKeyDown}
                  className="min-w-0 flex-1 bg-transparent text-white/90 caret-[#f5b544] outline-none"
                  aria-label="Terminal command input"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  placeholder="type a command…"
                />
                <CornerDownLeft className="h-3.5 w-3.5 text-white/25" />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setExited(false);
                  setLines([{ kind: 'system', text: 'New session started. Type `help`.' }]);
                  setTimeout(() => inputRef.current?.focus(), 0);
                }}
                className="mt-3 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/70 hover:border-[#f5b544]/50 hover:text-white"
              >
                New session
              </button>
            )}
          </div>
          <div className="border-t border-white/10 bg-[#14161a] px-4 py-2 text-[9px] text-white/30">
            {reduce ? 'Reduced motion enabled' : 'Use ↑ ↓ for history · Tab to complete'} · No arbitrary execution
          </div>
        </div>
      </div>
    </section>
  );
}
