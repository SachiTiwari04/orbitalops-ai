import * as THREE from 'three';

/**
 * Converts Latitude, Longitude, and Altitude to a Cartesian Vector3.
 * Assuming Earth radius is normalized to 1 unit.
 *
 * @param lat Latitude in degrees
 * @param lon Longitude in degrees
 * @param altitude Height above surface (e.g. 0 = surface)
 * @param earthRadius Radius of the earth sphere in local units (default 1)
 */
export function latLonToVector3(lat: number, lon: number, altitude: number = 0, earthRadius: number = 1): THREE.Vector3 {
  // Three.js coordinates: Y is up. Z is forward.
  // We want lat 0, lon 0 to be on the equator, facing the camera on +Z.
  
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 90) * (Math.PI / 180); // Offset to align with standard mapping
  
  const r = earthRadius + altitude;
  
  const x = -r * Math.sin(phi) * Math.cos(theta);
  const z = r * Math.sin(phi) * Math.sin(theta);
  const y = r * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
}
