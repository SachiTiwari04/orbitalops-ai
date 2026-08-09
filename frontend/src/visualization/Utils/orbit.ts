import * as THREE from 'three';

export interface OrbitalElements {
  semiMajorAxis: number; // Altitude multiplier (1 = earth radius)
  eccentricity: number;
  inclination: number; // In degrees
  rightAscension: number; // Right Ascension of Ascending Node (RAAN) in degrees
  argumentOfPeriapsis: number; // In degrees
}

/**
 * Generates an array of Vector3 points representing a complete orbital path.
 */
export function generateOrbitPath(elements: OrbitalElements, segments: number = 128): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const { semiMajorAxis, eccentricity, inclination, rightAscension, argumentOfPeriapsis } = elements;
  
  // Convert angles to radians
  const inc = inclination * (Math.PI / 180);
  const raan = rightAscension * (Math.PI / 180);
  const argP = argumentOfPeriapsis * (Math.PI / 180);

  // Setup rotations
  const rotationEuler = new THREE.Euler(inc, raan, argP, 'ZYX');
  const quaternion = new THREE.Quaternion().setFromEuler(rotationEuler);

  for (let i = 0; i <= segments; i++) {
    const trueAnomaly = (i / segments) * Math.PI * 2;
    
    // Radius equation for an ellipse
    const r = (semiMajorAxis * (1 - eccentricity * eccentricity)) / (1 + eccentricity * Math.cos(trueAnomaly));
    
    // Position in orbital plane (2D)
    const x = r * Math.cos(trueAnomaly);
    const z = r * Math.sin(trueAnomaly); // Using Z for the orbital plane instead of Y for easier 3D mapping
    const y = 0;
    
    const point = new THREE.Vector3(x, y, z);
    
    // Apply orbital inclination and rotation
    point.applyQuaternion(quaternion);
    
    points.push(point);
  }
  
  return points;
}

/**
 * Gets a specific point on the orbit given a time parameter [0, 1]
 */
export function getPositionOnOrbit(elements: OrbitalElements, t: number): THREE.Vector3 {
  const { semiMajorAxis, eccentricity, inclination, rightAscension, argumentOfPeriapsis } = elements;
  
  const inc = inclination * (Math.PI / 180);
  const raan = rightAscension * (Math.PI / 180);
  const argP = argumentOfPeriapsis * (Math.PI / 180);

  const rotationEuler = new THREE.Euler(inc, raan, argP, 'ZYX');
  const quaternion = new THREE.Quaternion().setFromEuler(rotationEuler);

  // Mean anomaly to true anomaly (simplified for circular/low eccentricity)
  // For highly eccentric orbits, we'd need to solve Kepler's equation.
  // Assuming e ≈ 0 for LEO satellites for visual smoothness.
  const trueAnomaly = t * Math.PI * 2;
  
  const r = (semiMajorAxis * (1 - eccentricity * eccentricity)) / (1 + eccentricity * Math.cos(trueAnomaly));
  
  const point = new THREE.Vector3(
    r * Math.cos(trueAnomaly),
    0,
    r * Math.sin(trueAnomaly)
  );
  
  point.applyQuaternion(quaternion);
  return point;
}
