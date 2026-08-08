import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Radio,
  Sliders,
  Maximize2,
  Volume2,
  VolumeX,
  Layers,
  Globe,
  Zap,
  Eye,
  Settings,
  Compass,
  Cpu,
  RefreshCw,
  ShieldAlert,
  Server,
  Crosshair,
} from 'lucide-react';
import { CityData, MapConfig, ThemePreset, CameraMode } from '../types';
import { THEMES } from '../utils/themes';

interface HUDOverlayProps {
  config: MapConfig;
  onChangeConfig: (newConfig: Partial<MapConfig>) => void;
  activeNode: CityData | null;
  selectedNode: CityData | null;
  onSelectNode: (node: CityData | null) => void;
  nodeCount: number;
  totalThroughput: number;
}

export const HUDOverlay: React.FC<HUDOverlayProps> = ({
  config,
  onChangeConfig,
  activeNode,
  selectedNode,
  onSelectNode,
  nodeCount,
  totalThroughput,
}) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const displayNode = selectedNode || activeNode;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 sm:p-6 overflow-hidden select-none font-sans">
      {/* Top Navigation Header */}
      <header className="flex justify-between items-start pointer-events-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 flex items-center justify-center shadow-lg text-red-500">
            <Globe className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white drop-shadow-md">
                <span className="text-red-500">TERRA</span>_FLOW
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-red-500/20 text-red-400 border border-red-500/30 rounded-full">
                V3.0 VFX
              </span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wider font-mono">
              GEOSPATIAL TOPOLOGY // {THEMES[config.theme].name.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Global Live Stats & Quick Toggles */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="hidden md:flex items-center space-x-4 bg-slate-900/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-xl shadow-xl font-mono text-xs text-slate-300">
            <div className="flex items-center space-x-1.5">
              <Server className="w-3.5 h-3.5 text-blue-400" />
              <span>NODES: <strong className="text-white">{nodeCount}</strong></span>
            </div>
            <div className="h-3 w-[1px] bg-slate-700" />
            <div className="flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>THROUGHPUT: <strong className="text-white">{(totalThroughput / 1000).toFixed(1)} Tbps</strong></span>
            </div>
          </div>

          {/* Audio Mute/Unmute */}
          <button
            onClick={() => onChangeConfig({ audioEnabled: !config.audioEnabled })}
            className={`p-2.5 rounded-xl backdrop-blur-md border transition-all shadow-lg ${
              config.audioEnabled
                ? 'bg-red-500/20 border-red-500/40 text-red-400 hover:bg-red-500/30'
                : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Toggle Audio Feedback"
          >
            {config.audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Control Settings Drawer Toggle */}
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-xl backdrop-blur-md border transition-all shadow-lg ${
              panelOpen
                ? 'bg-red-500 text-white border-red-400'
                : 'bg-slate-900/80 border-slate-800 text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span className="text-xs font-mono font-medium hidden sm:inline">TACTICAL HUD</span>
          </button>
        </div>
      </header>

      {/* Main HUD Body Layer */}
      <div className="relative flex-1 my-4 flex items-start justify-between pointer-events-none">
        {/* Left Side Settings Drawer */}
        <AnimatePresence>
          {panelOpen && (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.2 }}
              className="w-80 max-h-[calc(100vh-180px)] overflow-y-auto pointer-events-auto bg-slate-900/90 backdrop-blur-xl border border-slate-800 p-4 rounded-2xl shadow-2xl space-y-5 text-slate-300 text-xs custom-scrollbar"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2 font-mono text-slate-200 font-bold">
                  <Settings className="w-4 h-4 text-red-500" />
                  <span>DISPLAY & ENVIRONMENT</span>
                </div>
                <button
                  onClick={() => setPanelOpen(false)}
                  className="text-slate-500 hover:text-white text-xs font-mono"
                >
                  [ESC]
                </button>
              </div>

              {/* Theme Presets */}
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">
                  Color Theme Preset
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(THEMES) as ThemePreset[]).map((key) => {
                    const themeObj = THEMES[key];
                    const active = config.theme === key;
                    return (
                      <button
                        key={key}
                        onClick={() => onChangeConfig({ theme: key })}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all ${
                          active
                            ? 'bg-red-500/20 border-red-500/50 text-white font-medium'
                            : 'bg-slate-800/40 border-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <span className="font-sans">{themeObj.name}</span>
                        <div className="flex items-center space-x-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/20"
                            style={{ backgroundColor: themeObj.terrainHigh }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/20"
                            style={{ backgroundColor: themeObj.arcColor }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Camera Angle Presets */}
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">
                  Camera Perspective
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'orbit', label: 'Auto Orbit', icon: Compass },
                    { id: 'drone', label: 'Overhead', icon: Layers },
                    { id: 'iso', label: 'Tactical Iso', icon: Crosshair },
                    { id: 'focusNode', label: 'Node Lock', icon: Eye },
                  ].map((mode) => {
                    const Icon = mode.icon;
                    const active = config.cameraMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => onChangeConfig({ cameraMode: mode.id as CameraMode })}
                        className={`flex items-center space-x-2 px-2.5 py-2 rounded-xl border transition-all ${
                          active
                            ? 'bg-blue-500/20 border-blue-500/50 text-blue-300 font-medium'
                            : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[11px]">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Render Layer Toggles */}
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">
                  Topology Layer Overlays
                </label>
                <div className="space-y-1.5 font-mono">
                  {[
                    { id: 'showWater', label: 'Water Surface' },
                    { id: 'showWireframe', label: 'Wireframe Mesh' },
                    { id: 'showContours', label: 'Elevation Contours' },
                    { id: 'showBeacons', label: 'Volumetric Beacons' },
                  ].map((item) => {
                    const key = item.id as keyof MapConfig;
                    const val = !!config[key];
                    return (
                      <button
                        key={item.id}
                        onClick={() => onChangeConfig({ [key]: !val })}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg border text-[11px] transition-all ${
                          val
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-800/30 border-slate-800 text-slate-500'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded ${val ? 'bg-emerald-500/30 text-emerald-300' : 'bg-slate-700 text-slate-400'}`}>
                          {val ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flow Speed Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Arc Pulse Velocity
                  </label>
                  <span className="font-mono text-[10px] text-red-400">{config.arcPulseSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={config.arcPulseSpeed}
                  onChange={(e) => onChangeConfig({ arcPulseSpeed: parseFloat(e.target.value) })}
                  className="w-full accent-red-500 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">
                  Category Filter
                </label>
                <select
                  value={config.selectedCategory}
                  onChange={(e) => onChangeConfig({ selectedCategory: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500"
                >
                  <option value="ALL">ALL CATEGORIES (100 Nodes)</option>
                  <option value="Data Center">Data Center</option>
                  <option value="Edge Relay">Edge Relay</option>
                  <option value="Satellite Link">Satellite Link</option>
                  <option value="Quantum Node">Quantum Node</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Side / Bottom Inspection Modal Card */}
        <div className="w-full sm:w-80 ml-auto pointer-events-auto">
          <AnimatePresence>
            {displayNode && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-slate-900/90 backdrop-blur-xl border-l-4 border-l-red-500 border border-slate-800/80 p-4 rounded-2xl shadow-2xl text-slate-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono font-bold text-red-400">{displayNode.code}</span>
                      <span
                        className={`px-2 py-0.5 text-[9px] font-mono rounded-full font-bold uppercase ${
                          displayNode.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : displayNode.status === 'warning'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {displayNode.status}
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-white tracking-tight mt-0.5">{displayNode.name}</h2>
                  </div>
                  {selectedNode && (
                    <button
                      onClick={() => onSelectNode(null)}
                      className="text-slate-500 hover:text-white text-xs font-mono bg-slate-800 p-1 rounded-md"
                      title="Clear Selection"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-400 mb-3 flex items-center space-x-2 font-mono">
                  <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                  <span>{displayNode.category.toUpperCase()} // REGION: {displayNode.region}</span>
                </div>

                {/* Telemetry Metrics */}
                <div className="grid grid-cols-2 gap-2 my-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 font-mono">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Throughput</div>
                    <div className="text-sm font-bold text-white flex items-center space-x-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>{displayNode.throughput} Gbps</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Latency</div>
                    <div className="text-sm font-bold text-white flex items-center space-x-1">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{displayNode.latency} ms</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Elevation</div>
                    <div className="text-sm font-bold text-slate-300">{displayNode.height.toFixed(1)} m</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Data Volume</div>
                    <div className="text-sm font-bold text-slate-300">{displayNode.value.toLocaleString()}</div>
                  </div>
                </div>

                {/* Sparkline Graph Visualizer */}
                <div className="mt-2 pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
                    <span>LIVE SIGNAL STREAM</span>
                    <span>99.98% UPTIME</span>
                  </div>
                  <div className="h-8 flex items-end space-x-1 bg-slate-950/40 p-1 rounded-lg">
                    {[40, 65, 30, 85, 95, 60, 75, 50, 90, 100, 70, 80, 85, 60, 95].map((val, idx) => (
                      <div
                        key={idx}
                        className="flex-1 bg-gradient-to-t from-red-600 to-red-400 rounded-t-sm transition-all duration-300"
                        style={{ height: `${val}%` }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectNode(displayNode);
                    onChangeConfig({ cameraMode: 'focusNode' });
                  }}
                  className="mt-3 w-full py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-xl font-mono text-xs font-semibold flex items-center justify-center space-x-2 transition-all"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>LOCK FOCUS CAMERA</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer System Telemetry */}
      <footer className="flex justify-between items-center text-[11px] text-slate-500 font-mono pointer-events-auto">
        <div className="flex items-center space-x-4">
          <span>ENGINE: THREE.R160</span>
          <span className="hidden sm:inline">POST-FX: BLOOM + DOF + VIGNETTE</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="hidden md:inline">CLICK NODE TO LOCK // SCROLL ZOOM // DRAG ROTATE</span>
        </div>
      </footer>
    </div>
  );
};
