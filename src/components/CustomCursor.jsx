import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotion } from '../lib/useReducedMotion';

export default function CustomCursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine || reduce) return undefined;
    setEnabled(true);

    const move = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const hide = () => setEnabled(false);
    const show = () => setEnabled(true);

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseleave', hide);
    document.addEventListener('mouseenter', show);
    return () => {
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', hide);
      document.removeEventListener('mouseenter', show);
    };
  }, [reduce, x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        data-print-hide
        className="pointer-events-none fixed left-0 top-0 z-[89] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgb(var(--c-accent)/0.11),transparent_66%)] blur-2xl"
        style={{ x: sx, y: sy, marginLeft: -144, marginTop: -144 }}
      />
      <motion.div
        aria-hidden="true"
        data-print-hide
        className="pointer-events-none fixed left-0 top-0 z-[90] h-7 w-7 rounded-full border border-accent/50 mix-blend-difference"
        style={{ x: sx, y: sy, marginLeft: -14, marginTop: -14 }}
      />
    </>
  );
}
