import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  generateStreamScatterPositions,
  sampleTextPositions,
} from '../../utils/particles';

interface YearParticleMorphProps {
  fromText: string;
  toText?: string;
  count: number;
  /** 0 = formed fromText, 0.5 = dispersed curved stream, 1 = formed toText (if provided) */
  progress: number;
  colorFrom?: string;
  colorTo?: string;
  scale?: number;
  opacity?: number;
  positionY?: number;
  visible?: boolean;
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
}

/**
 * High-performance BufferGeometry particle system that samples real glyph shapes
 * and morphs smoothly along curved trajectories with additive golden glow.
 */
export const YearParticleMorph: React.FC<YearParticleMorphProps> = ({
  fromText,
  toText,
  count,
  progress,
  colorFrom = '#DCE4EE',
  colorTo = '#E8D5B5',
  scale = 1,
  opacity = 0.92,
  positionY = 0,
  visible = true,
  pointerRef,
  reducedMotion = false,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const { viewport } = useThree();
  const fitScale = Math.min(scale, (viewport.width * 0.86) / 5.5);

  // Soft circular radial glow sprite texture (generated once on offscreen canvas)
  const spriteTexture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, 'rgba(255, 253, 245, 1)');
      grad.addColorStop(0.28, 'rgba(242, 224, 188, 0.85)');
      grad.addColorStop(0.65, 'rgba(201, 167, 107, 0.28)');
      grad.addColorStop(1, 'rgba(201, 167, 107, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const { geometry, startPos, scatterPos, endPos, seeds, cFrom, cTo } = useMemo(() => {
    const start = sampleTextPositions(fromText, count, 5.5, 1.78, 0.42);
    const scatter = generateStreamScatterPositions(count, 9.5, 4.8, 9.5);
    const end = toText ? sampleTextPositions(toText, count, 5.5, 1.78, 0.42) : scatter;

    const current = new Float32Array(count * 3);
    current.set(start);

    const colors = new Float32Array(count * 3);
    const seedArr = new Float32Array(count);
    const cf = new THREE.Color(colorFrom);
    const ct = new THREE.Color(colorTo);

    for (let i = 0; i < count; i++) {
      seedArr[i] = Math.random();
      colors[i * 3] = cf.r;
      colors[i * 3 + 1] = cf.g;
      colors[i * 3 + 2] = cf.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(current, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      startPos: start,
      scatterPos: scatter,
      endPos: end,
      seeds: seedArr,
      cFrom: cf,
      cTo: ct,
    };
  }, [colorFrom, colorTo, count, fromText, toText]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      spriteTexture.dispose();
    };
  }, [geometry, spriteTexture]);

  useFrame((state) => {
    if (!pointsRef.current || !visible || opacity <= 0.005) return;
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
    const pos = posAttr.array as Float32Array;
    const col = colAttr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const p = THREE.MathUtils.clamp(progress, 0, 1);

    const px = (pointerRef?.current.x ?? 0) * 0.45;
    const py = (pointerRef?.current.y ?? 0) * 0.25;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const seed = seeds[i];

      // Per-particle staggered easing so dispersion feels fluid and wave-like
      const localP = THREE.MathUtils.clamp((p - seed * 0.22) / 0.78, 0, 1);
      const eased = localP * localP * (3 - 2 * localP);

      let tx: number;
      let ty: number;
      let tz: number;

      if (toText) {
        // Quadratic Bezier arc from startPos -> scatterPos -> endPos
        const inv = 1 - eased;
        tx = inv * inv * startPos[i3] + 2 * inv * eased * scatterPos[i3] * 0.65 + eased * eased * endPos[i3];
        ty =
          inv * inv * startPos[i3 + 1] +
          2 * inv * eased * (scatterPos[i3 + 1] * 0.65 + Math.sin(seed * 6.28) * 1.4) +
          eased * eased * endPos[i3 + 1];
        tz =
          inv * inv * startPos[i3 + 2] +
          2 * inv * eased * (scatterPos[i3 + 2] * 0.5 + 2.4) +
          eased * eased * endPos[i3 + 2];
      } else {
        // Flowing outward stream moving toward horizon (+Z / gentle swirl)
        const swirlAngle = eased * (1.2 + seed * 1.8);
        const cosA = Math.cos(swirlAngle);
        const sinA = Math.sin(swirlAngle);
        const sx = scatterPos[i3];
        const sy = scatterPos[i3 + 1];
        const rx = sx * cosA - sy * sinA * 0.35;
        const ry = sx * sinA * 0.2 + sy * cosA;
        tx = THREE.MathUtils.lerp(startPos[i3], rx, eased);
        ty = THREE.MathUtils.lerp(startPos[i3 + 1], ry + eased * 1.2, eased);
        tz = THREE.MathUtils.lerp(startPos[i3 + 2], scatterPos[i3 + 2] - eased * 4.5, eased);
      }

      if (!reducedMotion) {
        const drift = (0.04 + eased * 0.14);
        tx += Math.sin(t * (0.9 + seed) + i * 0.31) * drift + px * (0.3 + seed * 0.4);
        ty += Math.cos(t * (0.8 + seed) + i * 0.17) * drift + py * (0.3 + seed * 0.4);
      }

      pos[i3] = tx;
      pos[i3 + 1] = ty;
      pos[i3 + 2] = tz;

      col[i3] = THREE.MathUtils.lerp(cFrom.r, cTo.r, eased);
      col[i3 + 1] = THREE.MathUtils.lerp(cFrom.g, cTo.g, eased);
      col[i3 + 2] = THREE.MathUtils.lerp(cFrom.b, cTo.b, eased);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      scale={fitScale}
      position={[0, positionY, 0]}
      visible={visible}
      frustumCulled={false}
    >
      <pointsMaterial
        map={spriteTexture}
        size={0.115}
        sizeAttenuation
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
