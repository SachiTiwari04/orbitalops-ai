import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Preload, Html } from '@react-three/drei';
import * as THREE from 'three';

import Earth from '../Earth/Earth';
import OrbitRenderer from '../Orbit/OrbitRenderer';
import Starfield from '../Stars/Starfield';
import Lighting from './Lighting';
import { GroundStationsManager } from '../GroundStations/GroundStationMarker';
import type { GroundStation } from '@/types';
import SpaceHUD from '../HUD/SpaceHUD';

// ---------------------------------------------------------------------------
// Camera Controller with Configurable Presets (35-45% Earth Occupancy)
// ---------------------------------------------------------------------------
export type ScenePreset = 'dashboard' | 'digitalTwin' | 'groundStations' | 'simulation';

interface PresetConfig {
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  minDistance: number;
  maxDistance: number;
}

export const PRESET_CONFIGS: Record<ScenePreset, PresetConfig> = {
  dashboard: {
    cameraPosition: [2.05, 1.02, 3.50], // 9% closer -> Earth occupies ~47.6% viewport, prominent centerpiece
    cameraTarget: [0, 0, 0],
    minDistance: 1.6,
    maxDistance: 10.0,
  },
  digitalTwin: {
    cameraPosition: [2.14, 1.07, 3.66], // 9% closer -> Earth occupies ~45.6% viewport, full orbit loop contained
    cameraTarget: [0, 0, 0],
    minDistance: 1.6,
    maxDistance: 10.5,
  },
  groundStations: {
    cameraPosition: [2.09, 1.05, 3.58], // 9% closer -> Earth occupies ~46.6% viewport, global coverage & links readable
    cameraTarget: [0, 0, 0],
    minDistance: 1.6,
    maxDistance: 10.0,
  },
  simulation: {
    cameraPosition: [2.05, 1.02, 3.50], // 9% closer -> Earth occupies ~47.6% viewport, simulation trajectory view
    cameraTarget: [0, 0, 0],
    minDistance: 1.6,
    maxDistance: 10.0,
  },
};

const CameraController: React.FC<{ preset: ScenePreset }> = ({ preset }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);

  const config = PRESET_CONFIGS[preset] || PRESET_CONFIGS.dashboard;

  useEffect(() => {
    camera.position.set(...config.cameraPosition);
    camera.lookAt(...config.cameraTarget);
    if (controlsRef.current) {
      controlsRef.current.target.set(...config.cameraTarget);
      controlsRef.current.update();
    }
  }, [camera, preset, config]);

  // Handle double click to recenter
  useEffect(() => {
    const handleDoubleClick = () => {
      if (controlsRef.current) {
        controlsRef.current.reset();
      }
    };
    gl.domElement.addEventListener('dblclick', handleDoubleClick);
    return () => {
      gl.domElement.removeEventListener('dblclick', handleDoubleClick);
    };
  }, [gl]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={config.minDistance}
      maxDistance={config.maxDistance}
      enablePan={false}
      autoRotate={false}
    />
  );
};

// Fallback component for Suspense
const SceneLoader = () => (
  <Html center>
    <div style={{ color: 'var(--color-accent-blue)', fontFamily: 'var(--font-family-mono)', fontSize: '11px', letterSpacing: '0.1em' }}>
      INITIALIZING ORBITAL TELEMETRY...
    </div>
  </Html>
);

export interface SpaceSceneProps {
  scenePreset?: ScenePreset;
  onWebGLFallback?: () => void;
  groundStations?: GroundStation[];
}

const SpaceScene: React.FC<SpaceSceneProps> = ({ 
  scenePreset = 'dashboard', 
  groundStations = [] 
}) => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        camera={{ fov: 42, near: 0.1, far: 1000 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color('#050814'));
        }}
      >
        <CameraController preset={scenePreset} />
        <Lighting />
        <Starfield />
        
        <Suspense fallback={<SceneLoader />}>
          <group rotation={[0, 0, 0]}>
            <Earth />
            <OrbitRenderer />
            <GroundStationsManager stations={groundStations} />
          </group>
          <Preload all />
        </Suspense>
      </Canvas>
      
      {/* 2D Overlay */}
      <SpaceHUD />
    </div>
  );
};

export default React.memo(SpaceScene);

