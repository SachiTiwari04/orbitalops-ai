import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPositionOnOrbit, OrbitalElements } from '../Utils/orbit';

type SatelliteStatus = 'NOMINAL' | 'WARNING' | 'CRITICAL' | 'DRIFTING';

interface SatelliteProps {
  id: string;
  elements?: OrbitalElements; // Optional if targetPosition is provided
  targetPosition?: THREE.Vector3; // For live telemetry interpolation
  progress?: number; 
  status?: SatelliteStatus;
}

const statusColors: Record<string, string> = {
  NOMINAL: '#00d4ff',
  WARNING: '#ffaa00',
  CRITICAL: '#ff4466',
  DRIFTING: '#ffaa00',
  OFFLINE: '#5a6178'
};

const Satellite: React.FC<SatelliteProps> = ({ 
  id, 
  elements, 
  targetPosition,
  progress = 0,
  status = 'NOMINAL'
}) => {
  const satRef = useRef<THREE.Group>(null);
  
  // Create base geometry once (scaled ~2x)
  const { bodyGeo, panelGeo } = useMemo(() => {
    return {
      bodyGeo: new THREE.CylinderGeometry(0.035, 0.035, 0.11, 16),
      panelGeo: new THREE.BoxGeometry(0.28, 0.005, 0.09),
    };
  }, []);

  // Material dynamic state with subtle emissive highlights
  const { bodyMat, panelMat } = useMemo(() => {
    const statusColor = statusColors[status] || statusColors.NOMINAL;
    return {
      bodyMat: new THREE.MeshStandardMaterial({ 
        color: '#e6f0ff', 
        metalness: 0.9, 
        roughness: 0.15,
        emissive: new THREE.Color('#33e6ff'),
        emissiveIntensity: 0.15
      }),
      panelMat: new THREE.MeshStandardMaterial({ 
        color: '#0a1d37', 
        metalness: 0.7, 
        roughness: 0.3,
        emissive: new THREE.Color(statusColor),
        emissiveIntensity: 0.6
      })
    };
  }, [status]);

  useFrame((state, delta) => {
    if (!satRef.current) return;
    
    let targetPos: THREE.Vector3;
    let lookAheadPos: THREE.Vector3;

    if (targetPosition) {
      targetPos = targetPosition;
      lookAheadPos = targetPos; // fallback
    } else if (elements) {
      const autoProgress = (state.clock.elapsedTime * 0.05) % 1;
      const targetProgress = progress > 0 ? progress : autoProgress;
      targetPos = getPositionOnOrbit(elements, targetProgress);
      lookAheadPos = getPositionOnOrbit(elements, (targetProgress + 0.001) % 1);
    } else {
      return;
    }
    
    // Smoothly interpolate position using damp to eliminate jumps
    satRef.current.position.x = THREE.MathUtils.damp(satRef.current.position.x, targetPos.x, 4, delta);
    satRef.current.position.y = THREE.MathUtils.damp(satRef.current.position.y, targetPos.y, 4, delta);
    satRef.current.position.z = THREE.MathUtils.damp(satRef.current.position.z, targetPos.z, 4, delta);
    
    // Align satellite
    if (elements && !targetPosition) {
      const dummy = new THREE.Object3D();
      dummy.position.copy(satRef.current.position);
      dummy.lookAt(lookAheadPos);
      satRef.current.quaternion.slerp(dummy.quaternion, 10 * delta);
    } else if (targetPosition) {
      const dummy = new THREE.Object3D();
      dummy.position.copy(satRef.current.position);
      dummy.lookAt(0,0,0);
      satRef.current.quaternion.slerp(dummy.quaternion, 2 * delta);
    }
  });

  return (
    <group ref={satRef}>
      <mesh geometry={bodyGeo} material={bodyMat} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <mesh geometry={panelGeo} material={panelMat} castShadow />
      <pointLight color="#33e6ff" intensity={0.6} distance={0.3} />
    </group>
  );
};

export default React.memo(Satellite);
