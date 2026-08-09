import React, { useMemo } from 'react';
import * as THREE from 'three';

const Atmosphere: React.FC = () => {
  const uniforms = useMemo(() => ({
    uColor: { value: new THREE.Color('#3898ff') }
  }), []);

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      float rim = 1.0 - max(dot(normal, viewDir), 0.0);
      float intensity = pow(rim, 4.5);
      gl_FragColor = vec4(uColor, 1.0) * intensity * 0.45;
    }
  `;

  return (
    <mesh scale={[1.012, 1.012, 1.012]}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        transparent={true}
        depthWrite={false}
      />
    </mesh>
  );
};

export default React.memo(Atmosphere);


