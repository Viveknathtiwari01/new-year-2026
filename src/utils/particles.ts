export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Generates evenly distributed points on a sphere using the Fibonacci lattice.
 * For Scene 05, count = 365 representing every single day of 2027.
 */
export function generateFibonacciSpherePoints(count: number, radius = 1): Vec3[] {
  const points: Vec3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    points.push({
      x: Math.cos(theta) * rAtY * radius,
      y: y * radius,
      z: Math.sin(theta) * rAtY * radius,
    });
  }

  return points;
}

/**
 * Samples crisp 2D text glyph coordinates on an offscreen canvas and maps them
 * to normalized 3D coordinates centered at (0, 0, 0).
 */
export function sampleTextPositions(
  text: string,
  targetCount: number,
  worldWidth: number,
  worldHeight: number,
  depthSpread = 0.28,
): Float32Array {
  const positions = new Float32Array(targetCount * 3);

  if (typeof document === 'undefined') {
    return positions;
  }

  const canvas = document.createElement('canvas');
  const cw = 900;
  const ch = 260;
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return positions;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 205px "SF Pro Display", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(text, cw / 2, ch / 2 + 8);

  const image = ctx.getImageData(0, 0, cw, ch).data;
  const sampled: Array<{ x: number; y: number }> = [];
  const step = 3;

  for (let y = 0; y < ch; y += step) {
    for (let x = 0; x < cw; x += step) {
      const alpha = image[(y * cw + x) * 4];
      if (alpha > 110) {
        sampled.push({
          x: (x / cw - 0.5) * worldWidth,
          y: -(y / ch - 0.5) * worldHeight,
        });
      }
    }
  }

  if (sampled.length === 0) {
    for (let i = 0; i < targetCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * worldWidth;
      positions[i * 3 + 1] = (Math.random() - 0.5) * worldHeight;
      positions[i * 3 + 2] = (Math.random() - 0.5) * depthSpread;
    }
    return positions;
  }

  for (let i = 0; i < targetCount; i++) {
    const pick = sampled[Math.floor((i * 7919) % sampled.length)];
    // Tiny deterministic jitter gives organic shimmering volume
    const jitterX = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const jitterY = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const jitterZ = (Math.sin(i * 39.425) * 43758.5453) % 1;

    positions[i * 3] = pick.x + (Math.abs(jitterX) - 0.5) * 0.045;
    positions[i * 3 + 1] = pick.y + (Math.abs(jitterY) - 0.5) * 0.045;
    positions[i * 3 + 2] = (Math.abs(jitterZ) - 0.5) * depthSpread;
  }

  return positions;
}

/**
 * Generates curved random dispersion targets for the 2026 -> 2027 transition stream.
 */
export function generateStreamScatterPositions(
  count: number,
  radiusX = 11,
  radiusY = 5.5,
  depth = 10,
): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radial = 0.25 + Math.pow(Math.random(), 0.7) * 0.75;
    arr[i * 3] = Math.cos(angle) * radiusX * radial;
    arr[i * 3 + 1] = Math.sin(angle) * radiusY * radial + (Math.random() - 0.3) * 2.2;
    arr[i * 3 + 2] = (Math.random() - 0.2) * depth;
  }
  return arr;
}
