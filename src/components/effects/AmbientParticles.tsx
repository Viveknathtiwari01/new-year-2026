import React, { useEffect, useRef } from 'react';

interface AmbientParticlesProps {
  count?: number;
  tint?: 'gold' | 'silver' | 'mixed';
  speed?: number;
  opacity?: number;
  reducedMotion?: boolean;
  className?: string;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
}

export const AmbientParticles: React.FC<AmbientParticlesProps> = ({
  count = 65,
  tint = 'gold',
  speed = 1,
  opacity = 0.75,
  reducedMotion = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const effectiveCount = reducedMotion ? Math.min(20, Math.floor(count * 0.35)) : count;

    const palette =
      tint === 'silver'
        ? ['#F5F3EF', '#DCE4EC', '#C9D3DF']
        : tint === 'mixed'
          ? ['#E8D5B5', '#C9A76B', '#F5F3EF', '#BFD1E5']
          : ['#E8D5B5', '#C9A76B', '#F5F3EF', '#D9BE8C'];

    let particles: StarParticle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = Array.from({ length: effectiveCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.14 * speed,
        vy: (-0.08 - Math.random() * 0.22) * speed,
        alpha: 0.18 + Math.random() * 0.62,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.018,
        color: palette[Math.floor(Math.random() * palette.length)],
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let hidden = document.hidden;
    const onVis = () => {
      hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const draw = () => {
      if (!hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            p.twinklePhase += p.twinkleSpeed;
            if (p.y < -6) {
              p.y = height + 6;
              p.x = Math.random() * width;
            }
            if (p.x < -6) p.x = width + 6;
            if (p.x > width + 6) p.x = -6;
          }

          const twinkle = 0.55 + 0.45 * Math.sin(p.twinklePhase);
          ctx.globalAlpha = p.alpha * twinkle * opacity;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.r > 1.65) {
            ctx.globalAlpha = p.alpha * twinkle * opacity * 0.22;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [count, opacity, reducedMotion, speed, tint]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
