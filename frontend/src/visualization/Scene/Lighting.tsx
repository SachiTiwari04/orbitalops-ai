import React from 'react';

const Lighting: React.FC = () => {
  return (
    <>
      {/* Subtle deep space ambient fill */}
      <ambientLight intensity={0.03} color="#050b1a" />

      {/* Realistic hemisphere light (sky blue to deep space dark ground) */}
      <hemisphereLight args={['#4da6ff', '#000208', 0.12]} />
      
      {/* Primary Directional Sunlight */}
      <directionalLight 
        position={[6.0, 2.5, 5.0]} 
        intensity={1.8} 
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
    </>
  );
};

export default React.memo(Lighting);

