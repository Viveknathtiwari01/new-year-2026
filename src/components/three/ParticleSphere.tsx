import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { generateFibonacciSpherePoints } from '../../utils/particles';

interface ParticleSphereProps {
  selectedDay: number | null;
  bgParticleCount?: number;
  radius?: number;
  reducedMotion?: boolean;
  onSelectDay: (dayNumber: number) => void;
}

const TOTAL_DAYS = 365;

/**
 * Interactive Fibonacci sphere containing EXACTLY 365 glowing points —
 * one for every day of 2027. Supports drag rotation, touch rotation,
 * inertia, hover/click selection, nearby golden constellation lines,
 * and ripple highlight on the selected day.
 */
export const ParticleSphere: React.FC<ParticleSphereProps> = ({
  selectedDay,
  bgParticleCount = 320,
  radius = 2.35,
  reducedMotion = false,
  onSelectDay,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const rippleProgressRef = useRef<number>(0);

  // Drag & inertia refs (no React state updates inside useFrame)
  const isDraggingRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const prevPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const velRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotRef = useRef<{ x: number; y: number }>({ x: 0.22, y: 0 });

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { viewport } = useThree();
  // Ensure the entire 365-day sphere fits cleanly inside portrait phones & wide desktops
  const fitScale = Math.min(1, (Math.min(viewport.width * 0.8, viewport.height * 0.46)) / (radius * 2));
  const yOffset = viewport.width < viewport.height ? 0.32 : 0.12;
  const colorGold = useMemo(() => new THREE.Color('#C9A76B'), []);
  const colorWarm = useMemo(() => new THREE.Color('#E8D5B5'), []);
  const colorWhite = useMemo(() => new THREE.Color('#FFFDF6'), []);
  const colorDim = useMemo(() => new THREE.Color('#6F5D3E'), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const dayPoints = useMemo(() => generateFibonacciSpherePoints(TOTAL_DAYS, radius), [radius]);

  // Ambient floating dust around sphere
  const ambientGeo = useMemo(() => {
    const arr = new Float32Array(bgParticleCount * 3);
    for (let i = 0; i < bgParticleCount; i++) {
      const r = radius * (1.45 + Math.random() * 2.2);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return geo;
  }, [bgParticleCount, radius]);

  // Subtle constellation lines connecting nearby points to the selected day
  const connectionLinesGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    if (selectedDay === null) return geo;
    const idx = selectedDay - 1;
    const origin = dayPoints[idx];
    if (!origin) return geo;

    const neighbors = dayPoints
      .map((p, i) => {
        const dx = p.x - origin.x;
        const dy = p.y - origin.y;
        const dz = p.z - origin.z;
        return { i, p, dist: Math.sqrt(dx * dx + dy * dy + dz * dz) };
      })
      .filter((item) => item.i !== idx)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 7);

    const verts: number[] = [];
    neighbors.forEach((n) => {
      verts.push(origin.x, origin.y, origin.z, n.p.x, n.p.y, n.p.z);
    });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }, [dayPoints, selectedDay]);

  // Reset ripple animation when selection changes
  useEffect(() => {
    if (selectedDay !== null) {
      rippleProgressRef.current = 0.001;
    }
  }, [selectedDay]);

  useEffect(() => {
    return () => {
      ambientGeo.dispose();
    };
  }, [ambientGeo]);

  useEffect(() => {
    return () => {
      connectionLinesGeo.dispose();
    };
  }, [connectionLinesGeo]);

  // Pointer drag listeners attached to window for smooth drag outside canvas bounds
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevPointerRef.current.x;
      const dy = e.clientY - prevPointerRef.current.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        dragMovedRef.current = true;
      }
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
      velRef.current.y = dx * 0.0065;
      velRef.current.x = dy * 0.0055;
      rotRef.current.y += velRef.current.y;
      rotRef.current.x = THREE.MathUtils.clamp(
        rotRef.current.x + velRef.current.x,
        -Math.PI / 2.4,
        Math.PI / 2.4,
      );
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    prevPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (dragMovedRef.current) return;
    if (typeof e.instanceId === 'number' && e.instanceId >= 0 && e.instanceId < TOTAL_DAYS) {
      onSelectDay(e.instanceId + 1);
    }
  };

  const onPointerOverStar = () => {
    document.body.style.cursor = 'pointer';
  };

  const onPointerOutStar = () => {
    document.body.style.cursor = '';
  };

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  const selectedOrigin = selectedDay !== null ? dayPoints[selectedDay - 1] : null;
  const worldVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      if (!isDraggingRef.current) {
        // Inertia damping back into gentle auto-rotation
        velRef.current.x *= 0.92;
        velRef.current.y *= 0.92;
        rotRef.current.x = THREE.MathUtils.clamp(
          rotRef.current.x + velRef.current.x,
          -Math.PI / 2.4,
          Math.PI / 2.4,
        );
        rotRef.current.y += velRef.current.y + (reducedMotion ? 0 : dt * 0.14);
      }

      groupRef.current.rotation.x = rotRef.current.x;
      groupRef.current.rotation.y = rotRef.current.y;
    }

    const mesh = instancedRef.current;
    if (mesh && groupRef.current) {
      const matWorld = groupRef.current.matrixWorld;
      for (let i = 0; i < TOTAL_DAYS; i++) {
        const pt = dayPoints[i];
        const isSelected = selectedDay === i + 1;

        // Depth-based size and brightness relative to viewer
        worldVec.set(pt.x, pt.y, pt.z).applyMatrix4(matWorld);
        const depthFactor = THREE.MathUtils.clamp((worldVec.z + radius) / (radius * 2), 0.12, 1);

        const twinkle = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(t * 2.1 + i * 0.43);
        const s = isSelected
          ? 0.095 + Math.sin(t * 4) * 0.012
          : (0.024 + depthFactor * 0.036) * twinkle;

        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        if (isSelected) {
          tempColor.copy(colorWhite);
        } else if (depthFactor > 0.65) {
          tempColor.copy(colorGold).lerp(colorWarm, (depthFactor - 0.65) * 2.4);
        } else {
          tempColor.copy(colorDim).lerp(colorGold, depthFactor * 1.45);
        }
        mesh.setColorAt(i, tempColor);
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Animate subtle golden ripple ring on selected day
    if (rippleRef.current && selectedOrigin) {
      rippleProgressRef.current += dt * 0.65;
      if (rippleProgressRef.current > 1.2) rippleProgressRef.current = 0;
      const p = Math.min(1, rippleProgressRef.current);
      rippleRef.current.position.set(selectedOrigin.x, selectedOrigin.y, selectedOrigin.z);
      rippleRef.current.lookAt(
        selectedOrigin.x * 2,
        selectedOrigin.y * 2,
        selectedOrigin.z * 2,
      );
      rippleRef.current.scale.setScalar(0.16 + p * 0.42);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.72;
    }
  });

  return (
    <group scale={fitScale} position={[0, yOffset, 0]}>
      {/* Subtle outer ambient starfield */}
      <points geometry={ambientGeo}>
        <pointsMaterial
          color="#E8D5B5"
          size={0.03}
          sizeAttenuation
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </points>

      <group ref={groupRef} onPointerDown={handlePointerDown}>
        {/* Faint inner atmospheric meridian core */}
        <mesh>
          <sphereGeometry args={[radius * 0.96, 32, 32]} />
          <meshBasicMaterial
            color="#C9A76B"
            transparent
            opacity={0.03}
            wireframe
            depthWrite={false}
          />
        </mesh>

        {/* Exactly 365 glowing day points */}
        <instancedMesh
          ref={instancedRef}
          args={[undefined, undefined, TOTAL_DAYS]}
          onClick={handlePointClick}
          onPointerOver={onPointerOverStar}
          onPointerOut={onPointerOutStar}
        >
          <sphereGeometry args={[1, 14, 14]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        {/* Nearby golden constellation lines for selected day */}
        {selectedDay !== null && (
          <lineSegments geometry={connectionLinesGeo}>
            <lineBasicMaterial
              color="#E8D5B5"
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </lineSegments>
        )}

        {/* Selected day halo ripple */}
        {selectedOrigin && (
          <mesh ref={rippleRef}>
            <ringGeometry args={[0.76, 1, 32]} />
            <meshBasicMaterial
              color="#FFF6E5"
              side={THREE.DoubleSide}
              transparent
              opacity={0.7}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};
