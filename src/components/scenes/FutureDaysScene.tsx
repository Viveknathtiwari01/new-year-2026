import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { DayInspiration, getDayInspiration } from '../../data/messages';
import { ParticleSphere } from '../three/ParticleSphere';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';
import { AmbientParticles } from '../effects/AmbientParticles';

interface FutureDaysSceneProps {
  device: DeviceCapabilities;
  reducedMotion: boolean;
  onSelectChime?: () => void;
  onUserInteract?: () => void;
  onNext: () => void;
}

export const FutureDaysScene: React.FC<FutureDaysSceneProps> = ({
  device,
  reducedMotion,
  onSelectChime,
  onUserInteract,
  onNext,
}) => {
  const [selectedDay, setSelectedDay] = useState<number | null>(1);
  const [inspiration, setInspiration] = useState<DayInspiration>(() => getDayInspiration(1));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      gsap.fromTo(
        '.s5-fade',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.95, stagger: 0.14, ease: 'power3.out', delay: 0.15 },
      );
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSelectDay = useCallback(
    (dayNumber: number) => {
      setSelectedDay(dayNumber);
      setInspiration(getDayInspiration(dayNumber));
      onSelectChime?.();
      onUserInteract?.();
    },
    [onSelectChime, onUserInteract],
  );

  const handleDiscoverRandom = () => {
    let next = Math.floor(Math.random() * 365) + 1;
    if (next === selectedDay) next = (next % 365) + 1;
    handleSelectDay(next);
  };

  // Fallback interactive selector if WebGL is unavailable
  const fallbackSphere = (
    <div className="flex h-full w-full items-center justify-center">
      <button
        type="button"
        onClick={handleDiscoverRandom}
        className="group relative flex h-56 w-56 items-center justify-center rounded-full border border-warm-gold/30 sm:h-72 sm:w-72"
        style={{
          background:
            'radial-gradient(circle at 38% 34%, rgba(232,213,181,0.22) 0%, rgba(201,167,107,0.06) 45%, rgba(8,9,11,0.2) 75%)',
          boxShadow: '0 0 80px rgba(201,167,107,0.16), inset 0 0 50px rgba(232,213,181,0.12)',
        }}
      >
        <div className="text-center">
          <span className="block font-display text-5xl font-light tracking-wider text-warm-gold">
            {selectedDay ?? 365}
          </span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.26em] text-pearl/55">
            Tap to reveal a day
          </span>
        </div>
      </button>
    </div>
  );

  return (
    <section
      ref={containerRef}
      aria-label="Scene 05: Your Next 365 Days"
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-obsidian px-4 pb-[max(5.5rem,calc(var(--safe-bottom)+4.6rem))] pt-[max(4.4rem,8.5vh)] text-center sm:px-6 sm:pb-24"
    >
      {/* Subtle warm radial glow behind sphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(201,167,107,0.13) 0%, rgba(16,23,34,0.35) 38%, rgba(8,9,11,1) 76%)',
        }}
      />

      <AmbientParticles
        count={device.isMobile ? 28 : 52}
        tint="mixed"
        speed={0.35}
        opacity={0.45}
        reducedMotion={reducedMotion}
      />

      {/* Heading */}
      <div className="s5-fade pointer-events-none relative z-10 max-w-xl">
        <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-champagne">
          Interactive Constellation
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.85rem,4.2vw,3.1rem)] font-normal leading-tight text-pearl">
          Your Next 365 Days
        </h2>
        <p className="mt-1.5 text-sm font-light tracking-wide text-pearl/60">
          365 days. Infinite possibilities. Drag to explore, tap any star.
        </p>
      </div>

      {/* Full-bleed interactive 365-point Fibonacci Sphere */}
      <div
        className="absolute inset-0 z-[2] cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={() => onUserInteract?.()}
      >
        {device.webglSupported ? (
          <WebGLErrorBoundary fallback={fallbackSphere}>
            <Canvas
              dpr={device.dpr}
              camera={{ position: [0, 0, device.isMobile ? 8.1 : 6.7], fov: 44 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={0.6} />
              <ParticleSphere
                selectedDay={selectedDay}
                bgParticleCount={device.sphereBgParticles}
                radius={device.isMobile ? 2.0 : 2.35}
                reducedMotion={reducedMotion}
                onSelectDay={handleSelectDay}
              />
            </Canvas>
          </WebGLErrorBoundary>
        ) : (
          fallbackSphere
        )}
      </div>

      {/* Revealed day message & controls */}
      <div className="s5-fade relative z-10 flex w-full max-w-xl flex-col items-center">
        <div
          className="w-full rounded-2xl border border-warm-gold/20 bg-obsidian/55 px-5 py-4 backdrop-blur-md transition-all duration-500 sm:px-7 sm:py-5"
          aria-live="polite"
        >
          <div className="flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.26em] text-champagne">
            <span>Day {String(inspiration.dayNumber).padStart(3, '0')} / 365</span>
            <span className="h-1 w-1 rounded-full bg-warm-gold/50" aria-hidden="true" />
            <span className="text-pearl/55">{inspiration.dateLabel}</span>
          </div>
          <p className="mt-2.5 font-serif text-[clamp(1.05rem,2.3vw,1.38rem)] font-normal leading-snug text-pearl">
            “{inspiration.message}”
          </p>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 sm:mt-4 sm:gap-3">
          <button
            type="button"
            onClick={handleDiscoverRandom}
            className="btn-luxury min-h-[44px] !px-4 !py-2.5 sm:!px-5"
          >
            <Sparkles className="h-3.5 w-3.5 text-warm-gold" />
            <span>Discover a Little Inspiration</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="btn-luxury btn-luxury-solid group min-h-[44px] !px-5 !py-2.5 sm:!px-6"
          >
            <span>One Last Thing</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
};
