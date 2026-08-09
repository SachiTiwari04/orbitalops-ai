import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

const Starfield: React.FC = () => {
  const starsRef = useRef<THREE.Points>(null);

  // Slowly rotate the stars to simulate Earth's movement through space
  useFrame((state, delta) => {
    if (starsRef.current) {
      starsRef.current.rotation.y -= 0.005 * delta;
      starsRef.current.rotation.x -= 0.002 * delta;
    }
  });

  return (
    <group ref={starsRef}>
      {/* 
        Using Drei's highly optimized Stars component.
        10,000 stars, moderate spread, slow fade to avoid flashy twinkling.
      */}
      <Stars 
        radius={100} 
        depth={50} 
        count={10000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={0.5} 
      />
    </group>
  );
};

export default React.memo(Starfield);
