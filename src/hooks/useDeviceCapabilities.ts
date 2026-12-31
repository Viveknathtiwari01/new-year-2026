import { useEffect, useMemo, useState } from 'react';

export interface DeviceCapabilities {
  isMobile: boolean;
  isLowPower: boolean;
  webglSupported: boolean;
  dpr: [number, number];
  particleCount: number;
  sphereBgParticles: number;
  maxFireworks: number;
}

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [width, setWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );
  const [webglSupported] = useState<boolean>(() => detectWebGL());

  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setWidth(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return useMemo(() => {
    const isMobile = width < 768;
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const mem =
      typeof navigator !== 'undefined' && 'deviceMemory' in navigator
        ? ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4)
        : 4;
    const isLowPower = isMobile && (cores <= 4 || mem <= 3);

    return {
      isMobile,
      isLowPower,
      webglSupported,
      dpr: isMobile ? [1, 1.5] : [1, 2],
      particleCount: isLowPower ? 900 : isMobile ? 1400 : 2600,
      sphereBgParticles: isMobile ? 180 : 420,
      maxFireworks: isMobile ? 7 : 12,
    };
  }, [width, webglSupported]);
}
