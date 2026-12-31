import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lush, cinematic Web Audio API arrangement of the timeless public-domain
 * New Year melody "Auld Lang Syne" — arranged for warm felt piano, soft
 * cathedral convolution reverb, stereo detuned string ensemble, and gentle
 * crystalline harmonics. Zero external downloads, instant playback, auto-on.
 *
 * Respects browser autoplay policies gracefully: defaults to Sound On and
 * immediately unlocks/plays on the first user gesture if suspended.
 */

interface MelodyEvent {
  /** Beat offset in beats (quarter note = 1) */
  beat: number;
  /** Frequency in Hz (right hand melody) */
  note: number;
  /** Duration in beats */
  dur: number;
  /** Relative velocity 0..1 */
  vel: number;
}

interface ChordEvent {
  beat: number;
  dur: number;
  bass: number;
  notes: readonly number[];
}

// Key of F Major — warm, golden, nostalgic, deeply resonant on felt piano & strings
const N = {
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
} as const;

const BPM = 68; // Slow, emotional, cinematic ballad tempo
const BEAT_SEC = 60 / BPM;
const LOOP_BEATS = 32; // Full 8-bar verse + chorus phrase

// Expressive "Auld Lang Syne" phrase in F major (with gentle breathing phrasing)
const MELODY: readonly MelodyEvent[] = [
  // Pick-up into Bar 1: "Should old ac-quain-tance..."
  { beat: 0.0, note: N.C4, dur: 1.0, vel: 0.62 },
  // Bar 1
  { beat: 1.0, note: N.F4, dur: 1.45, vel: 0.85 },
  { beat: 2.5, note: N.F4, dur: 0.5, vel: 0.62 },
  { beat: 3.0, note: N.F4, dur: 1.0, vel: 0.78 },
  { beat: 4.0, note: N.A4, dur: 1.0, vel: 0.86 },
  // Bar 2: "...be for-got, and..."
  { beat: 5.0, note: N.G4, dur: 1.45, vel: 0.8 },
  { beat: 6.5, note: N.F4, dur: 0.5, vel: 0.6 },
  { beat: 7.0, note: N.G4, dur: 1.0, vel: 0.74 },
  { beat: 8.0, note: N.A4, dur: 1.0, vel: 0.82 },
  // Bar 3: "...ne-ver brought to..."
  { beat: 9.0, note: N.F4, dur: 1.45, vel: 0.82 },
  { beat: 10.5, note: N.F4, dur: 0.5, vel: 0.6 },
  { beat: 11.0, note: N.A4, dur: 1.0, vel: 0.86 },
  { beat: 12.0, note: N.C5, dur: 1.0, vel: 0.94 },
  // Bar 4: "...mind? ...For"
  { beat: 13.0, note: N.D5, dur: 2.6, vel: 0.98 },
  { beat: 16.0, note: N.D5, dur: 1.0, vel: 0.84 },
  // Bar 5: "auld lang syne, my..."
  { beat: 17.0, note: N.C5, dur: 1.45, vel: 0.9 },
  { beat: 18.5, note: N.A4, dur: 0.5, vel: 0.64 },
  { beat: 19.0, note: N.A4, dur: 1.0, vel: 0.8 },
  { beat: 20.0, note: N.F4, dur: 1.0, vel: 0.76 },
  // Bar 6: "...dear, for auld..."
  { beat: 21.0, note: N.G4, dur: 1.45, vel: 0.8 },
  { beat: 22.5, note: N.F4, dur: 0.5, vel: 0.62 },
  { beat: 23.0, note: N.G4, dur: 1.0, vel: 0.74 },
  { beat: 24.0, note: N.A4, dur: 1.0, vel: 0.82 },
  // Bar 7: "...lang syne..."
  { beat: 25.0, note: N.F4, dur: 1.45, vel: 0.78 },
  { beat: 26.5, note: N.D4, dur: 0.5, vel: 0.62 },
  { beat: 27.0, note: N.D4, dur: 1.0, vel: 0.74 },
  { beat: 28.0, note: N.C4, dur: 1.0, vel: 0.7 },
  // Bar 8: Resolution warm rest
  { beat: 29.0, note: N.F4, dur: 2.8, vel: 0.88 },
];

