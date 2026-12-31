import React, { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  maxActive?: number;
  reducedMotion?: boolean;
  onBurst?: () => void;
  className?: string;
}

type BurstStyle = 'chrysanthemum' | 'willow' | 'ring' | 'double';

interface Rocket {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  style: BurstStyle;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  flicker: number;
  trail: Array<{ x: number; y: number }>;
}

const PALETTES: ReadonlyArray<ReadonlyArray<string>> = [
  ['#FFFDF7', '#F2E2C4', '#C9A76B'], // Champagne gold
  ['#F5F3EF', '#E8D5B5', '#D6B882'], // Warm ivory gold
  ['#FFFFFF', '#DCE6F2', '#9BB2CB'], // Silver & ice blue
  ['#FFF6E5', '#E8C98F', '#BFD1E5'], // Gold & moonlight blue
];

const STYLES: readonly BurstStyle[] = ['chrysanthemum', 'willow', 'double', 'ring'];

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  maxActive = 10,
  reducedMotion = false,
  onBurst,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onBurstRef = useRef(onBurst);

  useEffect(() => {
    onBurstRef.current = onBurst;
  }, [onBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let horizonY = 0;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      horizonY = height * 0.72;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const createExplosion = (x: number, y: number, style: BurstStyle) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const baseCount = reducedMotion ? 28 : style === 'willow' ? 68 : style === 'double' ? 84 : 72;

      for (let i = 0; i < baseCount; i++) {
        let angle = (i / baseCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        let speed = 1.6 + Math.random() * 3.8;
        let maxLife = 68 + Math.random() * 44;
        let gravity = 0.036;
        let drag = 0.968;
        let size = 1.2 + Math.random() * 1.9;
        let color = palette[Math.floor(Math.random() * palette.length)];

        if (style === 'ring') {
          angle = (i / baseCount) * Math.PI * 2;
          speed = 2.95 + (Math.random() - 0.5) * 0.35;
          gravity = 0.024;
          maxLife = 64 + Math.random() * 20;
        } else if (style === 'willow') {
          speed = 1.3 + Math.random() * 2.9;
          gravity = 0.052;
          drag = 0.955;
          maxLife = 98 + Math.random() * 52;
          color = i % 3 === 0 ? '#FFF6E5' : '#C9A76B';
        } else if (style === 'double') {
          const inner = i % 3 === 0;
          speed = inner ? 1.45 + Math.random() * 0.7 : 3.1 + Math.random() * 1.3;
          color = inner ? '#FFFFFF' : palette[Math.floor(Math.random() * palette.length)];
          maxLife = inner ? 54 + Math.random() * 22 : 76 + Math.random() * 36;
        }

        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife,
          size,
          color,
          gravity,
          drag,
          flicker: Math.random() * Math.PI * 2,
          trail: [{ x, y }],
        });
      }

      // Soft warm core flash spark
      sparks.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 16,
        size: 32,
        color: '#FFF6E5',
        gravity: 0,
        drag: 1,
        flicker: 0,
        trail: [],
      });

      onBurstRef.current?.();
    };

    const launchRocket = (targetX?: number, targetY?: number) => {
      if (rockets.length >= maxActive) return;
      const tx = targetX ?? width * (0.14 + Math.random() * 0.72);
      const ty = targetY ?? height * (0.12 + Math.random() * 0.36);
      const clampedY = Math.min(ty, horizonY - 40);
      const startX = tx + (Math.random() - 0.5) * 90;
      const startY = horizonY + 12;
      const frames = 28 + Math.random() * 16;
      const style = STYLES[Math.floor(Math.random() * STYLES.length)];
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];

      rockets.push({
        x: startX,
        y: startY,
        targetX: tx,
        targetY: clampedY,
        vx: (tx - startX) / frames,
        vy: (clampedY - startY) / frames,
        color: palette[1],
        style,
        trail: [{ x: startX, y: startY }],
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (y > horizonY) {
        launchRocket(x, height * 0.24 + Math.random() * height * 0.16);
      } else {
        launchRocket(x, Math.max(48, y));
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);

    // Choreographed opening sequence
    let unmounted = false;
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!unmounted) fn();
      }, ms);
      timers.push(id);
    };

    schedule(() => launchRocket(width * 0.5, height * 0.24), 450);
    schedule(() => launchRocket(width * 0.28, height * 0.3), 1350);
    schedule(() => launchRocket(width * 0.73, height * 0.28), 1850);

    let lastAuto = performance.now() + 2600;
    let hidden = document.hidden;
    const onVis = () => {
      hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);

    const tick = (now: number) => {
      if (!hidden) {
        ctx.clearRect(0, 0, width, height);

        // Periodic ambient launches
        const interval = reducedMotion ? 4200 : 1850;
        if (now - lastAuto > interval && rockets.length < Math.min(4, maxActive)) {
          launchRocket();
          if (!reducedMotion && Math.random() > 0.55) {
            schedule(() => launchRocket(), 380);
          }
          lastAuto = now + Math.random() * 900;
        }

        ctx.globalCompositeOperation = 'lighter';

        // Update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.035;
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();

          // Draw trail
          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let t = 1; t < r.trail.length; t++) {
              ctx.lineTo(r.trail[t].x, r.trail[t].y);
            }
            ctx.strokeStyle = 'rgba(232, 213, 181, 0.45)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          ctx.fillStyle = '#FFFDF7';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= 0) {
            createExplosion(r.x, r.y, r.style);
            rockets.splice(i, 1);
          }
        }

        // Update sparks and draw subtle water reflections below horizonY
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += 1;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }

          const progress = s.life / s.maxLife;
          const alpha = Math.pow(1 - progress, 1.55);

          if (s.trail.length === 0) {
            // Core flash
            const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * (1 + progress * 2));
            grad.addColorStop(0, `rgba(255, 248, 232, ${0.45 * alpha})`);
            grad.addColorStop(1, 'rgba(201, 167, 107, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * (1 + progress * 2), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          s.vx *= s.drag;
          s.vy = s.vy * s.drag + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > (reducedMotion ? 3 : 6)) s.trail.shift();

          const twinkle = progress > 0.45 ? 0.65 + 0.35 * Math.sin(s.flicker + s.life * 0.45) : 1;
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha * twinkle));

          if (s.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(s.trail[0].x, s.trail[0].y);
            for (let t = 1; t < s.trail.length; t++) {
              ctx.lineTo(s.trail[t].x, s.trail[t].y);
            }
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.size * (0.55 + 0.3 * (1 - progress));
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * (1 - progress)), 0, Math.PI * 2);
          ctx.fill();

          // Soft shimmering water reflection in lower 28%
          if (s.y < horizonY && i % 2 === 0) {
            const distAbove = horizonY - s.y;
            const reflY = horizonY + distAbove * 0.38;
            if (reflY < height) {
              ctx.globalAlpha = alpha * twinkle * 0.16;
              ctx.fillStyle = s.color;
              const shimmerOffset = Math.sin(now * 0.005 + s.flicker + reflY * 0.15) * 4;
              ctx.fillRect(s.x + shimmerOffset - 5, reflY, 10 + Math.random() * 4, 1.8);
            }
          }
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      unmounted = true;
      cancelAnimationFrame(rafId);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [maxActive, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive fireworks sky. Click or tap anywhere to launch fireworks."
      className={`absolute inset-0 h-full w-full cursor-crosshair touch-manipulation ${className}`}
    />
  );
};
