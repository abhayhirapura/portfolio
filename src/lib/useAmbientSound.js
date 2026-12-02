import { useEffect, useRef } from 'react';

/**
 * A very quiet, synthesised room tone. No audio file is downloaded and no
 * third-party script is involved. Browsers require a user gesture, so a
 * first interaction resumes the audio context if it starts suspended.
 */
export function useAmbientSound(enabled) {
  const contextRef = useRef(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return undefined;

    let context;
    let sources = [];
    try {
      context = new AudioContextClass();
      contextRef.current = context;

      const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 2), context.sampleRate);
      const channel = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < channel.length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        channel[i] = last * 3.2;
      }

      const noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const noiseFilter = context.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.value = 420;
      noiseFilter.Q.value = 0.55;

      const noiseGain = context.createGain();
      noiseGain.gain.value = 0.0001;

      noise.connect(noiseFilter).connect(noiseGain).connect(context.destination);

      const hum = context.createOscillator();
      hum.type = 'sine';
      hum.frequency.value = 56;

      const humGain = context.createGain();
      humGain.gain.value = 0.0001;
      hum.connect(humGain).connect(context.destination);

      const now = context.currentTime;
      noiseGain.gain.exponentialRampToValueAtTime(0.032, now + 1.4);
      humGain.gain.exponentialRampToValueAtTime(0.014, now + 1.4);

      noise.start();
      hum.start();
      sources = [noise, hum];

      const resume = () => {
        if (context.state === 'suspended') context.resume().catch(() => {});
      };
      resume();
      window.addEventListener('pointerdown', resume, { once: true });
      window.addEventListener('keydown', resume, { once: true });

      return () => {
        window.removeEventListener('pointerdown', resume);
        window.removeEventListener('keydown', resume);
        const t = context.currentTime;
        try {
          noiseGain.gain.cancelScheduledValues(t);
          noiseGain.gain.setValueAtTime(noiseGain.gain.value, t);
          noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          humGain.gain.cancelScheduledValues(t);
          humGain.gain.setValueAtTime(humGain.gain.value, t);
          humGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        } catch {
          /* best effort fade out */
        }
        sources.forEach((source) => {
          try {
            source.stop(t + 0.45);
          } catch {
            /* already stopped */
          }
        });
        window.setTimeout(() => context.close().catch(() => {}), 700);
        contextRef.current = null;
      };
    } catch {
      context?.close?.().catch(() => {});
      return undefined;
    }
  }, [enabled]);

  return contextRef;
}
