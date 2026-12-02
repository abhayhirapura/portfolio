import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocalStorage } from '../lib/useLocalStorage';

const ThemeContext = createContext(null);

const prefersLight = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-color-scheme: light)').matches;

export function ThemeProvider({ children }) {
  const [stored, setStored] = useLocalStorage('apsr.theme', null);
  const [theme, setThemeState] = useState(() => stored || (prefersLight() ? 'light' : 'dark'));

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
  }, [theme]);

  const setTheme = useCallback(
    (next) => {
      const commit = () => {
        setThemeState(next);
        setStored(next);
      };
      const canAnimate =
        typeof document !== 'undefined' &&
        typeof document.startViewTransition === 'function' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (canAnimate) {
        document.startViewTransition(() => {
          flushSync(commit);
        });
      } else {
        commit();
      }
    },
    [setStored],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
