import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

interface MetallicYearProps {
  year: string;
  materialVariant?: 'champagne' | 'silver';
  scale?: number;
  positionY?: number;
  revealProgress?: number; // 0 -> 1 materialization
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
  onLoaded?: () => void;
}

let cachedFontPromise: Promise<Font> | null = null;

function loadLocalDisplayFont(): Promise<Font> {
  if (!cachedFontPromise) {
    const loader = new FontLoader();
    cachedFontPromise = loader.loadAsync('/assets/fonts/display-bold.typeface.json');
  }
  return cachedFontPromise;
}

export const MetallicYear: React.FC<MetallicYearProps> = ({
  year,
  materialVariant = 'champagne',
  scale = 1,
  positionY = 0,
  revealProgress = 1,
  pointerRef,
  reducedMotion = false,
  onLoaded,
}) => {
  const [font, setFont] = useState<Font | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const reflectionRef = useRef<THREE.Mesh>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const { viewport } = useThree();

  useEffect(() => {
    let active = true;
    loadLocalDisplayFont()
      .then((loaded) => {
        if (active) {
          setFont(loaded);
          onLoaded?.();
        }
      })
      .catch(() => {
        // Fallback handled silently
      });
    return () => {
      active = false;
    };
  }, [onLoaded]);

  const { geometry, textWidth, textHeight } = useMemo(() => {
    if (!font) return { geometry: null, textWidth: 5.4, textHeight: 1.7 };
    const geo = new TextGeometry(year, {
      font,
      size: 1.72,
      depth: 0.44,
      curveSegments: 16,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.036,
      bevelOffset: 0,
      bevelSegments: 7,
    });
    geo.computeBoundingBox();
    geo.center();
    geo.computeVertexNormals();
    const box = geo.boundingBox;
    const w = box ? box.max.x - box.min.x : 5.4;
    const h = box ? box.max.y - box.min.y : 1.7;
    return { geometry: geo, textWidth: w, textHeight: h };
  }, [font, year]);

  // Dynamically fit numerals cleanly inside narrow mobile portrait viewports
  const fittedScale = useMemo(() => {
    const maxByWidth = (viewport.width * 0.84) / Math.max(1, textWidth);
    const maxByHeight = (viewport.height * 0.34) / Math.max(0.5, textHeight);
    return Math.min(scale, maxByWidth, maxByHeight);
  }, [scale, textHeight, textWidth, viewport.height, viewport.width]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
    };
  }, [geometry]);

  const materialColors = useMemo(() => {
    if (materialVariant === 'silver') {
      return {
        color: '#d8dee6',
        emissive: '#3e4c5c',
        metalness: 0.94,
        roughness: 0.18,
      };
    }
    return {
      color: '#dfc288',
      emissive: '#6e4e1f',
      metalness: 0.95,
      roughness: 0.16,
    };
  }, [materialVariant]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const px = pointerRef?.current.x ?? 0;
      const py = pointerRef?.current.y ?? 0;

      const targetRotY = reducedMotion ? 0 : px * 0.16 + Math.sin(t * 0.35) * 0.03;
      const targetRotX = reducedMotion ? 0 : -py * 0.08 + Math.cos(t * 0.28) * 0.015;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.55) * 0.04;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 2.8,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 2.8,
      );
      groupRef.current.position.y = positionY + floatY;
    }

    if (sweepLightRef.current && !reducedMotion) {
      // Smooth specular highlight sweeping across the beveled faces
      const sweep = Math.sin(t * 0.65) * 4.8;
      sweepLightRef.current.position.x = sweep;
      sweepLightRef.current.intensity = materialVariant === 'champagne' ? 4.2 : 2.8;
    }

    if (materialRef.current) {
      const targetOpacity = THREE.MathUtils.clamp(revealProgress, 0, 1);
      materialRef.current.opacity = THREE.MathUtils.lerp(
        materialRef.current.opacity,
        targetOpacity,
        dt * 4.2,
      );
      materialRef.current.emissiveIntensity =
        (materialVariant === 'champagne' ? 0.26 : 0.12) * targetOpacity;
    }

    if (reflectionRef.current) {
      const mat = reflectionRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.18 * THREE.MathUtils.clamp(revealProgress, 0, 1);
    }
  });

  if (!geometry) return null;

  const reflectionY = -(textHeight * 0.5 + textHeight * 0.31 + 0.16);

  return (
    <group ref={groupRef} scale={fittedScale} position={[0, positionY, 0]}>
      {/* Sweeping specular key light */}
      <pointLight
        ref={sweepLightRef}
        position={[0, 0.8, 2.4]}
        intensity={3.5}
        distance={10}
        decay={2}
        color={materialVariant === 'champagne' ? '#fff4dc' : '#f2f6fb'}
      />

      {/* Primary extruded 3D metallic year */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          ref={materialRef}
          color={materialColors.color}
          emissive={materialColors.emissive}
          emissiveIntensity={materialVariant === 'champagne' ? 0.24 : 0.12}
          metalness={materialColors.metalness}
          roughness={materialColors.roughness}
          transparent
          depthWrite={revealProgress > 0.55}
          opacity={revealProgress}
          envMapIntensity={1.65}
        />
      </mesh>

      {/* Subtle inverted water/floor reflection beneath numerals */}
      <mesh
        ref={reflectionRef}
        geometry={geometry}
        position={[0, reflectionY, -0.08]}
        scale={[1, -0.58, 0.25]}
      >
        <meshStandardMaterial
          color={materialColors.color}
          metalness={0.85}
          roughness={0.55}
          side={THREE.DoubleSide}
          transparent
          opacity={0.18 * revealProgress}
          depthWrite={false}
          envMapIntensity={0.9}
        />
      </mesh>
    </group>
  );
};
