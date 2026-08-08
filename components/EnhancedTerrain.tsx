import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../utils/noise';
import { ThemeColors } from '../types';

interface EnhancedTerrainProps {
  theme: ThemeColors;
  showWireframe: boolean;
  showContours: boolean;
  width?: number;
  depth?: number;
  segments?: number;
}

export const EnhancedTerrain: React.FC<EnhancedTerrainProps> = ({
  theme,
  showWireframe,
  showContours,
  width = 100,
  depth = 100,
  segments = 160,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  // Generate terrain geometry and height attributes
  const { geometry, colorsArray, maxH } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(width, depth, segments, segments);
    const posAttr = geom.attributes.position;
    const count = posAttr.count;
    const colors = new Float32Array(count * 3);

    let highest = 0;

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getY(i); // Plane is XY, we dispace Z and rotate X by -PI/2 later

      const h = getTerrainHeight(x, z, width, depth);
      posAttr.setZ(i, h);

      if (h > highest) highest = h;
    }

    geom.computeVertexNormals();
    return { geometry: geom, colorsArray: colors, maxH: highest || 18.0 };
  }, [width, depth, segments]);

  // Recalculate vertex colors whenever theme changes
  useEffect(() => {
    if (!geometry) return;

    const posAttr = geometry.attributes.position;
    const count = posAttr.count;
    const colorAttr = geometry.attributes.color as THREE.BufferAttribute || 
      new THREE.BufferAttribute(new Float32Array(count * 3), 3);

    const cLow = new THREE.Color(theme.terrainLow);
    const cHigh = new THREE.Color(theme.terrainHigh);
    const cPeak = new THREE.Color(theme.terrainPeak);

    const colors = colorAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const h = posAttr.getZ(i);
      const normH = Math.min(1.0, Math.max(0, h / maxH));

      let c = new THREE.Color();
      if (normH < 0.45) {
        c.copy(cLow).lerp(cHigh, normH / 0.45);
      } else {
        c.copy(cHigh).lerp(cPeak, (normH - 0.45) / 0.55);
      }

      // Contour line effect
      if (showContours) {
        const contourInterval = 1.2;
        const distToContour = Math.abs((h % contourInterval) - contourInterval * 0.5);
        if (distToContour < 0.08) {
          c.lerp(new THREE.Color('#ffffff'), 0.5);
        }
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('color', colorAttr);
    colorAttr.needsUpdate = true;
  }, [geometry, theme, showContours, maxH]);

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          ref={materialRef}
          vertexColors
          roughness={0.75}
          metalness={0.2}
          wireframe={showWireframe}
          flatShading={false}
        />
      </mesh>
    </group>
  );
};
