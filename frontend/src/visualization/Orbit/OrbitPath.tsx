import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { generateOrbitPath, OrbitalElements } from '../Utils/orbit';

interface OrbitPathProps {
  elements: OrbitalElements;
  color?: string;
  opacity?: number;
}

const OrbitPath: React.FC<OrbitPathProps> = ({ 
  elements, 
  color = '#33E6FF',
  opacity = 0.35
}) => {
  // Generate orbital points only once per orbital element set to save performance
  const points = useMemo(() => {
    return generateOrbitPath(elements, 256);
  }, [elements]);

  return (
    <Line
      points={points}
      color={color}
      lineWidth={1.0}
      opacity={opacity}
      transparent
      dashed={false}
      // R3F Drei Line uses a custom material optimized for consistent line thickness
    />
  );
};

export default React.memo(OrbitPath);
