import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Traps keyboard focus inside a dialog, closes on Escape, locks page scroll
 * and restores focus to the element that opened it.
 */
export function useFocusTrap(active, { onEscape, initialFocus, lockScroll = true } = {}) {
  const containerRef = useRef(null);
  const escapeRef = useRef(onEscape);
  const initialRef = useRef(initialFocus);

  useEffect(() => {
    escapeRef.current = onEscape;
    initialRef.current = initialFocus;
  }, [onEscape, initialFocus]);

  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;

    const container = containerRef.current;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (lockScroll) document.body.style.overflow = 'hidden';

    const getFocusable = () =>
      container ? Array.from(container.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null) : [];

    const focusTimer = window.setTimeout(() => {
      const target = initialRef.current?.current || getFocusable()[0];
      target?.focus?.();
    }, 40);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        escapeRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      if (lockScroll) document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [active, lockScroll]);

  return containerRef;
}