// Rich warm orchestral harmonies (maj9, add9, sus4 voicings)
const CHORDS: readonly ChordEvent[] = [
  { beat: 0.0, dur: 5.0, bass: N.F2, notes: [N.C3, N.F3, N.A3, N.C4] },        // F
  { beat: 5.0, dur: 4.0, bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },        // C/E feel
  { beat: 9.0, dur: 4.0, bass: N.D3, notes: [N.A3, N.C4, N.F4] },              // Dm7
  { beat: 13.0, dur: 4.0, bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },     // Bbmaj9
  { beat: 17.0, dur: 4.0, bass: N.F2, notes: [N.C3, N.F3, N.A3, N.E4] },       // Fmaj7
  { beat: 21.0, dur: 4.0, bass: N.C3, notes: [N.G3, N.Bb3, N.E4] },            // C7
  { beat: 25.0, dur: 4.0, bass: N.D3, notes: [N.A3, N.D4, N.F4] },             // Dm
  { beat: 29.0, dur: 3.5, bass: N.F2, notes: [N.C3, N.F3, N.A3, N.C4, N.G4] }, // Fadd9
];

/** Builds a silky warm concert-hall impulse response purely in memory */
function createHallImpulse(ctx: AudioContext, duration = 2.8, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      // Soft exponential stereo tail (slight pre-delay feel at very start)
      const fadeIn = Math.min(1, i / (rate * 0.025));
      data[i] = (Math.random() * 2 - 1) * env * fadeIn;
    }
  }
  return impulse;
}

