import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ThemeColors } from '../types';

interface AtmosphereParticlesProps {
  density: number;
  theme: ThemeColors;
  terrainWidth?: number;
  terrainDepth?: number;
}

export const AtmosphereParticles: React.FC<AtmosphereParticlesProps> = ({
  density,
  theme,
  terrainWidth = 120,
  terrainDepth = 120,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const count = Math.floor(density * 1200);

  const { positions, initialY, speeds } = useMemo(() => {
    const posArr = new Float32Array(count * 3);
    const initY = new Float32Array(count);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * terrainWidth;
      const y = 1 + Math.random() * 25;
      const z = (Math.random() - 0.5) * terrainDepth;

      posArr[i * 3] = x;
      posArr[i * 3 + 1] = y;
      posArr[i * 3 + 2] = z;

      initY[i] = y;
      spd[i] = 0.2 + Math.random() * 0.8;
    }

    return { positions: posArr, initialY: initY, speeds: spd };
  }, [count, terrainWidth, terrainDepth]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      // Gentle floating upward and drifting horizontally with sine waves
      let y = array[i * 3 + 1] + delta * speeds[i] * 0.8;
      if (y > 30) y = 1.0;

      array[i * 3] += Math.sin(time * 0.5 + i) * 0.01;
      array[i * 3 + 1] = y;
      array[i * 3 + 2] += Math.cos(time * 0.5 + i) * 0.01;
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.35}
        color={theme.sunColor}
        transparent
        opacity={0.65}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
