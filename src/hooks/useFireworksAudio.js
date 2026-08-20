import { useRef, useState, useCallback, useEffect } from 'react';
import { playLaunch, playExplosion, playCrackle } from '../utils/audioSynth.js';

export default function useFireworksAudio() {
  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const volumeRef = useRef(0.5);
  const [volume, setVolumeState] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const initializedRef = useRef(false);

  const init = useCallback(() => {
    if (initializedRef.current) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain();
      master.gain.value = volumeRef.current;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
      initializedRef.current = true;
    } catch (e) {
      console.warn('Web Audio API not available:', e);
    }
  }, []);

  useEffect(() => {
    const handleInteraction = () => {
      init();
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [init]);

  const setVolume = useCallback((v) => {
    volumeRef.current = v;
    setVolumeState(v);
    if (masterRef.current) {
      masterRef.current.gain.value = muted ? 0 : v;
    }
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const newMuted = !prev;
      if (masterRef.current) {
        masterRef.current.gain.value = newMuted ? 0 : volumeRef.current;
      }
      return newMuted;
    });
  }, []);

  const launchSound = useCallback(() => {
    if (!ctxRef.current || muted) return;
    playLaunch(ctxRef.current, masterRef.current);
  }, [muted]);

  const explosionSound = useCallback(() => {
    if (!ctxRef.current || muted) return;
    playExplosion(ctxRef.current, masterRef.current);
  }, [muted]);

  const crackleSound = useCallback(() => {
    if (!ctxRef.current || muted) return;
    playCrackle(ctxRef.current, masterRef.current);
  }, [muted]);

  return {
    volume,
    setVolume,
    muted,
    toggleMute,
    launchSound,
    explosionSound,
    crackleSound,
    init,
  };
}
