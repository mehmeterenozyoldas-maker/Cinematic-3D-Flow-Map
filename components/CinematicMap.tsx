import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { EffectComposer, DepthOfField, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { getTerrainHeight } from '../utils/noise';
import { CityData, ArcData, MapConfig, NodeCategory } from '../types';
import { THEMES } from '../utils/themes';
import { soundFx } from '../utils/sound';
import { EnhancedTerrain } from './EnhancedTerrain';
import { WaterPlane } from './WaterPlane';
import { FlowArcs } from './FlowArcs';
import { NodeBeacons } from './NodeBeacons';
import { DataCenterArchitectures } from './DataCenterArchitectures';

const TERRAIN_WIDTH = 100;
const TERRAIN_DEPTH = 100;
const TOWER_COUNT = 100;
const HUB_INDEX = 0;

interface CinematicMapProps {
  config: MapConfig;
  activeNode: CityData | null;
  selectedNode: CityData | null;
  onHoverNode: (node: CityData | null) => void;
  onSelectNode: (node: CityData | null) => void;
  onDataGenerated: (nodes: CityData[], totalThroughput: number) => void;
}

export const CinematicMap: React.FC<CinematicMapProps> = ({
  config,
  activeNode,
  selectedNode,
  onHoverNode,
  onSelectNode,
  onDataGenerated,
}) => {
  const { camera } = useThree();
  const orbitControlsRef = useRef<any>(null);
  const theme = THEMES[config.theme];

  const [hoveredId, setHoveredId] = useState<number | null>(null);

  // Generate procedural dataset of 100 nodes and network arcs
  const { cities, arcs, totalThroughput } = useMemo(() => {
    const _cities: CityData[] = [];
    const _arcs: ArcData[] = [];
    let _totalTp = 0;

    const categories: NodeCategory[] = ['Data Center', 'Edge Relay', 'Satellite Link', 'Quantum Node'];
    const regions = ['US-EAST', 'EU-WEST', 'AP-SOUTH', 'SA-EAST', 'AF-SOUTH', 'US-WEST'];

    for (let i = 0; i < TOWER_COUNT; i++) {
      let x, z, h;
      let attempts = 0;
      do {
        x = (Math.random() - 0.5) * TERRAIN_WIDTH * 0.85;
        z = (Math.random() - 0.5) * TERRAIN_DEPTH * 0.85;
        h = getTerrainHeight(x, z, TERRAIN_WIDTH, TERRAIN_DEPTH);
        attempts++;
      } while (h < 1.2 && attempts < 15);

      const isHub = i === HUB_INDEX;
      const throughput = isHub ? 2400 : Math.floor(100 + Math.random() * 850);
      const latency = Math.floor(5 + Math.random() * 45);
      const status = isHub ? 'active' : Math.random() > 0.85 ? 'warning' : Math.random() > 0.95 ? 'critical' : 'active';
      const category = isHub ? 'Data Center' : categories[i % categories.length];
      const region = regions[i % regions.length];

      _totalTp += throughput;

      _cities.push({
        id: i,
        position: new THREE.Vector3(x, h, -z),
        height: isHub ? 6.5 : 1.5 + Math.random() * 3.0,
        name: isHub ? 'GLOBAL HUB ALPHA' : `NODE_${region}_0${i}`,
        code: isHub ? 'HUB-01' : `${region.slice(0, 2)}-${100 + i}`,
        region,
        value: Math.floor(Math.random() * 8000) + 1200,
        throughput,
        latency,
        status,
        isHub,
        category,
      });
    }

    // Connect Hub to top 30 nodes with quadratic arcs
    const hub = _cities[HUB_INDEX];
    for (let i = 1; i < 32; i++) {
      const target = _cities[i];
      const start = new THREE.Vector3(hub.position.x, hub.position.y + hub.height, hub.position.z);
      const end = new THREE.Vector3(target.position.x, target.position.y + target.height, target.position.z);

      _arcs.push({
        id: i,
        start,
        end,
        sourceCity: hub,
        targetCity: target,
        speed: 0.8 + Math.random() * 0.8,
        volume: target.throughput,
      });
    }

    return { cities: _cities, arcs: _arcs, totalThroughput: _totalTp };
  }, []);

  // Pass generated data back to parent for global counters
  useEffect(() => {
    onDataGenerated(cities, totalThroughput);
  }, [cities, totalThroughput, onDataGenerated]);

  // Filter cities by selected category if applicable
  const filteredCities = useMemo(() => {
    if (config.selectedCategory === 'ALL') return cities;
    return cities.filter((c) => c.category === config.selectedCategory || c.isHub);
  }, [cities, config.selectedCategory]);

  // Dynamic Camera Transitions according to CameraMode or Focus Node
  useFrame((state, delta) => {
    if (!orbitControlsRef.current) return;

    const targetNode = selectedNode || activeNode;

    if (config.cameraMode === 'focusNode' && targetNode) {
      const targetPos = new THREE.Vector3(
        targetNode.position.x,
        targetNode.position.y + 4,
        targetNode.position.z
      );
      const camPos = new THREE.Vector3(
        targetNode.position.x + 12,
        targetNode.position.y + 10,
        targetNode.position.z + 18
      );

      camera.position.lerp(camPos, delta * 3.0);
      orbitControlsRef.current.target.lerp(targetPos, delta * 3.0);
      orbitControlsRef.current.update();
    } else if (config.cameraMode === 'drone') {
      const dronePos = new THREE.Vector3(0, 55, 1);
      const targetPos = new THREE.Vector3(0, 2, 0);
      camera.position.lerp(dronePos, delta * 2.0);
      orbitControlsRef.current.target.lerp(targetPos, delta * 2.0);
      orbitControlsRef.current.update();
    } else if (config.cameraMode === 'iso') {
      const isoPos = new THREE.Vector3(35, 30, 35);
      const targetPos = new THREE.Vector3(0, 2, 0);
      camera.position.lerp(isoPos, delta * 2.0);
      orbitControlsRef.current.target.lerp(targetPos, delta * 2.0);
      orbitControlsRef.current.update();
    }
  });

  return (
    <>
      <color attach="background" args={[theme.bgFogColor]} />
      <fog attach="fog" args={[theme.bgFogColor, 25, 110]} />

      <ambientLight intensity={0.35} />
      <directionalLight
        position={[45, 40, 25]}
        intensity={2.2}
        castShadow
        shadow-bias={-0.0001}
        color={theme.sunColor}
      />
      <directionalLight position={[-20, 15, -15]} intensity={0.6} color={theme.waterColor} />

      {/* 3D Scene Group */}
      <group>
        <EnhancedTerrain
          theme={theme}
          showWireframe={config.showWireframe}
          showContours={config.showContours}
          width={TERRAIN_WIDTH}
          depth={TERRAIN_DEPTH}
        />

        <WaterPlane color={theme.waterColor} visible={config.showWater} />

        {/* Speculative Sci-Fi Data Center Building Architectures */}
        <DataCenterArchitectures
          cities={filteredCities}
          theme={theme}
          selectedCategory={config.selectedCategory}
          hoveredId={hoveredId}
          selectedNode={selectedNode}
          onHoverNode={(node) => {
            setHoveredId(node ? node.id : null);
            onHoverNode(node);
          }}
          onSelectNode={onSelectNode}
          audioEnabled={config.audioEnabled}
        />

        <FlowArcs arcs={arcs} theme={theme} speedMultiplier={config.arcPulseSpeed} />

        <NodeBeacons nodes={filteredCities} theme={theme} visible={config.showBeacons} />

        <AtmosphereParticles density={config.particleDensity} theme={theme} />
      </group>

      <OrbitControls
        ref={orbitControlsRef}
        autoRotate={config.cameraMode === 'orbit'}
        autoRotateSpeed={0.6}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={8}
        maxDistance={80}
        target={[0, 4, 0]}
        enableDamping
        dampingFactor={0.05}
      />

      {/* Post Processing Effects */}
      <EffectComposer disableNormalPass>
        <Bloom
          luminanceThreshold={0.45}
          intensity={1.6}
          mipmapBlur
          radius={0.4}
        />
        <DepthOfField
          focusDistance={0.025}
          focalLength={0.06}
          bokehScale={2.2}
          height={480}
        />
        <Vignette eskil={false} offset={0.12} darkness={0.75} />
      </EffectComposer>
    </>
  );
};
