import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../lib/useLocalStorage';

const StudioContext = createContext(null);

export function StudioProvider({ children }) {
  const [introSeen, setIntroSeen] = useLocalStorage('apsr.introSeen', false);
  const [lampOn, setLampOn] = useLocalStorage('apsr.lampOn', true);
  const [soundOn, setSoundOn] = useLocalStorage('apsr.soundOn', false);

  const completeIntro = useCallback(() => setIntroSeen(true), [setIntroSeen]);
  const resetIntro = useCallback(() => setIntroSeen(false), [setIntroSeen]);
  const toggleLamp = useCallback(() => setLampOn((v) => !v), [setLampOn]);
  const toggleSound = useCallback(() => setSoundOn((v) => !v), [setSoundOn]);

  const value = useMemo(
    () => ({
      introSeen,
      completeIntro,
      resetIntro,
      lampOn,
      setLampOn,
      toggleLamp,
      soundOn,
      setSoundOn,
      toggleSound,
    }),
    [introSeen, completeIntro, resetIntro, lampOn, setLampOn, toggleLamp, soundOn, setSoundOn, toggleSound],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
