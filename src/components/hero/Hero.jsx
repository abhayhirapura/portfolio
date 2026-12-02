import { motion } from 'framer-motion';
import { ArrowRight, Download, FileText, Mail, Sparkles, MoveDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import Lamp from './Lamp';
import { useStudio } from '../../context/StudioContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { Magnetic, Monogram, SocialIcon, StatusDot } from '../ui/primitives';
import { cn } from '../../lib/cn';

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 76;
  window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

export default function Hero() {
  const { personal, socials } = useSiteContent();
  const { lampOn, toggleLamp } = useStudio();
  const reduce = useReducedMotion();

  const nameWords = personal.name.split(' ');
  const nameLines = [nameWords.slice(0, 2).join(' '), nameWords.slice(2).join(' ')].filter(Boolean);
  const focusSocials = socials.filter((social) => ['github', 'linkedin', 'leetcode', 'codolio', 'mail'].includes(social.icon));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.065, delayChildren: 0.1 } },
  };
  const item = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden px-5 pb-12 pt-20 sm:px-8 sm:pt-24 lg:pb-16"
      aria-label="Introduction"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'var(--ambient)' }} />
      <div className="pointer-events-none absolute inset-0 -z-10 grid-paper opacity-40" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[72vh] transition-opacity duration-700"
        style={{
          background: 'radial-gradient(50% 60% at 72% 10%, rgba(245,181,68,0.16), transparent 70%)',
          opacity: lampOn ? 1 : 0.12,
        }}
      />

      <div className="shell relative">
        <div className="grid items-start gap-9 lg:grid-cols-12 lg:gap-10">
          <motion.div variants={container} initial="hidden" animate="show" className="lg:col-span-7">
            <motion.div variants={item} className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-line/15 bg-panel/60 px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted backdrop-blur">
                <StatusDot label="Open to work" />
                <span className="h-3 w-px bg-line/15" />
                Vadodara, India
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-line/10 px-3 py-1.5 text-[11px] text-faint sm:inline-flex">
                <Sparkles className="h-3 w-3 text-accent" />
                Interactive studio
              </span>
            </motion.div>

            <motion.p variants={item} className="eyebrow mb-3">
              Full Stack Developer · Software Engineer · AI Application Developer
            </motion.p>

            <motion.h1
              variants={item}
              aria-label={personal.name}
              className="display max-w-[13ch] text-[clamp(2.55rem,5.4vw,4.55rem)] leading-[0.92] tracking-[-0.045em] text-ink"
            >
              {nameLines.map((line, index) => {
                const words = line.split(' ');
                const last = words.pop();
                return (
                  <span key={line}>
                    <span className="block" aria-hidden="true">
                      {words.length ? `${words.join(' ')} ` : ''}
                      {index === nameLines.length - 1 ? <span className="italic text-accent">{last}</span> : last}
                    </span>
                    {index < nameLines.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </motion.h1>

            <motion.p variants={item} className="mt-5 max-w-[35rem] text-pretty text-[15px] leading-7 text-muted sm:text-base sm:leading-8">
              I build <span className="font-medium text-ink">intelligent software</span> and digital
              experiences that solve real problems — full-stack products, responsive interfaces and
              AI-powered applications, made with care.
            </motion.p>

            <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-2.5">
              <Magnetic>
                <button type="button" onClick={() => scrollToId('projects')} className="btn-accent group">
                  Explore projects
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </Magnetic>
              <Magnetic strength={10}>
                <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  <FileText className="h-4 w-4" />
                  View resume
                </a>
              </Magnetic>
              <Magnetic strength={10}>
                <a href={personal.resumeUrl} download className="btn-quiet">
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </Magnetic>
              <Magnetic strength={10}>
                <button type="button" onClick={() => scrollToId('contact')} className="btn-quiet">
                  <Mail className="h-4 w-4" />
                  Contact
                </button>
              </Magnetic>
            </motion.div>

            <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-2">
              {focusSocials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="icon-btn"
                  aria-label={`${social.name}: ${social.handle}`}
                  title={`${social.name} · ${social.handle}`}
                >
                  <SocialIcon icon={social.icon} />
                </a>
              ))}
              <span className="ml-1 text-[11px] text-faint">GitHub · LinkedIn · LeetCode · Codolio · Email</span>
            </motion.div>

            <motion.dl
              variants={item}
              className="mt-7 grid max-w-xl grid-cols-3 gap-4 border-t border-line/10 pt-5"
            >
              {[
                { k: 'Focus', v: 'Full stack + AI' },
                { k: 'Studying', v: 'B.Tech CSE, 2027' },
                { k: 'CGPA', v: '7.51' },
              ].map((entry) => (
                <div key={entry.k}>
                  <dt className="text-[10px] uppercase tracking-[0.22em] text-faint">{entry.k}</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{entry.v}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[330px] sm:max-w-[360px] lg:max-w-[370px]">
              <div className="relative flex justify-center pb-5">
                <Lamp on={lampOn} onToggle={toggleLamp} />
              </div>

              <div
                className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] transition-opacity duration-700"
                style={{
                  background: 'radial-gradient(55% 45% at 50% 40%, rgba(245,181,68,0.22), transparent 72%)',
                  opacity: lampOn ? 0.9 : 0.18,
                  filter: 'blur(18px)',
                }}
              />

              <div
                className="relative overflow-hidden rounded-[1.5rem] border border-line/15 bg-panel/70 p-2 shadow-soft backdrop-blur-sm"
                style={{
                  boxShadow: lampOn
                    ? '0 32px 90px -42px rgba(245,181,68,0.52), 0 0 0 1px rgba(255,255,255,0.045)'
                    : '0 30px 80px -48px rgba(0,0,0,0.72)',
                  transition: 'box-shadow 0.6s ease',
                }}
              >
                <div className="flex items-center justify-between gap-3 px-2 pb-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-faint">
                    <span className={cn('h-1.5 w-1.5 rounded-full', lampOn ? 'bg-accent' : 'bg-faint/50')} />
                    Portrait / 01
                  </span>
                  <span className="font-mono text-[9px] text-faint">Vadodara · IN</span>
                </div>

                <div className="relative overflow-hidden rounded-[1.1rem] bg-elev">
                  <div
                    className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-700"
                    style={{
                      background:
                        'radial-gradient(62% 48% at 50% 4%, rgba(255,219,145,0.28), rgba(245,181,68,0.08) 48%, transparent 72%), linear-gradient(to top, rgba(8,9,11,0.42), transparent 46%)',
                      opacity: lampOn ? 1 : 0.16,
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.055)_48%,transparent_64%)]" />
                  <picture data-profile-photo>
                    <source srcSet={personal.profileImageWebp} type="image/webp" />
                    <img
                      src={personal.profileImage}
                      alt={`Portrait of ${personal.name}`}
                      width="1536"
                      height="1536"
                      loading="eager"
                      fetchPriority="high"
                      className={cn(
                        'aspect-[4/5] w-full object-cover object-[50%_18%] transition-all duration-700',
                        lampOn ? 'brightness-[1.04] contrast-[1.02]' : 'brightness-[0.78] saturate-[0.9]',
                      )}
                    />
                  </picture>

                  <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3.5">
                    <div className="min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 backdrop-blur-md">
                      <p className="text-[9px] uppercase tracking-[0.24em] text-white/55">Studio portrait</p>
                      <p className="text-[10px] font-medium leading-4 text-white sm:text-xs">{personal.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleLamp}
                      aria-pressed={lampOn}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 text-[10px] font-medium uppercase tracking-[0.16em] text-white/80 backdrop-blur-md transition-colors hover:text-white"
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', lampOn ? 'bg-accent' : 'bg-white/30')} />
                      {lampOn ? 'Light on' : 'Light off'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-2xl border border-line/10 bg-panel/50 px-4 py-2.5 text-xs text-muted backdrop-blur-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <Monogram size={20} />
                  <span className="truncate font-medium text-ink">APSR Studio</span>
                </span>
                <button
                  type="button"
                  onClick={toggleLamp}
                  className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted transition-colors hover:text-accent"
                >
                  <MoveDown className="h-3.5 w-3.5" />
                  Pull the cord
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line/10 pt-5 text-[11px] text-faint">
          <span className="uppercase tracking-[0.28em]">Scroll to explore the studio</span>
          <Link to="/recruiter" className="link-underline text-xs font-medium text-muted">
            Recruiter mode — quick profile
          </Link>
        </div>
      </div>
    </section>
  );
}
