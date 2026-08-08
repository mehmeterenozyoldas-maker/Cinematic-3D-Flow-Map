import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ArcData, ThemeColors } from '../types';

interface FlowArcsProps {
  arcs: ArcData[];
  theme: ThemeColors;
  speedMultiplier: number;
}

export const FlowArcs: React.FC<FlowArcsProps> = ({ arcs, theme, speedMultiplier }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const particleGroupRef = useRef<THREE.Group>(null);

  // Shader material for glowing energy arcs
  const arcMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(theme.arcColor) },
        uSpeed: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPosition;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uSpeed;
        varying vec2 vUv;
        varying vec3 vWorldPosition;

        void main() {
          // Flowing energy pulses along the curve
          float pulse1 = fract(vUv.x * 3.0 - uTime * uSpeed * 0.8);
          float pulse2 = fract(vUv.x * 5.0 - uTime * uSpeed * 1.4 + 0.5);

          float glow1 = smoothstep(0.0, 0.15, pulse1) * smoothstep(0.4, 0.15, pulse1);
          float glow2 = smoothstep(0.0, 0.1, pulse2) * smoothstep(0.3, 0.1, pulse2);

          vec3 baseColor = uColor * 0.35;
          vec3 pulseColor = uColor * (glow1 * 4.0 + glow2 * 6.0 + 1.2);

          float alpha = 0.4 + (glow1 + glow2) * 0.6;
          gl_FragColor = vec4(baseColor + pulseColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  // Update theme color & speed in shader
  useMemo(() => {
    if (arcMaterial) {
      arcMaterial.uniforms.uColor.value.set(theme.arcColor);
    }
  }, [arcMaterial, theme.arcColor]);

  // Curve geometry creation
  const arcGeometries = useMemo(() => {
    return arcs.map((arc) => {
      const dist = arc.start.distanceTo(arc.end);
      const mid = new THREE.Vector3().addVectors(arc.start, arc.end).multiplyScalar(0.5);
      mid.y += Math.max(3, dist * 0.45);

      const curve = new THREE.QuadraticBezierCurve3(arc.start, mid, arc.end);
      const geometry = new THREE.TubeGeometry(curve, 48, 0.12, 8, false);
      return { curve, geometry, arc };
    });
  }, [arcs]);

  // Data packet particles moving along bezier curves
  const packetCount = arcs.length * 2;
  const packetInstancedRef = useRef<THREE.InstancedMesh>(null);

  const packetData = useMemo(() => {
    return Array.from({ length: packetCount }, (_, i) => {
      const arcIndex = i % arcs.length;
      return {
        arcIndex,
        progress: Math.random(),
        speed: (0.2 + Math.random() * 0.4) * (arcs[arcIndex].speed || 1.0),
        size: 0.25 + Math.random() * 0.2,
      };
    });
  }, [arcs, packetCount]);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      shaderRef.current.uniforms.uSpeed.value = speedMultiplier;
    }

    // Animate data packet spheres along curves
    if (packetInstancedRef.current) {
      const tempObj = new THREE.Object3D();
      const packetColor = new THREE.Color(theme.arcColor).multiplyScalar(2.0);

      packetData.forEach((packet, i) => {
        packet.progress = (packet.progress + delta * packet.speed * speedMultiplier) % 1.0;
        const curveGeom = arcGeometries[packet.arcIndex];
        if (curveGeom) {
          const point = curveGeom.curve.getPoint(packet.progress);
          tempObj.position.copy(point);
          tempObj.scale.setScalar(packet.size * (1 + Math.sin(state.clock.elapsedTime * 6 + i) * 0.3));
          tempObj.updateMatrix();
          packetInstancedRef.current!.setMatrixAt(i, tempObj.matrix);
        }
      });
      packetInstancedRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Curved Tubes */}
      {arcGeometries.map(({ geometry }, index) => (
        <mesh key={index} geometry={geometry}>
          <primitive object={arcMaterial} ref={index === 0 ? shaderRef : undefined} attach="material" />
        </mesh>
      ))}

      {/* Flowing Data Packet Spheres */}
      <instancedMesh
        ref={packetInstancedRef}
        args={[undefined, undefined, packetCount]}
      >
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshBasicMaterial color={theme.arcColor} toneMapped={false} />
      </instancedMesh>
    </group>
  );
};
