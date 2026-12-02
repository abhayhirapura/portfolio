import { useRef, useState } from 'react';
import { motion, useReducedMotion as useFramerReducedMotion } from 'framer-motion';
import { Github, Linkedin, Mail, Phone, Check, Copy, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/cn';

export function Monogram({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="APSR monogram"
    >
      <rect width="64" height="64" rx="15" fill="currentColor" className="text-elev" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="rgb(var(--c-accent))" strokeOpacity="0.35" />
      <path
        d="M20 44 L32 18 L44 44"
        fill="none"
        stroke="rgb(var(--c-accent))"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M25.5 36 H38.5" stroke="rgb(var(--c-accent))" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="32" cy="18" r="2.6" fill="rgb(var(--c-accent))" />
    </svg>
  );
}

export function LeetCodeIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.414l-9.777 9.778a1.375 1.375 0 0 0 0 1.945l1.9 1.9a1.375 1.375 0 0 0 1.95 0l9.777-9.778a1.375 1.375 0 0 0 0-1.945l-1.9-1.9a1.372 1.372 0 0 0-.989-.414zM12.43 5.218L6.29 11.357a1.375 1.375 0 0 0 0 1.945l1.9 1.9a1.375 1.375 0 0 0 1.95 0l6.14-6.14a1.375 1.375 0 0 0 0-1.945l-1.9-1.9a1.372 1.372 0 0 0-.95-.4zM22 13.483a1.374 1.374 0 0 0-.414-.961l-1.9-1.9a1.375 1.375 0 0 0-1.945 0l-6.14 6.14a1.375 1.375 0 0 0 0 1.945l1.9 1.9a1.375 1.375 0 0 0 1.945 0l6.14-6.14a1.374 1.374 0 0 0 .414-.984z" />
    </svg>
  );
}

export function CodolioIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 8.5 6 12l3 3.5M15 8.5 18 12l-3 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  phone: Phone,
  leetcode: LeetCodeIcon,
  codolio: CodolioIcon,
};

export function SocialIcon({ icon, className = 'h-4 w-4' }) {
  const Component = ICON_MAP[icon] || ArrowUpRight;
  return <Component className={className} />;
}

export function Reveal({ children, delay = 0, y = 18, className = '', once = true, as = 'div' }) {
  const reduce = useFramerReducedMotion();
  const MotionTag = motion[as] || motion.div;
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <MotionTag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

export function Magnetic({ children, strength = 14, className = '' }) {
  const ref = useRef(null);
  const reduce = useFramerReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (event) => {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: x * strength, y: y * strength });
  };

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}

export function TiltCard({ children, className = '', max = 7 }) {
  const ref = useRef(null);
  const reduce = useFramerReducedMotion();
  const [style, setStyle] = useState({});
  const [glow, setGlow] = useState({ x: 50, y: 50 });

  const onMove = (event) => {
    if (reduce || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setStyle({
      transform: `perspective(1100px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`,
    });
    setGlow({ x: px * 100, y: py * 100 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        setStyle({ transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg)' });
        setGlow({ x: 50, y: 50 });
      }}
      className={cn('group/tilt tilt-parent', className)}
      style={{ ...style, transition: 'transform 0.45s cubic-bezier(0.16,1,0.3,1)' }}
    >
      <div
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        style={{
          background: `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, rgb(var(--c-accent) / 0.13), transparent 58%)`,
        }}
      />
      {children}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, lead, align = 'left', className = '' }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        align === 'center' && 'items-center text-center',
        className,
      )}
    >
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <h2 className="section-title text-balance">{title}</h2>
      {lead ? <p className="prose-muted max-w-2xl text-pretty">{lead}</p> : null}
    </div>
  );
}

export function StatusDot({ label = 'Available', tone = 'good' }) {
  const color = tone === 'good' ? 'bg-good' : tone === 'accent' ? 'bg-accent' : 'bg-muted';
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
      <span className="relative flex h-2 w-2">
        <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', color)} />
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', color)} />
      </span>
      {label}
    </span>
  );
}

export function CopyButton({ value, label = 'Copy', copiedLabel = 'Copied', className = '' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" onClick={copy} className={cn('btn-quiet', className)} aria-live="polite">
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? copiedLabel : label}
    </button>
  );
}

export function ExternalLink({ href, children, className = '', label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className}
    >
      {children}
    </a>
  );
}
