import React, { useMemo, useState, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { latLonToVector3 } from '../Utils/math';
import { getGroundStations } from '@/services/api';
import type { GroundStation } from '@/types';
import './GroundStation.css';

interface GroundStationProps {
  id: string;
  name: string;
  code: string;
  lat: number;
  lon: number;
  status?: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'OFFLINE';
}

const GroundStationMarker: React.FC<GroundStationProps> = ({ name, code, lat, lon, status = 'ACTIVE' }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Convert lat/lon to 3D position on the Earth sphere
  const position = useMemo(() => latLonToVector3(lat, lon, 0.005), [lat, lon]);

  return (
    <group position={position}>
      {/* 3D Visual Marker (a small glowing dot on the globe surface) */}
      <mesh
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        <sphereGeometry args={[0.012, 12, 12]} />
        <meshBasicMaterial color={status === 'ACTIVE' ? '#00f0ff' : '#ffab00'} />
      </mesh>

      {/* 2D HTML Overlay attached to the 3D position */}
      <Html
        center
        occlude
        distanceFactor={2.8}
        zIndexRange={[100, 0]}
      >
        <div
          className={`gs-marker ${status.toLowerCase()} ${isHovered ? 'hovered' : ''}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="gs-dot" />
          <div className="gs-label">
            <span className="gs-code">{code}</span>
            {isHovered && <span className="gs-name">{name}</span>}
          </div>
        </div>
      </Html>
    </group>
  );
};

interface GroundStationsManagerProps {
  stations?: GroundStation[];
}

/**
 * GroundStationsManager
 *
 * When `stations` are explicitly passed (Ground Stations workspace),
 * it renders from that prop — single source of truth.
 *
 * When no stations are passed (Dashboard, Digital Twin, Simulation),
 * it self-hydrates with a one-time fetch so markers still appear.
 */
export const GroundStationsManager: React.FC<GroundStationsManagerProps> = ({ stations }) => {
  const [fallbackStations, setFallbackStations] = useState<GroundStation[]>([]);

  // Self-hydrate only when no stations prop is provided
  useEffect(() => {
    if (stations !== undefined) return; // Parent is providing data
    let mounted = true;
    getGroundStations().then((data) => {
      if (mounted) setFallbackStations(data);
    });
    return () => { mounted = false; };
  }, [stations]);

  const resolved = stations ?? fallbackStations;

  return (
    <group>
      {resolved.map((station) => (
        <GroundStationMarker
          key={station.id}
          id={station.id}
          name={station.name}
          code={station.code}
          lat={station.latitude ?? 0}
          lon={station.longitude ?? 0}
          status={station.status}
        />
      ))}
    </group>
  );
};

export default React.memo(GroundStationMarker);
