import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

interface CinematicEnvironmentProps {
  mood?: 'dark-silver' | 'golden-sunrise' | 'sphere-dark';
}

/**
 * Procedural HDR studio/sunrise environment lighting using Drei Lightformers.
 * Zero external HDRI files needed, realistic brushed gold & silver specular reflections.
 */
export const CinematicEnvironment: React.FC<CinematicEnvironmentProps> = ({
  mood = 'golden-sunrise',
}) => {
  const isSunrise = mood === 'golden-sunrise';
  const isSilver = mood === 'dark-silver';

  return (
    <>
      <ambientLight intensity={isSunrise ? 0.36 : 0.25} color={isSunrise ? '#ffe9c6' : '#c7d5e5'} />

      <directionalLight
        position={isSunrise ? [3.5, 2.8, 5.5] : [4, 4.5, 6]}
        intensity={isSunrise ? 2.4 : 1.75}
        color={isSunrise ? '#ffdfa8' : '#e6edf5'}
      />

      <directionalLight
        position={[-5, 1.5, 3]}
        intensity={isSunrise ? 1.15 : 0.9}
        color={isSilver ? '#9eb4cc' : '#c9a76b'}
      />

      <pointLight
        position={[0, isSunrise ? -1.4 : -2.2, 3.2]}
        intensity={isSunrise ? 3.2 : 1.6}
        distance={16}
        decay={2}
        color={isSunrise ? '#f5c77e' : '#c9a76b'}
      />

      <Environment resolution={256} frames={1}>
        {/* Top soft key strip */}
        <Lightformer
          form="rect"
          intensity={isSunrise ? 2.6 : 2.2}
          color={isSunrise ? '#fff6e5' : '#e8eef5'}
          position={[0, 6, 4]}
          rotation={[Math.PI / 2.6, 0, 0]}
          scale={[18, 4, 1]}
        />
        {/* Warm horizon reflection band */}
        <Lightformer
          form="rect"
          intensity={isSunrise ? 4.4 : 1.8}
          color={isSunrise ? '#e8c486' : '#b4c2d1'}
          position={[0, -0.5, 8]}
          scale={[24, 2.2, 1]}
        />
        {/* Left cool slate rim */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#6b839e"
          position={[-9, 2, 2]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[10, 5, 1]}
        />
        {/* Right champagne rim */}
        <Lightformer
          form="ring"
          intensity={isSunrise ? 3.2 : 2.0}
          color="#e8d5b5"
          position={[8, 2.5, 3]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={5}
        />
      </Environment>
    </>
  );
};
