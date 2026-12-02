import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useAmbientSound } from '../../lib/useAmbientSound';
import { useFocusTrap } from '../../lib/useFocusTrap';
import { Monogram } from '../ui/primitives';

const DUST = [
  { left: '18%', top: '30%', size: 2, delay: 0.2 },
  { left: '28%', top: '62%', size: 1.5, delay: 0.8 },
  { left: '42%', top: '22%', size: 1, delay: 1.4 },
  { left: '57%', top: '46%', size: 2, delay: 0.5 },
  { left: '68%', top: '26%', size: 1.5, delay: 1.1 },
  { left: '76%', top: '58%', size: 1, delay: 0.3 },
  { left: '36%', top: '72%', size: 1.5, delay: 1.7 },
  { left: '64%', top: '74%', size: 2, delay: 1.3 },
];

export default function StudioEntrance() {
  const { introSeen, completeIntro, soundOn, toggleSound } = useStudio();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(!introSeen);
  const [phase, setPhase] = useState('closed');
  const enterRef = useRef(null);

  useAmbientSound(soundOn);

  useEffect(() => {
    setOpen(!introSeen);
    setPhase('closed');
  }, [introSeen]);

  const enter = () => {
    if (reduce) {
      completeIntro();
      setOpen(false);
      return;
    }
    setPhase('opening');
    window.setTimeout(() => {
      completeIntro();
      setOpen(false);
    }, 1120);
  };

  const skip = () => {
    completeIntro();
    setOpen(false);
  };

  const dialogRef = useFocusTrap(open, { onEscape: skip, initialFocus: enterRef });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="entrance"
          data-print-hide
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#07080a]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          role="dialog"
          aria-modal="true"
          aria-label="Studio entrance"
          ref={dialogRef}
        >
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
            style={{
              background:
                'radial-gradient(70% 60% at 50% 58%, rgba(245,181,68,0.30), rgba(245,181,68,0.05) 45%, transparent 70%)',
              opacity: phase === 'closed' ? 0.5 : 1,
            }}
          />

          <div className="absolute inset-0 grid-paper opacity-40" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(245,181,68,0.2),transparent_68%)] blur-3xl" />

          <button
            type="button"
            onClick={skip}
            className="absolute right-5 top-5 z-20 rounded-full border border-[#3a342a] bg-black/20 px-4 py-2 text-[11px] font-medium text-[#c9c2b2] backdrop-blur-sm transition-colors hover:border-[#6b5c3c] hover:text-[#f5e6c8] sm:right-8 sm:top-8"
          >
            Skip intro
          </button>

          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6 text-center">
            <div className="mb-8 flex items-center gap-3 text-[#e8e3d6]">
              <Monogram size={40} />
              <div className="text-left">
                <p className="font-display text-lg leading-none">Abhay Pratap Singh Rajawat</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.32em] text-[#a5a091]">
                  Developer Studio
                </p>
              </div>
            </div>

            <div className="relative mb-8 h-[300px] w-full max-w-md sm:h-[360px]" style={{ perspective: '1400px' }}>
              <div className="pointer-events-none absolute -inset-x-10 -bottom-8 h-20 rounded-[50%] bg-black/70 blur-2xl" />
              <div
                className="absolute inset-0 rounded-t-[190px] border border-[#3a342a] bg-[#08090b]"
                style={{ boxShadow: '0 0 0 1px rgba(245,181,68,0.08), 0 40px 120px rgba(0,0,0,0.7)' }}
              >
                <div className="absolute inset-3 rounded-t-[180px] border border-[#2a251d]" />
                <div className="absolute inset-0 overflow-hidden rounded-t-[190px]">
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(58% 58% at 50% 54%, rgba(255,222,150,0.92), rgba(245,181,68,0.34) 42%, rgba(20,16,10,0.1) 78%)',
                    }}
                    animate={{ opacity: phase === 'opening' ? 1 : 0.22, scale: phase === 'opening' ? 1.06 : 1 }}
                    transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="font-display text-5xl text-[#f5e6c8] sm:text-6xl">APSR</p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.4em] text-[#8d8676]">
                        Workroom No. 04
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute inset-0 z-10 flex" style={{ transformStyle: 'preserve-3d' }}>
                <motion.div
                  className="relative h-full w-1/2 origin-left overflow-hidden rounded-tl-[190px] border-r border-[#443b2c] bg-[linear-gradient(105deg,#211b12_0%,#16130e_52%,#0e0c09_100%)]"
                  animate={phase === 'opening' ? { rotateY: -112, opacity: 0.86 } : { rotateY: 0 }}
                  transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute inset-4 rounded-tl-[170px] border border-[#3c3223]" />
                  <div className="absolute inset-x-8 top-8 h-px bg-white/5" />
                  <div className="absolute bottom-8 left-8 right-8 h-px bg-white/5" />
                  <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5b4a2f] shadow-[inset_0_1px_0_rgba(255,240,205,0.1)]">
                    <div className="absolute right-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-[linear-gradient(180deg,#b58a4c,#6b522c)]" />
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.04)_50%,transparent_66%)]" />
                </motion.div>
                <motion.div
                  className="relative h-full w-1/2 origin-right overflow-hidden rounded-tr-[190px] border-l border-[#443b2c] bg-[linear-gradient(255deg,#211b12_0%,#16130e_52%,#0e0c09_100%)]"
                  animate={phase === 'opening' ? { rotateY: 112, opacity: 0.86 } : { rotateY: 0 }}
                  transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute inset-4 rounded-tr-[170px] border border-[#3c3223]" />
                  <div className="absolute inset-x-8 top-8 h-px bg-white/5" />
                  <div className="absolute bottom-8 left-8 right-8 h-px bg-white/5" />
                  <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5b4a2f] shadow-[inset_0_1px_0_rgba(255,240,205,0.1)]">
                    <div className="absolute left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-[linear-gradient(180deg,#b58a4c,#6b522c)]" />
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(255deg,transparent_35%,rgba(255,255,255,0.04)_50%,transparent_66%)]" />
                </motion.div>
              </div>

              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 bottom-0 z-20 h-16 rounded-[50%] bg-[radial-gradient(ellipse,rgba(255,222,150,0.36),transparent_70%)] blur-xl"
                animate={{ opacity: phase === 'opening' ? 1 : 0.15, scaleX: phase === 'opening' ? 1.2 : 0.9 }}
                transition={{ duration: 0.9 }}
              />

              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-t-[190px]">
                {DUST.map((particle, index) => (
                  <motion.span
                    key={index}
                    className="absolute rounded-full bg-[#f5d79b]"
                    style={{ left: particle.left, top: particle.top, width: particle.size, height: particle.size }}
                    animate={reduce ? { opacity: 0.35 } : { y: [0, -18, -4], opacity: [0, 0.7, 0] }}
                    transition={{ duration: 5 + index * 0.4, delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            </div>

            <p className="mb-2 max-w-md text-sm leading-relaxed text-[#b6af9f]">
              A small studio of full-stack builds, AI experiments and interfaces that try to be useful.
            </p>
            <p className="mb-8 text-[10px] uppercase tracking-[0.3em] text-[#77705f]">
              {soundOn ? 'Quiet studio room tone · on' : 'Sound is off by default'}
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <button
                ref={enterRef}
                type="button"
                onClick={enter}
                className="group inline-flex items-center gap-2 rounded-full bg-[#f5b544] px-6 py-3 text-sm font-semibold text-[#1a1206] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Enter My Studio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={skip}
                className="rounded-full border border-[#3a342a] px-5 py-3 text-sm font-medium text-[#c9c2b2] transition-colors hover:border-[#6b5c3c] hover:text-[#f5e6c8]"
              >
                Skip intro · recruiter access
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#3a342a] text-[#c9c2b2] transition-colors hover:text-[#f5e6c8]"
                aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
                aria-pressed={soundOn}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
