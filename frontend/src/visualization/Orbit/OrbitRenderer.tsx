import React, { useMemo } from 'react';
import OrbitPath from './OrbitPath';
import Satellite from './Satellite';
import { OrbitalElements } from '../Utils/orbit';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { latLonToVector3 } from '../Utils/math';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const MOCK_CONSTELLATION: Array<{ id: string, elements: OrbitalElements, color?: string }> = [
  { id: 'SAT-ALPHA', elements: { semiMajorAxis: 1.45, eccentricity: 0, inclination: 51.6, rightAscension: 0, argumentOfPeriapsis: 0 }, color: '#33E6FF' },
  { id: 'SAT-BETA', elements: { semiMajorAxis: 1.58, eccentricity: 0.05, inclination: 98.2, rightAscension: 45, argumentOfPeriapsis: 90 }, color: '#00ff88' },
];

const OrbitRenderer: React.FC = () => {
  const { telemetry, history, digitalTwin } = useTelemetry();

  // Primary satellite live coordinates
  const primarySatPos = useMemo(() => {
    if (!telemetry) return new THREE.Vector3(1.45, 0, 0); // Default fallback
    // altitude is in km, scale down for 3D engine. Earth radius is ~6371km. 
    // If earth mesh is radius 1, altitude is 1 + (alt/6371).
    const altScale = telemetry.altitude / 6371;
    return latLonToVector3(telemetry.latitude, telemetry.longitude, altScale);
  }, [telemetry]);

  // Historical trajectory spline
  const historyPoints = useMemo(() => {
    if (!history || history.length < 2) return [];
    return history.map(point => {
      const altScale = point.altitude / 6371;
      return latLonToVector3(point.latitude, point.longitude, altScale);
    });
  }, [history]);

  return (
    <group>
      {/* 1. Primary Live Satellite */}
      <group key="orbit-group-PRIMARY">
        {/* Predictive Orbit (Using SAT-ALPHA elements as base) */}
        <OrbitPath elements={MOCK_CONSTELLATION[0]!.elements} color="#33E6FF" opacity={0.35} />
        
        {/* Historical Trajectory (Ground Track) */}
        {historyPoints.length > 1 && (
          <Line
            points={historyPoints}
            color="#33E6FF"
            lineWidth={1.2}
            opacity={0.5}
            transparent
          />
        )}
        
        {/* The Satellite Mesh */}
        <Satellite 
          id="PRIMARY" 
          targetPosition={primarySatPos}
          status={digitalTwin?.operational_status ?? 'NOMINAL'}
        />
        
        {/* Velocity Vector Arrow */}
        {historyPoints.length >= 2 && telemetry && (
          <primitive 
            object={new THREE.ArrowHelper(
              new THREE.Vector3().subVectors(
                historyPoints[historyPoints.length - 1]!,
                historyPoints[historyPoints.length - 2]!
              ).normalize(),
              primarySatPos,
              Math.max(0.15, (telemetry.speed / 7800) * 0.25), // length
              0xffaa00, // color
              0.08, // headLength
              0.05  // headWidth
            )} 
          />
        )}
      </group>

      {/* 2. Background Constellation (Simulation / Decor) */}
      {MOCK_CONSTELLATION.slice(1).map((sat) => (
        <group key={`orbit-group-${sat.id}`}>
          <OrbitPath elements={sat.elements} color={sat.color} opacity={0.15} />
          {/* We pass elements for mock auto-animation since these aren't live telemetry driven */}
          <Satellite 
            id={sat.id} 
            elements={sat.elements} 
            status="NOMINAL"
          />
        </group>
      ))}
    </group>
  );
};

export default React.memo(OrbitRenderer);
