import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import Atmosphere from './Atmosphere';

const EarthSurface: React.FC = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  
  // Load 2K NASA textures using drei's useTexture (integrated with React Suspense)
  const [dayMap, nightMap, specularMap, normalMap] = useTexture([
    '/textures/earth_daymap.jpg',
    '/textures/earth_nightmap.jpg',
    '/textures/earth_specular.jpg',
    '/textures/earth_normal.jpg',
  ]);

  useMemo(() => {
    if (dayMap) dayMap.colorSpace = THREE.SRGBColorSpace;
    if (nightMap) nightMap.colorSpace = THREE.SRGBColorSpace;
  }, [dayMap, nightMap]);

  const uniforms = useMemo(() => ({
    uDayTexture: { value: dayMap },
    uNightTexture: { value: nightMap },
    uSpecularTexture: { value: specularMap },
    uNormalTexture: { value: normalMap },
    uSunDirection: { value: new THREE.Vector3(5.0, 3.0, 5.0).normalize() },
  }), [dayMap, nightMap, specularMap, normalMap]);

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform sampler2D uDayTexture;
    uniform sampler2D uNightTexture;
    uniform sampler2D uSpecularTexture;
    uniform sampler2D uNormalTexture;
    uniform vec3 uSunDirection;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 sunDir = normalize(uSunDirection);
      vec3 viewDir = normalize(vViewPosition);

      // Sun lighting dot product
      float dotSun = dot(normal, sunDir);

      // Smooth day-to-night twilight transition
      float dayFactor = smoothstep(-0.2, 0.25, dotSun);
      float diffuse = max(dotSun, 0.04);

      // Sample textures
      vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
      vec3 nightColor = texture2D(uNightTexture, vUv).rgb;
      float specularMask = texture2D(uSpecularTexture, vUv).r;

      // Specular ocean reflections
      vec3 halfDir = normalize(sunDir + viewDir);
      float specAngle = max(dot(normal, halfDir), 0.0);
      float specular = pow(specAngle, 32.0) * specularMask * dayFactor * 1.4;
      vec3 specColor = vec3(0.75, 0.88, 1.0) * specular;

      // Day hemisphere color
      vec3 litDay = dayColor * (diffuse * 1.15 + 0.05) + specColor;

      // Night hemisphere color with glowing city lights
      vec3 litNight = nightColor * 2.0 + dayColor * 0.015;

      // Composite final color based on day-to-night factor
      vec3 finalColor = mix(litNight, litDay, dayFactor);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `;

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.026 * delta;
    }
  });

  return (
    <mesh ref={earthRef} castShadow receiveShadow>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
};

const CloudLayer: React.FC = () => {
  const cloudsRef = useRef<THREE.Mesh>(null);
  const cloudMap = useTexture('/textures/earth_clouds.png');

  useMemo(() => {
    if (cloudMap) cloudMap.colorSpace = THREE.SRGBColorSpace;
  }, [cloudMap]);

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += 0.034 * delta;
    }
  });

  return (
    <mesh ref={cloudsRef} scale={[1.008, 1.008, 1.008]}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial
        map={cloudMap}
        transparent={true}
        opacity={0.75}
        blending={THREE.NormalBlending}
        depthWrite={false}
      />
    </mesh>
  );
};

const Earth: React.FC = () => {
  const tilt = 23.5 * (Math.PI / 180);

  return (
    <group rotation={[0, 0, tilt]}>
      <EarthSurface />
      <CloudLayer />
      <Atmosphere />
    </group>
  );
};

export default React.memo(Earth);

