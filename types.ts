import { Vector3 } from 'three';

export type NodeCategory = 'Data Center' | 'Edge Relay' | 'Satellite Link' | 'Quantum Node';

export interface CityData {
  id: number;
  position: Vector3;
  height: number;
  name: string;
  code: string;
  region: string;
  value: number;
  throughput: number; // in Gbps
  latency: number; // in ms
  status: 'active' | 'warning' | 'critical';
  isHub: boolean;
  category: NodeCategory;
}

export interface ArcData {
  id: number;
  start: Vector3;
  end: Vector3;
  sourceCity: CityData;
  targetCity: CityData;
  speed: number;
  volume: number; // Gbps flow
}

export type ThemePreset = 'cyberpunk' | 'tactical' | 'solar' | 'onyx' | 'emerald';

export interface ThemeColors {
  id: ThemePreset;
  name: string;
  terrainLow: string;
  terrainHigh: string;
  terrainPeak: string;
  waterColor: string;
  towerColor: string;
  hubColor: string;
  arcColor: string;
  bgFogColor: string;
  sunColor: string;
  beaconColor: string;
}

export type CameraMode = 'orbit' | 'drone' | 'iso' | 'focusNode';

export interface MapConfig {
  theme: ThemePreset;
  showWater: boolean;
  showWireframe: boolean;
  showContours: boolean;
  showBeacons: boolean;
  arcPulseSpeed: number;
  particleDensity: number;
  audioEnabled: boolean;
  cameraMode: CameraMode;
  selectedCategory: string; // 'ALL' or specific category
}
