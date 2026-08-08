import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CityData, ThemeColors } from '../types';

interface NodeBeaconsProps {
  nodes: CityData[];
  theme: ThemeColors;
  visible: boolean;
}

export const NodeBeacons: React.FC<NodeBeaconsProps> = ({ nodes, theme, visible }) => {
  const beaconsGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!visible) return;
    const time = state.clock.elapsedTime;

    // Animate beacon rings expanding and fading
    if (ringRef.current) {
      ringRef.current.children.forEach((child, idx) => {
        const scale = 1 + ((time * 1.5 + idx * 0.4) % 2.5);
        child.scale.set(scale, scale, 1);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (mat) {
          mat.opacity = Math.max(0, 1 - (scale - 1) / 2.5);
        }
      });
    }
  });

  if (!visible) return null;

  const beaconNodes = nodes.filter((n) => n.isHub || n.status === 'critical' || n.throughput > 700);

  return (
    <group ref={beaconsGroupRef}>
      {beaconNodes.map((node) => {
        const beaconHeight = node.isHub ? 35 : 20;
        const color = node.isHub
          ? theme.hubColor
          : node.status === 'critical'
          ? '#ef4444'
          : theme.beaconColor;

        return (
          <group key={node.id} position={[node.position.x, node.position.y, node.position.z]}>
            {/* Vertical Light Shaft */}
            <mesh position={[0, beaconHeight / 2, 0]}>
              <cylinderGeometry args={[0.08, 0.4, beaconHeight, 16, 1, true]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.35}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>

            {/* Glowing Core Pin Point */}
            <mesh position={[0, node.height + 0.2, 0]}>
              <sphereGeometry args={[0.4, 16, 16]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>

            {/* Ground Status Pulse Ring */}
            <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
              <mesh>
                <ringGeometry args={[0.8, 1.1, 32]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.6}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};
