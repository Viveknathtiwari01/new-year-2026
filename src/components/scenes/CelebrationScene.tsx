import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { FireworksCanvas } from '../effects/FireworksCanvas';

interface CelebrationSceneProps {
  recipientName: string;
  device: DeviceCapabilities;
  reducedMotion: boolean;
  onFireworkBurst?: () => void;
  onUserInteract?: () => void;
  onNext: () => void;
}

export const CelebrationScene: React.FC<CelebrationSceneProps> = ({
  recipientName,
  device,
  reducedMotion,
  onFireworkBurst,
  onUserInteract,
  onNext,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      gsap.fromTo(
        '.s4-reveal',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1.15, stagger: 0.2, ease: 'power3.out', delay: 0.65 },
      );
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Scene 04: The Grand Celebration"
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-obsidian px-5 pb-[max(5.2rem,calc(var(--safe-bottom)+4.2rem))] pt-[max(4.5rem,9vh)] text-center sm:px-6 sm:py-[max(4.5rem,10vh)]"
      onPointerDown={() => onUserInteract?.()}
    >
      {/* Midnight waterfront skyline */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/assets/environments/night-skyline.jpg"
          alt=""
          className={`h-full w-full object-cover object-[50%_72%] ${reducedMotion ? '' : 'ken-burns'}`}
          loading="eager"
          decoding="async"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/50 via-transparent to-obsidian/62"
      />

      {/* Interactive realistic fireworks canvas (pointer events active across full sky!) */}
      <div className="absolute inset-0 z-[2]">
        <FireworksCanvas
          maxActive={device.maxFireworks}
          reducedMotion={reducedMotion}
          onBurst={onFireworkBurst}
        />
      </div>

      {/* Top whisper hint */}
      <div className="s4-reveal pointer-events-none relative z-10 flex items-center gap-2 rounded-full border border-warm-gold/20 bg-obsidian/35 px-4 py-1.5 text-[10px] uppercase tracking-[0.26em] text-warm-gold/80 backdrop-blur-sm">
        <Sparkles className="h-3 w-3" />
        <span>Tap anywhere in the sky to launch fireworks</span>
      </div>

      {/* Central celebration message (pointer-events-none so sky clicks pass right through) */}
      <div className="pointer-events-none relative z-10 flex max-w-2xl flex-col items-center">
        <h2 className="s4-reveal text-gold-metallic font-serif text-[clamp(2.2rem,5.8vw,4.6rem)] font-normal leading-[1.1] drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)]">
          {recipientName ? `Happy New Year, ${recipientName}!` : 'Happy New Year 2027'}
        </h2>
        <p className="s4-reveal mt-4 max-w-xl text-[clamp(0.98rem,2vw,1.25rem)] font-light leading-relaxed text-pearl/88 drop-shadow-[0_2px_18px_rgba(0,0,0,0.9)]">
          {recipientName
            ? `${recipientName}, may the year ahead be greater than everything you've ever imagined.`
            : "May the year ahead be greater than everything you've ever imagined."}
        </p>
      </div>

      {/* Advance CTA */}
      <div className="s4-reveal relative z-10">
        <button
          type="button"
          onClick={onNext}
          className="btn-luxury group min-h-[46px] !px-7 !py-3.5"
        >
          <span>Your Next 365 Days</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
    </section>
  );
};
