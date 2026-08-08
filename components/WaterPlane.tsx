import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WaterPlaneProps {
  color: string;
  visible: boolean;
}

export const WaterPlane: React.FC<WaterPlaneProps> = ({ color, visible }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle organic wave motion
      meshRef.current.position.y = 0.35 + Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    }
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
      <planeGeometry args={[140, 140, 64, 64]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.1}
        metalness={0.8}
        transmission={0.4}
        thickness={0.5}
        transparent
        opacity={0.85}
        ior={1.333}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
};
