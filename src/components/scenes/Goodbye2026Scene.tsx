import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { MoveRight } from 'lucide-react';
import { DeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { CinematicEnvironment } from '../three/CinematicEnvironment';
import { MetallicYear } from '../three/MetallicYear';
import { YearParticleMorph } from '../three/YearParticleMorph';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';
import { AmbientParticles } from '../effects/AmbientParticles';

interface Goodbye2026SceneProps {
  device: DeviceCapabilities;
  reducedMotion: boolean;
  autoTrigger?: boolean;
  onComplete: () => void;
}

export const Goodbye2026Scene: React.FC<Goodbye2026SceneProps> = ({
  device,
  reducedMotion,
  autoTrigger = false,
  onComplete,
}) => {
  const [releasing, setReleasing] = useState<boolean>(false);
  const [morphProgress, setMorphProgress] = useState<number>(0);
  const [dragFraction, setDragFraction] = useState<number>(0);
  const [waveActive, setWaveActive] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartXRef = useRef<number | null>(null);
  const triggeredRef = useRef<boolean>(false);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const triggerRelease = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setReleasing(true);
    setWaveActive(true);
    setDragFraction(1);

    const state = { p: 0 };
    const duration = reducedMotion ? 0.9 : 2.35;

    tweenRef.current = gsap.to(state, {
      p: 1,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        setMorphProgress(state.p);
      },
      onComplete: () => {
        onComplete();
      },
    });
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    if (autoTrigger) {
      triggerRelease();
    }
  }, [autoTrigger, triggerRelease]);

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      gsap.fromTo(
        '.s2-fade',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1.05, stagger: 0.16, ease: 'power3.out', delay: 0.2 },
      );
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (triggeredRef.current) return;
    // Ignore drags that begin on buttons
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;

    if (dragStartXRef.current !== null && !triggeredRef.current) {
      const dx = Math.abs(e.clientX - dragStartXRef.current);
      const frac = Math.min(1, dx / Math.min(140, window.innerWidth * 0.34));
      setDragFraction(frac);
      if (frac >= 0.85) {
        dragStartXRef.current = null;
        triggerRelease();
      }
    }
  };

  const handlePointerUp = () => {
    if (!triggeredRef.current) {
      dragStartXRef.current = null;
      setDragFraction(0);
    }
  };

  const yearScale = device.isMobile ? 0.85 : 0.98;
  const fallbackMarkup = (
    <div
      className="flex h-full w-full items-center justify-center transition-all duration-1000"
      style={{
        opacity: releasing ? Math.max(0, 1 - morphProgress * 1.4) : 1,
        transform: releasing ? `scale(${1 + morphProgress * 0.25}) translateX(${morphProgress * 60}px)` : 'none',
        filter: releasing ? `blur(${morphProgress * 14}px)` : 'none',
      }}
    >
      <span className="font-display text-[clamp(5.2rem,22vw,14rem)] font-bold tracking-[0.06em] text-transparent bg-clip-text bg-gradient-to-b from-white via-[#cbd5e1] to-[#64748b] drop-shadow-[0_18px_45px_rgba(0,0,0,0.9)]">
        2026
      </span>
    </div>
  );

  return (
    <section
      ref={containerRef}
      aria-label="Scene 02: Goodbye 2026"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-full w-full select-none flex-col items-center justify-between overflow-hidden bg-[#06070A] px-5 pb-[max(5.2rem,calc(var(--safe-bottom)+4.2rem))] pt-[max(4.5rem,env(safe-area-inset-top,0px)+3.8rem)] touch-pan-y sm:px-6 sm:py-20"
    >
      {/* Subtle dark atmospheric gradient & reflective horizon sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 42% at 50% 52%, rgba(52,68,83,0.34) 0%, rgba(16,23,34,0.45) 45%, rgba(6,7,10,0.98) 88%)',
        }}
      />

      {/* Reflective water-like floor band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(201,167,107,0.08) 0%, rgba(52,68,83,0.14) 18%, rgba(6,7,10,0.95) 100%)',
          borderTop: '1px solid rgba(232,213,181,0.08)',
        }}
      />

      {/* Expanding golden energy wave on release */}
      {waveActive && (
        <div
          aria-hidden="true"
          className="midnight-aura pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-warm-gold/40 sm:h-[520px] sm:w-[520px]"
          style={{
            background:
              'radial-gradient(circle, rgba(232,213,181,0.22) 0%, rgba(201,167,107,0.08) 48%, transparent 72%)',
          }}
        />
      )}

      <AmbientParticles
        count={device.isMobile ? 28 : 54}
        tint="silver"
        speed={releasing ? 2.1 : 0.45}
        opacity={0.55}
        reducedMotion={reducedMotion}
      />

      {/* Full-screen 3D stage */}
      <div className="absolute inset-0 z-[2]">
        {device.webglSupported ? (
          <WebGLErrorBoundary fallback={fallbackMarkup}>
            <Canvas
              dpr={device.dpr}
              camera={{ position: [0, 0.15, device.isMobile ? 7.6 : 6.4], fov: 42 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <fog attach="fog" args={['#06070A', 6, 18]} />
              <CinematicEnvironment mood="dark-silver" />

              <MetallicYear
                year="2026"
                materialVariant="silver"
                scale={yearScale}
                positionY={0.18}
                revealProgress={releasing ? Math.max(0, 1 - morphProgress * 3.1) : 1}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />

              {/* Pre-mounted so shattering starts with zero canvas-sampling stutter */}
              <YearParticleMorph
                fromText="2026"
                count={device.particleCount}
                progress={releasing ? morphProgress : dragFraction * 0.24}
                opacity={releasing ? Math.min(1, 0.35 + morphProgress * 1.4) : Math.min(0.9, dragFraction * 2.2)}
                visible={releasing || dragFraction > 0.04}
                colorFrom="#DCE4EE"
                colorTo="#E8D5B5"
                scale={yearScale}
                positionY={0.18}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </WebGLErrorBoundary>
        ) : (
          fallbackMarkup
        )}
      </div>

      {/* Top label */}
      <div className="s2-fade relative z-10 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-pearl/55">
          Goodbye, 2026
        </p>
      </div>

      {/* Bottom message & drag/click interaction */}
      <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
        <h2
          className="s2-fade font-serif text-[clamp(1.35rem,3vw,2.15rem)] font-normal leading-snug text-pearl/90 transition-opacity duration-700"
          style={{ opacity: releasing ? 0.25 : 1 }}
        >
          Every ending carries the promise of a new beginning.
        </h2>

        {/* Drag cue progress track */}
        <div
          className="s2-fade mt-6 flex flex-col items-center gap-3 transition-opacity duration-500"
          style={{ opacity: releasing ? 0 : 1 }}
        >
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-warm-gold/65">
            <span>{device.isMobile ? 'Swipe horizontally' : 'Drag horizontally'}</span>
            <MoveRight className="swipe-cue h-3.5 w-3.5" />
          </div>

          <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-champagne to-warm-gold transition-all duration-150"
              style={{ width: `${Math.max(8, dragFraction * 100)}%` }}
            />
          </div>

          <button
            type="button"
            onClick={triggerRelease}
            className="btn-luxury mt-3 min-h-[46px] !px-7 !py-3.5"
          >
            <span>Let Go of 2026</span>
          </button>
        </div>

        {releasing && (
          <p className="mt-4 text-[11px] uppercase tracking-[0.32em] text-warm-gold/80 animate-pulse">
            Stepping into 2027…
          </p>
        )}
      </div>
    </section>
  );
};
