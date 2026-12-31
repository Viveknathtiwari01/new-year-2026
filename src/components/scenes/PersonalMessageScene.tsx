import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BRAND, PERSONAL_MESSAGE_PARAGRAPHS } from '../../data/experienceConfig';
import { AmbientParticles } from '../effects/AmbientParticles';
import { ShareControls } from '../ui/ShareControls';

interface PersonalMessageSceneProps {
  recipientName: string;
  reducedMotion: boolean;
  isMobile: boolean;
  onReplay: () => void;
  onOpenPersonalize: () => void;
}

export const PersonalMessageScene: React.FC<PersonalMessageSceneProps> = ({
  recipientName,
  reducedMotion,
  isMobile,
  onReplay,
  onOpenPersonalize,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawSignature, setDrawSignature] = useState<boolean>(reducedMotion);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    let sigTimer: number | null = null;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        setDrawSignature(true);
        gsap.set('.s6-reveal', { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        '.s6-reveal',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 1.05,
          stagger: 0.14,
          ease: 'power3.out',
          delay: 0.25,
          onStart: () => {
            sigTimer = window.setTimeout(() => setDrawSignature(true), 700);
          },
        },
      );
    }, root);

    return () => {
      if (sigTimer !== null) window.clearTimeout(sigTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Scene 06: A Personal Message"
      className="scene-scroll relative flex h-full w-full flex-col items-center bg-[#090A0D] px-5 text-center sm:px-6"
    >
      {/* Subtle warm ambient lighting — no card box, editorial integration */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(201,167,107,0.12) 0%, rgba(16,23,34,0.28) 46%, rgba(9,10,13,1) 86%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            'linear-gradient(180deg, rgba(232,213,181,0.04) 0%, transparent 40%, rgba(201,167,107,0.05) 100%)',
        }}
      />

      <AmbientParticles
        count={isMobile ? 24 : 44}
        tint="gold"
        speed={0.3}
        opacity={0.45}
        reducedMotion={reducedMotion}
        className="!fixed"
      />

      {/* Editorial message flow */}
      <div className="relative z-10 my-auto flex w-full max-w-2xl flex-col items-center pb-[max(3.5rem,calc(var(--safe-bottom)+2.5rem))] pt-24 sm:pb-16 sm:pt-28">
        <p className="s6-reveal text-[10px] font-medium uppercase tracking-[0.42em] text-champagne">
          A Little Something From Me
        </p>

        <div className="s6-reveal mt-6 h-px w-12 bg-gradient-to-r from-transparent via-warm-gold/55 to-transparent" />

        {recipientName && (
          <p className="s6-reveal mt-7 font-serif text-xl italic text-warm-gold sm:text-2xl">
            Dear {recipientName},
          </p>
        )}

        <div className="mt-7 space-y-5 font-serif text-[clamp(1.06rem,2.15vw,1.32rem)] font-normal leading-[1.78] text-pearl/88 sm:space-y-6">
          {PERSONAL_MESSAGE_PARAGRAPHS.map((paragraph, idx) => (
            <p key={idx} className="s6-reveal">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Handwritten-style signature reveal */}
        <div className="s6-reveal mt-10 flex flex-col items-center">
          <p className="text-xs uppercase tracking-[0.28em] text-pearl/50">With warm wishes,</p>

          <div
            className={`mt-3 flex flex-col items-center ${
              drawSignature ? 'signature-animate' : ''
            }`}
          >
            {/* Refined calligraphic SVG stroke reveal + accessible text */}
            <svg
              viewBox="0 0 380 86"
              fill="none"
              aria-hidden="true"
              className="h-14 w-[270px] sm:h-16 sm:w-[320px]"
            >
              <defs>
                <linearGradient id="sigGold" x1="0" y1="0" x2="380" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F5F3EF" />
                  <stop offset="0.45" stopColor="#E8D5B5" />
                  <stop offset="1" stopColor="#C9A76B" />
                </linearGradient>
              </defs>
              {/* Stylized cursive flow for "Vivek" */}
              <path
                className="signature-path"
                pathLength={1}
                d="M16 24 C22 46, 30 62, 37 64 C44 65, 58 26, 68 18 C65 38, 60 54, 64 56 C70 59, 82 36, 90 36 C94 36, 92 53, 98 54 C106 55, 118 35, 124 38 C129 40, 121 53, 129 53 C139 53, 149 20, 154 14 C150 34, 144 55, 148 56 C152 57, 165 34, 171 39 C163 45, 155 48, 162 54 C169 59, 181 51, 188 46"
                stroke="url(#sigGold)"
                strokeWidth="2.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Stylized cursive flow for "Nath" */}
              <path
                className="signature-path signature-path-2"
                pathLength={1}
                d="M202 52 C205 34, 211 19, 214 19 C217 19, 216 53, 222 52 C228 51, 236 22, 241 19 C239 36, 238 51, 245 51 C254 51, 260 36, 255 36 C249 36, 244 50, 252 52 C260 54, 269 24, 274 16 C270 34, 268 51, 275 51 C282 51, 289 24, 293 18 C291 34, 289 50, 297 49"
                stroke="url(#sigGold)"
                strokeWidth="1.95"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Stylized cursive flourish for "Tiwari" */}
              <path
                className="signature-path signature-path-3"
                pathLength={1}
                d="M308 26 C318 22, 336 20, 352 21 M328 22 C325 36, 320 50, 324 53 C329 56, 339 36, 344 37 C347 38, 342 52, 348 52 C355 52, 360 36, 366 36"
                stroke="url(#sigGold)"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Graceful signature flourish underline */}
              <path
                className="signature-path signature-underline"
                pathLength={1}
                d="M42 74 C135 64, 248 63, 354 71"
                stroke="url(#sigGold)"
                strokeOpacity="0.65"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>

            <span className="mt-1 font-serif text-xl tracking-[0.06em] text-warm-gold sm:text-2xl">
              {BRAND.creator}
            </span>
          </div>
        </div>

        {/* Personal closing line */}
        <div className="s6-reveal mt-10 border-t border-white/10 pt-8">
          <p className="font-serif text-[clamp(1rem,2vw,1.2rem)] italic leading-relaxed text-pearl/72">
            {BRAND.closingStatement}
            <br />
            <span className="text-pearl/92">{BRAND.closingContinuation}</span>
          </p>
        </div>

        {/* Final share & replay controls */}
        <div className="s6-reveal mt-10 w-full">
          <ShareControls
            recipientName={recipientName}
            onReplay={onReplay}
            onOpenPersonalize={onOpenPersonalize}
          />
        </div>

        {/* Subtle creator attribution */}
        <footer className="s6-reveal mt-12 flex flex-col items-center gap-1 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-pearl/40">
            A digital experience crafted by
          </p>
          <p className="text-xs font-medium tracking-[0.14em] text-warm-gold/85">
            {BRAND.creator}
          </p>
          <p className="text-[11px] tracking-[0.08em] text-pearl/45">
            {BRAND.role}
          </p>
        </footer>
      </div>
    </section>
  );
};
