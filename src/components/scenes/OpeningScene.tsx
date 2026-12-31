import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../../data/experienceConfig';
import { AmbientParticles } from '../effects/AmbientParticles';

interface OpeningSceneProps {
  recipientName: string;
  reducedMotion: boolean;
  isMobile: boolean;
  onBegin: () => void;
}

export const OpeningScene: React.FC<OpeningSceneProps> = ({
  recipientName,
  reducedMotion,
  isMobile,
  onBegin,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(['.s1-bg', '.s1-glow', '.s1-reveal'], { opacity: 1, y: 0, scale: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.s1-bg', { opacity: 0.15, scale: 1.06 }, { opacity: 1, scale: 1, duration: 2.2, ease: 'power2.out' })
        .fromTo('.s1-glow', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 2.4, ease: 'sine.inOut' }, 0.35)
        .fromTo('.s1-eyebrow', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.0 }, 0.65)
        .fromTo('.s1-heading', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.25, ease: 'power4.out' }, 0.95)
        .fromTo('.s1-sub', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.0 }, 1.4)
        .fromTo('.s1-extra', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9 }, 1.7)
        .fromTo('.s1-cta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, 1.95);
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Scene 01: The Opening"
      className="scene-scroll relative flex h-full w-full flex-col items-center justify-center bg-obsidian px-5 pb-12 pt-20 text-center sm:px-6 sm:py-16"
    >
      {/* Photorealistic dark horizon background */}
      <div className="s1-bg pointer-events-none absolute inset-0">
        <img
          src="/assets/environments/opening-horizon.jpg"
          alt=""
          className={`h-full w-full object-cover object-[50%_72%] ${reducedMotion ? '' : 'ken-burns'}`}
          loading="eager"
          decoding="async"
        />
      </div>

      {/* Subtle golden sunrise emergence glow */}
      <div
        aria-hidden="true"
        className="s1-glow pointer-events-none absolute bottom-[8%] left-1/2 h-[38vh] w-[82vw] max-w-[1100px] -translate-x-1/2 rounded-full blur-[88px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(232,213,181,0.22) 0%, rgba(201,167,107,0.12) 45%, rgba(8,9,11,0) 75%)',
        }}
      />

      {/* Cinematic subtle light rays */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'conic-gradient(from 195deg at 50% 92%, transparent 0deg, rgba(232,213,181,0.08) 12deg, transparent 26deg, rgba(232,213,181,0.05) 42deg, transparent 60deg)',
          }}
        />
      )}

      {/* Atmospheric gradient + vignette for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-obsidian/65"
      />
      <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />

      {/* Floating atmospheric dust */}
      <AmbientParticles
        count={isMobile ? 32 : 62}
        tint="gold"
        speed={0.55}
        opacity={0.72}
        reducedMotion={reducedMotion}
      />

      {/* Foreground cinematic typography */}
      <div className="relative z-10 flex max-w-3xl flex-col items-center">
        <p className="s1-reveal s1-eyebrow text-[11px] font-medium uppercase tracking-[0.42em] text-warm-gold/85 sm:text-xs">
          {BRAND.name}
        </p>

        {recipientName && (
          <p className="s1-reveal s1-eyebrow mt-3 text-[11px] tracking-[0.18em] text-pearl/65">
            Crafted for <span className="text-warm-gold">{recipientName}</span>
          </p>
        )}

        <h1 className="s1-reveal s1-heading mt-5 font-serif text-[clamp(2.1rem,6vw,4.75rem)] font-normal leading-[1.09] tracking-[-0.01em] text-pearl drop-shadow-[0_4px_28px_rgba(0,0,0,0.65)] sm:mt-6">
          Every year begins with a moment.
        </h1>

        <p className="s1-reveal s1-sub mt-4 max-w-xl text-[clamp(0.95rem,1.8vw,1.15rem)] font-light leading-relaxed text-pearl/74 sm:mt-5">
          Some moments become memories. Others become new beginnings.
        </p>

        {/* Timeless New Year Day divider replacing the pre-midnight countdown */}
        <div className="s1-reveal s1-extra mt-7 flex items-center gap-3 sm:mt-8 sm:gap-4">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-warm-gold/55 sm:w-12" aria-hidden="true" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-warm-gold/85 sm:text-[11px]">
            A New Chapter Begins
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-warm-gold/55 sm:w-12" aria-hidden="true" />
        </div>

        <div className="s1-reveal s1-cta mt-8 sm:mt-9">
          <button
            type="button"
            onClick={onBegin}
            className="btn-luxury btn-luxury-solid group min-h-[48px] !px-8 !py-4"
          >
            <span>Begin the Journey</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Subtle tagline whisper at bottom */}
      <p className="pointer-events-none relative z-10 mt-8 text-[10px] uppercase tracking-[0.3em] text-pearl/35 sm:absolute sm:bottom-[max(1.1rem,var(--safe-bottom))] sm:mt-0">
        {BRAND.tagline}
      </p>
    </section>
  );
};
