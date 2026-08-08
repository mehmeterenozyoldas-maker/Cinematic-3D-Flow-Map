import React, { useState, Suspense, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { CinematicMap } from './components/CinematicMap';
import { HUDOverlay } from './components/HUDOverlay';
import { CityData, MapConfig } from './types';

const App: React.FC = () => {
  const [activeNode, setActiveNode] = useState<CityData | null>(null);
  const [selectedNode, setSelectedNode] = useState<CityData | null>(null);

  const [nodeCount, setNodeCount] = useState<number>(100);
  const [totalThroughput, setTotalThroughput] = useState<number>(0);

  const [config, setConfig] = useState<MapConfig>({
    theme: 'cyberpunk',
    showWater: true,
    showWireframe: false,
    showContours: true,
    showBeacons: true,
    arcPulseSpeed: 1.2,
    particleDensity: 0.8,
    audioEnabled: true,
    cameraMode: 'orbit',
    selectedCategory: 'ALL',
  });

  const handleChangeConfig = useCallback((newConfig: Partial<MapConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  }, []);

  const handleDataGenerated = useCallback((nodes: CityData[], throughput: number) => {
    setNodeCount(nodes.length);
    setTotalThroughput(throughput);
  }, []);

  return (
    <div className="relative w-full h-screen bg-slate-950 text-white font-sans overflow-hidden selection:bg-red-500 selection:text-white">
      {/* 3D Canvas Scene */}
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, stencil: false, alpha: false, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <CinematicMap
            config={config}
            activeNode={activeNode}
            selectedNode={selectedNode}
            onHoverNode={setActiveNode}
            onSelectNode={setSelectedNode}
            onDataGenerated={handleDataGenerated}
          />
        </Suspense>
      </Canvas>

      <Loader />

      {/* Futuristic Tactical HUD Overlay */}
      <HUDOverlay
        config={config}
        onChangeConfig={handleChangeConfig}
        activeNode={activeNode}
        selectedNode={selectedNode}
        onSelectNode={setSelectedNode}
        nodeCount={nodeCount}
        totalThroughput={totalThroughput}
      />
    </div>
  );
};

export default App;