export function useAudio() {
  // Default Sound ON per user preference
  const [enabled, setEnabled] = useState<boolean>(true);
  const [available, setAvailable] = useState<boolean>(true);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const dryBusRef = useRef<GainNode | null>(null);
  const wetBusRef = useRef<ConvolverNode | null>(null);
  const stringsGainRef = useRef<GainNode | null>(null);
  const schedulerRef = useRef<number | null>(null);
  const activeTimersRef = useRef<number[]>([]);
  const enabledRef = useRef<boolean>(true);
  const playingLoopRef = useRef<boolean>(false);
  const phraseCountRef = useRef<number>(0);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setAvailable(false);
      return null;
    }

    try {
      if (!ctxRef.current) {
        const ctx = new AudioCtx();

        const master = ctx.createGain();
        master.gain.value = 0.0;

        // Gentle mastering compressor keeps loudness velvety & never clips on phone speakers
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 24;
        comp.ratio.value = 3.2;
        comp.attack.value = 0.02;
        comp.release.value = 0.25;

        master.connect(comp);
        comp.connect(ctx.destination);

        // Warm convolution reverb bus
        const convolver = ctx.createConvolver();
        convolver.buffer = createHallImpulse(ctx, 3.0, 2.7);
        const wetFilter = ctx.createBiquadFilter();
        wetFilter.type = 'lowpass';
        wetFilter.frequency.value = 2400;

        const wetBus = ctx.createGain();
        wetBus.gain.value = 0.42;
        convolver.connect(wetFilter);
        wetFilter.connect(wetBus);
        wetBus.connect(master);

        const dryBus = ctx.createGain();
        dryBus.gain.value = 0.78;
        dryBus.connect(master);

        const stringsGain = ctx.createGain();
        stringsGain.gain.value = 0.26;
        stringsGain.connect(dryBus);
        stringsGain.connect(convolver);

        ctxRef.current = ctx;
        masterRef.current = master;
        dryBusRef.current = dryBus;
        wetBusRef.current = convolver;
        stringsGainRef.current = stringsGain;
      }
      return ctxRef.current;
    } catch {
      setAvailable(false);
      return null;
    }
  }, []);

  /** Realistic warm felt-piano voice with fundamental, soft harmonics & velocity filter */
  const playFeltPiano = useCallback((freq: number, durSec: number, velocity = 0.75) => {
    const ctx = ctxRef.current;
    const dry = dryBusRef.current;
    const wet = wetBusRef.current;
    if (!ctx || !dry || !wet || ctx.state !== 'running' || !enabledRef.current) return;

    const now = ctx.currentTime;
    const voiceGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    const peakCutoff = 850 + velocity * 1950;
    filter.frequency.setValueAtTime(peakCutoff, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + durSec * 1.15);
    filter.Q.value = 0.65;

    // Slight hammer warmth transient
    const amp = 0.14 * velocity;
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(amp, now + 0.018);
    voiceGain.gain.exponentialRampToValueAtTime(amp * 0.48, now + 0.24);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.35);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc2.detune.value = 2.5;
    const g2 = ctx.createGain();
    g2.gain.value = 0.24 * velocity;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    osc3.detune.value = -2;
    const g3 = ctx.createGain();
    g3.gain.value = 0.075 * velocity;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);

    filter.connect(voiceGain);
    voiceGain.connect(dry);
    voiceGain.connect(wet);

    const stopAt = now + durSec * 1.45;
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }, []);

  /** Lush warm string ensemble swell */
  const playStringPad = useCallback((freqs: readonly number[], durSec: number, gainScale = 1) => {
    const ctx = ctxRef.current;
    const stringsBus = stringsGainRef.current;
    if (!ctx || !stringsBus || ctx.state !== 'running' || !enabledRef.current) return;

    const now = ctx.currentTime;
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(420, now);
    chordFilter.frequency.linearRampToValueAtTime(980, now + durSec * 0.42);
    chordFilter.frequency.linearRampToValueAtTime(380, now + durSec);

    const env = ctx.createGain();
    const peak = (0.14 * gainScale) / Math.max(1, freqs.length * 0.65);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + Math.min(1.1, durSec * 0.3));
    env.gain.linearRampToValueAtTime(peak * 0.8, now + durSec * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.8);

    chordFilter.connect(env);
    env.connect(stringsBus);

    freqs.forEach((f, idx) => {
      // Paired slightly detuned oscillators create authentic stereo chorus warmth
      [-5.5, 5.5].forEach((det) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.value = det + (idx % 2 === 0 ? 1.5 : -1.5);
        const og = ctx.createGain();
        og.gain.value = idx === 0 ? 0.55 : 0.22;
        osc.connect(og);
        og.connect(chordFilter);
        osc.start(now);
        osc.stop(now + durSec + 0.9);
      });
    });
  }, []);

  const clearScheduled = useCallback(() => {
    playingLoopRef.current = false;
    if (schedulerRef.current !== null) {
      window.clearTimeout(schedulerRef.current);
      schedulerRef.current = null;
    }
    activeTimersRef.current.forEach((id) => window.clearTimeout(id));
    activeTimersRef.current = [];
  }, []);

  const schedulePhrase = useCallback(() => {
    if (!enabledRef.current || !ctxRef.current || ctxRef.current.state !== 'running') {
      playingLoopRef.current = false;
      return;
    }

    playingLoopRef.current = true;
    const isUpperOctavePhrase = phraseCountRef.current % 2 === 1;
    phraseCountRef.current += 1;

    // Schedule expressive piano melody (2nd phrase lifts subtly higher for cinematic build!)
    MELODY.forEach((ev) => {
      const id = window.setTimeout(() => {
        const pitch = isUpperOctavePhrase ? ev.note * 2 : ev.note;
        playFeltPiano(pitch, ev.dur * BEAT_SEC * 1.45, isUpperOctavePhrase ? ev.vel * 0.72 : ev.vel);
        // Subtle delicate octave shimmer on key sustained notes
        if (ev.dur >= 2.0) {
          const chimeId = window.setTimeout(() => {
            playFeltPiano(ev.note * 2, ev.dur * BEAT_SEC * 1.15, ev.vel * 0.3);
          }, 120);
          activeTimersRef.current.push(chimeId);
        }
      }, ev.beat * BEAT_SEC * 1000);
      activeTimersRef.current.push(id);
    });

    // Schedule left-hand broken arpeggio + warm string ensemble chords
    CHORDS.forEach((ch) => {
      const id = window.setTimeout(() => {
        // Warm deep bass note on felt piano
        playFeltPiano(ch.bass, ch.dur * BEAT_SEC * 1.3, 0.56);
        // Soft rolling arpeggio accompaniment
        ch.notes.forEach((n, idx) => {
          const arpId = window.setTimeout(() => {
            playFeltPiano(n, (ch.dur - idx * 0.3) * BEAT_SEC * 1.2, 0.3 + (idx === 0 ? 0.06 : 0));
          }, idx * 280);
          activeTimersRef.current.push(arpId);
        });
        // Orchestral string bed
        playStringPad([ch.bass, ...ch.notes], ch.dur * BEAT_SEC, isUpperOctavePhrase ? 1.18 : 0.85);
      }, ch.beat * BEAT_SEC * 1000);
      activeTimersRef.current.push(id);
    });

    // Repeat seamlessly with a brief emotional breath between phrases
    schedulerRef.current = window.setTimeout(() => {
      activeTimersRef.current = [];
      schedulePhrase();
    }, (LOOP_BEATS + 1.2) * BEAT_SEC * 1000);
  }, [playFeltPiano, playStringPad]);

  const startPlaybackIfAllowed = useCallback(async () => {
    const ctx = ensureContext();
    if (!ctx || !masterRef.current || !enabledRef.current) return;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running') return;

      const now = ctx.currentTime;
      masterRef.current.gain.cancelScheduledValues(now);
      masterRef.current.gain.setValueAtTime(Math.max(0.001, masterRef.current.gain.value), now);
      masterRef.current.gain.linearRampToValueAtTime(0.92, now + 1.2);

      if (!playingLoopRef.current) {
        schedulePhrase();
      }
    } catch {
      // Autoplay blocked until first user gesture
    }
  }, [ensureContext, schedulePhrase]);

  const enableAudio = useCallback(() => {
    enabledRef.current = true;
    setEnabled(true);
    void startPlaybackIfAllowed();
  }, [startPlaybackIfAllowed]);

  const disableAudio = useCallback(() => {
    enabledRef.current = false;
    setEnabled(false);
    clearScheduled();
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
  }, [clearScheduled]);

  const toggle = useCallback(() => {
    if (enabledRef.current) {
      disableAudio();
    } else {
      enableAudio();
    }
  }, [disableAudio, enableAudio]);

  // Auto-start immediately on mount; if browser blocks autoplay, unlock on very first gesture
  useEffect(() => {
    void startPlaybackIfAllowed();

    const unlockOnGesture = () => {
      if (!enabledRef.current) return;
      void startPlaybackIfAllowed();
      if (ctxRef.current?.state === 'running') {
        cleanupListeners();
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('touchstart', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
      window.removeEventListener('click', unlockOnGesture, true);
    };

    window.addEventListener('pointerdown', unlockOnGesture, true);
    window.addEventListener('touchstart', unlockOnGesture, true);
    window.addEventListener('keydown', unlockOnGesture, true);
    window.addEventListener('click', unlockOnGesture, true);

    return () => {
      cleanupListeners();
    };
  }, [startPlaybackIfAllowed]);

  const playTransition = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ctxRef.current;
    const dry = dryBusRef.current;
    if (!ctx || !dry || ctx.state !== 'running') return;
    playFeltPiano(N.C5, 2.2, 0.28);
  }, [playFeltPiano]);

  const playRevealChord = useCallback(() => {
    if (!enabledRef.current) return;
    const notes = [N.F3, N.C4, N.F4, N.A4, N.C5, N.F5];
    notes.forEach((n, i) => {
      window.setTimeout(() => playFeltPiano(n, 4.8, 0.42), i * 95);
    });
  }, [playFeltPiano]);

  const playStarChime = useCallback(() => {
    if (!enabledRef.current) return;
    const pentatonic = [N.F4, N.G4, N.A4, N.C5, N.D5, N.F5];
    const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    playFeltPiano(freq, 2.4, 0.45);
  }, [playFeltPiano]);

  const playFireworkBurst = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.42);
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.085, now + 0.025);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(boomGain);
    boomGain.connect(master);
    osc.start(now);
    osc.stop(now + 0.55);

    const bufferSize = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 + Math.random() * 800, now);
    bp.Q.value = 1.3;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.032, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    noise.connect(bp);
    bp.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
  }, []);

  const setSceneMood = useCallback((scene: number) => {
    const ctx = ctxRef.current;
    const stringsBus = stringsGainRef.current;
    if (!ctx || !stringsBus) return;
    const target = scene === 4 ? 0.36 : scene === 3 ? 0.32 : scene === 6 ? 0.2 : 0.26;
    const now = ctx.currentTime;
    stringsBus.gain.cancelScheduledValues(now);
    stringsBus.gain.linearRampToValueAtTime(target, now + 1.8);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      if (document.hidden) {
        clearScheduled();
        if (ctx.state === 'running') void ctx.suspend();
      } else if (enabledRef.current) {
        void startPlaybackIfAllowed();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      clearScheduled();
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [clearScheduled, startPlaybackIfAllowed]);

  return {
    enabled,
    available,
    toggle,
    enableAudio,
    disableAudio,
    playTransition,
    playRevealChord,
    playStarChime,
    playFireworkBurst,
    setSceneMood,
  };
}
