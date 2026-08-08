import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CityData, ThemeColors } from '../types';
import { soundFx } from '../utils/sound';

interface DataCenterArchitecturesProps {
  cities: CityData[];
  theme: ThemeColors;
  selectedCategory: string;
  hoveredId: number | null;
  selectedNode: CityData | null;
  onHoverNode: (node: CityData | null) => void;
  onSelectNode: (node: CityData | null) => void;
  audioEnabled: boolean;
}

export const DataCenterArchitectures: React.FC<DataCenterArchitecturesProps> = ({
  cities,
  theme,
  selectedCategory,
  hoveredId,
  selectedNode,
  onHoverNode,
  onSelectNode,
  audioEnabled,
}) => {
  const quantumRingsRef = useRef<THREE.Group>(null);
  const hubRingRef = useRef<THREE.Mesh>(null);

  // Animate speculative components like floating rings and quantum cores
  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    if (hubRingRef.current) {
      hubRingRef.current.rotation.y = time * 0.8;
      hubRingRef.current.rotation.z = Math.sin(time * 0.5) * 0.2;
    }

    if (quantumRingsRef.current) {
      quantumRingsRef.current.children.forEach((child, i) => {
        child.rotation.y += delta * (0.8 + (i % 3) * 0.4);
        child.rotation.x = Math.sin(time * 1.2 + i) * 0.15;
      });
    }
  });

  return (
    <group ref={quantumRingsRef}>
      {cities.map((city) => {
        const isFilteredOut =
          selectedCategory !== 'ALL' && city.category !== selectedCategory && !city.isHub;
        const isSelected = selectedNode?.id === city.id;
        const isHovered = hoveredId === city.id;

        const mainColor = isSelected || isHovered
          ? '#ffffff'
          : city.isHub
          ? theme.hubColor
          : isFilteredOut
          ? '#1e293b'
          : theme.towerColor;

        const accentGlow = isSelected || isHovered
          ? '#38bdf8'
          : city.isHub
          ? '#ff0055'
          : theme.beaconColor;

        const opacity = isFilteredOut ? 0.35 : 1.0;
        const scaleFactor = isFilteredOut ? 0.3 : isSelected ? 1.25 : isHovered ? 1.15 : 1.0;

        return (
          <group
            key={city.id}
            position={[city.position.x, city.position.y, city.position.z]}
            scale={[scaleFactor, scaleFactor, scaleFactor]}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverNode(city);
              soundFx.playHover(audioEnabled);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              onHoverNode(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectNode(city);
              soundFx.playSelect(audioEnabled);
            }}
          >
            {/* Base Foundation Plinth */}
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[1.2, 1.4, 0.2, 8]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.9}
                roughness={0.3}
                transparent={isFilteredOut}
                opacity={opacity}
              />
            </mesh>

            {/* Glowing Foundation Vents */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[1.1, 1.1, 0.05, 8]} />
              <meshBasicMaterial color={accentGlow} transparent opacity={0.6 * opacity} />
            </mesh>

            {/* ARCHITECTURE TYPE 1: GLOBAL HUB ALPHA (Mega Speculative Citadel) */}
            {city.isHub && (
              <group position={[0, city.height / 2, 0]}>
                {/* Main Stepped Monolith Core */}
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[1.8, city.height, 1.8]} />
                  <meshStandardMaterial
                    color={mainColor}
                    metalness={0.8}
                    roughness={0.2}
                    emissive={theme.hubColor}
                    emissiveIntensity={0.3}
                  />
                </mesh>

                {/* Server Blade Cooling Fins */}
                {[-0.8, 0, 0.8].map((offsetZ, idx) => (
                  <mesh key={idx} position={[1.0, 0, offsetZ]}>
                    <boxGeometry args={[0.2, city.height * 0.8, 0.3]} />
                    <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
                  </mesh>
                ))}

                {/* Floating Levitating Quantum Containment Halo */}
                <mesh ref={hubRingRef} position={[0, city.height * 0.5 + 0.8, 0]}>
                  <torusGeometry args={[1.5, 0.08, 16, 32]} />
                  <meshBasicMaterial color={accentGlow} toneMapped={false} />
                </mesh>

                {/* Apex Laser Transceiver Spike */}
                <mesh position={[0, city.height * 0.5 + 1.2, 0]}>
                  <coneGeometry args={[0.2, 2.4, 8]} />
                  <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
              </group>
            )}

            {/* ARCHITECTURE TYPE 2: QUANTUM NODE (Levitating Core inside Exoskeleton) */}
            {!city.isHub && city.category === 'Quantum Node' && (
              <group position={[0, city.height / 2, 0]}>
                {/* 4 Corner Pylons */}
                {[-0.5, 0.5].map((x) =>
                  [-0.5, 0.5].map((z, pIdx) => (
                    <mesh key={`${x}-${z}-${pIdx}`} position={[x, 0, z]}>
                      <boxGeometry args={[0.18, city.height, 0.18]} />
                      <meshStandardMaterial color={mainColor} metalness={0.85} roughness={0.2} />
                    </mesh>
                  ))
                )}

                {/* Levitating Orb Core */}
                <mesh position={[0, 0, 0]}>
                  <octahedronGeometry args={[0.6, 2]} />
                  <meshStandardMaterial
                    color={accentGlow}
                    emissive={accentGlow}
                    emissiveIntensity={1.8}
                    wireframe
                  />
                </mesh>
              </group>
            )}

            {/* ARCHITECTURE TYPE 3: SATELLITE LINK (Spire with Transceiver Array) */}
            {!city.isHub && city.category === 'Satellite Link' && (
              <group position={[0, city.height / 2, 0]}>
                {/* Tapered Central Spire */}
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.3, 0.7, city.height, 6]} />
                  <meshStandardMaterial color={mainColor} metalness={0.7} roughness={0.3} />
                </mesh>

                {/* Dish Array at top */}
                <group position={[0, city.height * 0.45, 0]} rotation={[0.4, 0.5, 0]}>
                  <mesh>
                    <cylinderGeometry args={[0.8, 0.1, 0.2, 16]} />
                    <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.1} />
                  </mesh>
                  <mesh position={[0, 0.3, 0]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
                    <meshBasicMaterial color={accentGlow} />
                  </mesh>
                </group>
              </group>
            )}

            {/* ARCHITECTURE TYPE 4: EDGE RELAY (Angular Server Blades) */}
            {!city.isHub && city.category === 'Edge Relay' && (
              <group position={[0, city.height / 2, 0]}>
                {/* Slanted Blade Chassis */}
                <mesh position={[0, 0, 0]} rotation={[0, 0, 0.08]}>
                  <boxGeometry args={[0.8, city.height, 0.8]} />
                  <meshStandardMaterial color={mainColor} metalness={0.8} roughness={0.2} />
                </mesh>

                {/* Vertical Optical Fiber Light Strip */}
                <mesh position={[0.42, 0, 0]}>
                  <boxGeometry args={[0.04, city.height * 0.9, 0.2]} />
                  <meshBasicMaterial color={accentGlow} toneMapped={false} />
                </mesh>
              </group>
            )}

            {/* ARCHITECTURE TYPE 5: DATA CENTER (Stacked High-Density Rack Blocks) */}
            {!city.isHub && city.category === 'Data Center' && (
              <group position={[0, city.height / 2, 0]}>
                {/* Stacked Server Modular Units */}
                {[0.2, 0.6].map((fraction, bIdx) => (
                  <mesh key={bIdx} position={[0, (fraction - 0.4) * city.height, 0]}>
                    <boxGeometry args={[0.95, city.height * 0.35, 0.95]} />
                    <meshStandardMaterial color={mainColor} metalness={0.75} roughness={0.25} />
                  </mesh>
                ))}

                {/* Glowing Gap Cooling Layer */}
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.85, 0.1, 0.85]} />
                  <meshBasicMaterial color={accentGlow} toneMapped={false} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
