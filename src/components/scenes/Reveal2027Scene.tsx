import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { DeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { CinematicEnvironment } from '../three/CinematicEnvironment';
import { MetallicYear } from '../three/MetallicYear';
import { YearParticleMorph } from '../three/YearParticleMorph';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';
import { AmbientParticles } from '../effects/AmbientParticles';
import { LightSweep } from '../effects/LightSweep';

interface Reveal2027SceneProps {
  recipientName: string;
  device: DeviceCapabilities;
  reducedMotion: boolean;
  onRevealReady?: () => void;
  onNext: () => void;
}

export const Reveal2027Scene: React.FC<Reveal2027SceneProps> = ({
  recipientName,
  device,
  reducedMotion,
  onRevealReady,
  onNext,
}) => {
  const [morphProgress, setMorphProgress] = useState<number>(reducedMotion ? 1 : 0);
  const [solidReveal, setSolidReveal] = useState<number>(reducedMotion ? 1 : 0);
  const [sweepActive, setSweepActive] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const chordFiredRef = useRef<boolean>(false);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const animState = { morph: 0, solid: 0 };

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        setMorphProgress(1);
        setSolidReveal(1);
        gsap.set('.s3-text', { opacity: 1, y: 0 });
        if (!chordFiredRef.current) {
          chordFiredRef.current = true;
          onRevealReady?.();
        }
        return;
      }

      const tl = gsap.timeline();

      // 1. Golden particles assemble into 2027
      tl.to(animState, {
        morph: 1,
        duration: 2.35,
        ease: 'power3.inOut',
        onUpdate: () => setMorphProgress(animState.morph),
      })
        // 2. Massive extruded champagne-gold 2027 materializes
        .to(
          animState,
          {
            solid: 1,
            duration: 1.55,
            ease: 'power2.out',
            onStart: () => {
              if (!chordFiredRef.current) {
                chordFiredRef.current = true;
                onRevealReady?.();
              }
              setSweepActive(true);
            },
            onUpdate: () => setSolidReveal(animState.solid),
          },
          1.45,
        )
        // 3. Sunrise blooms brighter
        .fromTo(
          '.s3-sunrise-bloom',
          { opacity: 0.15, scale: 0.9 },
          { opacity: 0.9, scale: 1.15, duration: 2.6, ease: 'sine.inOut' },
          1.2,
        )
        // 4. Typography glides into place
        .fromTo(
          '.s3-text',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1.05, stagger: 0.16, ease: 'power3.out' },
          1.95,
        );
    }, root);

    return () => ctx.revert();
  }, [onRevealReady, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  const yearScale = device.isMobile ? 0.9 : 1.04;

  const fallbackMarkup = (
    <div className="flex h-full w-full items-center justify-center">
      <span
        className="text-gold-metallic font-display text-[clamp(5.2rem,24vw,15rem)] font-bold leading-none tracking-[0.04em] drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-1000"
        style={{
          opacity: solidReveal,
          transform: `scale(${0.92 + solidReveal * 0.08})`,
        }}
      >
        2027
      </span>
    </div>
  );

  return (
    <section
      ref={containerRef}
      aria-label="Scene 03: The Grand 2027 Reveal"
      onPointerMove={handlePointerMove}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#0c1118] px-5 pb-[max(5.2rem,calc(var(--safe-bottom)+4.2rem))] pt-[max(4.5rem,9vh)] text-center sm:px-6 sm:py-[max(4.5rem,10vh)]"
    >
      {/* Photorealistic golden sunrise over calm ocean */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/assets/environments/sunrise-ocean.jpg"
          alt=""
          className={`h-full w-full object-cover object-[50%_58%] ${reducedMotion ? '' : 'ken-burns'}`}
          loading="eager"
          decoding="async"
        />
      </div>

      {/* Atmospheric contrast veil so metallic gold and pearl text pop effortlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy/68 via-obsidian/22 to-obsidian/72"
      />

      {/* Dynamic blooming golden sunrise aura */}
      <div
        aria-hidden="true"
        className="s3-sunrise-bloom pointer-events-none absolute left-1/2 top-[52%] h-[46vh] w-[90vw] max-w-[1200px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,232,185,0.42) 0%, rgba(201,167,107,0.18) 46%, rgba(8,9,11,0) 76%)',
        }}
      />

      {/* Golden floating atmospheric dust */}
      <AmbientParticles
        count={device.isMobile ? 36 : 72}
        tint="gold"
        speed={0.62}
        opacity={0.7}
        reducedMotion={reducedMotion}
      />

      {/* Light sweep flash across the reveal */}
      <LightSweep active={sweepActive} className="z-[6]" />

      {/* Centerpiece real-time 3D metallic 2027 */}
      <div className="absolute inset-0 z-[3]">
        {device.webglSupported ? (
          <WebGLErrorBoundary fallback={fallbackMarkup}>
            <Canvas
              dpr={device.dpr}
              camera={{ position: [0, 0.08, device.isMobile ? 7.6 : 6.2], fov: 42 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <CinematicEnvironment mood="golden-sunrise" />

              {/* Assembling golden particle stream smoothly dissolving into solid 2027 */}
              <YearParticleMorph
                fromText="2026"
                toText="2027"
                count={device.particleCount}
                progress={morphProgress}
                opacity={Math.max(0, 1 - Math.max(0, solidReveal - 0.28) * 1.45) * 0.94}
                visible={solidReveal < 0.99}
                colorFrom="#DCE4EE"
                colorTo="#FFE6B5"
                scale={yearScale}
                positionY={0.05}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />

              {/* Massive extruded beveled champagne-gold 2027 */}
              <MetallicYear
                year="2027"
                materialVariant="champagne"
                scale={yearScale}
                positionY={0.05}
                revealProgress={solidReveal}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </WebGLErrorBoundary>
        ) : (
          fallbackMarkup
        )}
      </div>

      {/* Screen-reader accessible year heading */}
      <span className="sr-only">2027</span>

      {/* Top editorial heading */}
      <div className="relative z-10 flex flex-col items-center">
        <p className="s3-text text-[11px] font-medium uppercase tracking-[0.42em] text-warm-gold drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          A New Beginning
        </p>
        <h2 className="s3-text mt-3 font-serif text-[clamp(2rem,4.6vw,3.5rem)] font-normal leading-tight text-pearl drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
          {recipientName ? `Happy New Year, ${recipientName}` : 'Happy New Year'}
        </h2>
      </div>

      {/* Bottom message & CTA */}
      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <p className="s3-text text-[clamp(0.95rem,1.9vw,1.18rem)] font-light leading-relaxed text-pearl/90 drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
          365 new opportunities. Countless possibilities. One extraordinary journey.
        </p>

        <div className="s3-text mt-6">
          <button
            type="button"
            onClick={onNext}
            className="btn-luxury btn-luxury-solid group min-h-[46px] !px-7 !py-3.5"
          >
            <span>Celebrate 2027</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
};
