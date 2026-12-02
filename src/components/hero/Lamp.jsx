import { useRef, useState } from 'react';
import {
  motion,
  useAnimationControls,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { cn } from '../../lib/cn';

export default function Lamp({ on, onToggle, className = '' }) {
  const reduce = useReducedMotion();
  const [pulling, setPulling] = useState(false);
  const pullValue = useMotionValue(0);
  const springPull = useSpring(pullValue, { stiffness: 420, damping: 34, mass: 0.55 });
  const shadeRotate = useTransform(springPull, [0, 36], [0, 2.2]);
  const cordStretch = useTransform(springPull, [0, 36], [1, 1.12]);
  const shadeControls = useAnimationControls();
  const startY = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(false);

  const toggle = () => {
    onToggle();
    if (!reduce) {
      shadeControls.start({
        rotate: [0, -1.9, 1.3, -0.7, 0],
        transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
      });
    }
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging.current = true;
    moved.current = false;
    startY.current = event.clientY;
    setPulling(true);
    pullValue.set(0);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (!dragging.current) return;
    const delta = Math.max(0, Math.min(36, event.clientY - startY.current));
    if (delta > 4) moved.current = true;
    pullValue.set(delta);
  };

  const finishPull = (shouldToggle = true) => {
    if (!dragging.current) return;
    dragging.current = false;
    const pulledFarEnough = pullValue.get() > 20;
    pullValue.set(0);
    setPulling(false);
    if (shouldToggle && (pulledFarEnough || !moved.current)) toggle();
  };

  return (
    <div className={cn('relative z-20 flex w-full justify-center', className)}>
      <div className="pointer-events-auto relative flex w-full max-w-md flex-col items-center">
        <div className="relative flex flex-col items-center">
          <motion.div animate={shadeControls} style={{ transformOrigin: 'top center' }} className="flex flex-col items-center">
            <div className="h-14 w-px bg-gradient-to-b from-transparent via-line/25 to-line/45" />

            <motion.div style={{ rotate: shadeRotate, transformOrigin: 'top center' }} className="relative flex flex-col items-center">
              <div className="relative">
                <div className="mx-auto h-1.5 w-14 rounded-full bg-[linear-gradient(90deg,#3a3020,#8a6d3c_45%,#4a3b25)] shadow-[0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.5)]" />
                <div
                  data-lamp-shade
                  className="relative mt-0.5 h-[70px] w-[132px] overflow-hidden"
                  style={{
                    clipPath: 'polygon(13% 0, 87% 0, 100% 100%, 0 100%)',
                    background: on
                      ? 'linear-gradient(180deg, #5a4a31 0%, #332a1d 34%, #19150f 78%, #0e0c09 100%)'
                      : 'linear-gradient(180deg, #34343a 0%, #222226 40%, #121214 100%)',
                    boxShadow: on
                      ? 'inset 0 1px 0 rgba(255,240,205,0.24), inset 0 -18px 28px rgba(0,0,0,0.5), 0 20px 36px -20px rgba(245,181,68,0.55)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -18px 28px rgba(0,0,0,0.6)',
                    transition: 'background 0.55s ease, box-shadow 0.55s ease',
                  }}
                >
                  <div
                    className="absolute inset-x-3 top-0 h-px"
                    style={{ background: on ? 'rgba(255,226,166,0.55)' : 'rgba(255,255,255,0.1)' }}
                  />
                  <div className="absolute inset-x-4 top-2 h-px bg-white/5" />
                  <div className="absolute inset-x-5 bottom-2 h-px bg-white/10" />
                  <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_18%,rgba(255,255,255,0.07)_46%,transparent_68%)]" />
                  <span className="absolute left-[18%] top-[30%] h-1 w-1 rounded-full bg-black/40" />
                  <span className="absolute right-[18%] top-[30%] h-1 w-1 rounded-full bg-black/40" />
                </div>

                <motion.div
                  aria-hidden="true"
                  className="absolute left-1/2 top-full h-4 w-4 -translate-x-1/2 rounded-full"
                  animate={{
                    backgroundColor: on ? '#fff3cc' : '#3d3d40',
                    boxShadow: on
                      ? '0 0 10px 4px rgba(255,229,164,0.95), 0 0 44px 18px rgba(245,181,68,0.5), 0 0 110px 42px rgba(245,181,68,0.18)'
                      : 'none',
                  }}
                  transition={{ duration: reduce ? 0 : 0.55 }}
                />
              </div>

              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute top-[74px] blur-[12px]"
                style={{
                  left: '50%',
                  marginLeft: -195,
                  width: 390,
                  height: 340,
                  background:
                    'radial-gradient(52% 44% at 50% 0%, rgba(255,222,154,0.28), rgba(245,181,68,0.09) 48%, transparent 74%)',
                  clipPath: 'polygon(43% 0, 57% 0, 100% 100%, 0 100%)',
                }}
                animate={{ opacity: on ? 1 : 0, scaleY: on ? 1 : 0.97 }}
                transition={{ duration: 0.65 }}
              />
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute top-[76px] h-[300px] w-[290px]"
                style={{
                  left: '50%',
                  marginLeft: -145,
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,229,166,0.1) 42%, rgba(255,229,166,0.16) 50%, rgba(255,229,166,0.1) 58%, transparent)',
                  clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)',
                  mixBlendMode: 'screen',
                }}
                animate={{ opacity: on ? 1 : 0 }}
                transition={{ duration: 0.65 }}
              />
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute top-[78px] h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,228,160,0.38),transparent_68%)] blur-2xl"
                style={{ left: '50%', marginLeft: -48 }}
                animate={{ opacity: on ? [0.65, 0.8, 0.68] : 0 }}
                transition={{ duration: 6, repeat: on && !reduce ? Infinity : 0, ease: 'easeInOut' }}
              />
            </motion.div>
          </motion.div>

          <motion.button
            type="button"
            data-lamp-cord
            role="switch"
            aria-checked={on}
            aria-label={on ? 'Turn off studio lamp' : 'Turn on studio lamp'}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => finishPull(true)}
            onPointerCancel={() => finishPull(false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle();
              }
            }}
            style={{ y: springPull }}
            className="group relative mt-1 flex cursor-grab touch-none flex-col items-center focus:outline-none active:cursor-grabbing"
            title={on ? 'Pull the cord to dim the lamp' : 'Pull the cord to light the studio'}
          >
            <motion.span
              className="h-10 w-px origin-top bg-gradient-to-b from-line/25 to-line/45"
              style={{ scaleY: cordStretch }}
            />
            <span
              className={cn(
                'h-4 w-2.5 rounded-full border transition-colors duration-300',
                on
                  ? 'border-accent/80 bg-accent/90 shadow-[0_0_14px_rgba(245,181,68,0.55)]'
                  : 'border-line/30 bg-panel2',
              )}
            />
            <span
              className={cn(
                'absolute left-full top-11 ml-3 whitespace-nowrap text-[9px] uppercase tracking-[0.26em] transition-colors',
                pulling ? 'text-accent' : 'text-faint group-hover:text-accent',
              )}
            >
              {pulling ? 'Release to switch' : on ? 'Pull to dim' : 'Pull to light'}
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
