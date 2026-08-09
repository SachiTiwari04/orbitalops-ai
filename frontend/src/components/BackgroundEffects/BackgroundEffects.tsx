import React, { useMemo } from 'react';
import './BackgroundEffects.css';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

const BackgroundEffects: React.FC = React.memo(() => {
  const stars = useMemo<Star[]>(() => {
    return Array.from({ length: 200 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      duration: Math.random() * 4 + 3,
      delay: Math.random() * 5,
    }));
  }, []);

  return (
    <div className="background-effects" aria-hidden="true">
      <div className="bg-gradient" />
      <div className="bg-stars">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="bg-nebula nebula-1" />
      <div className="bg-nebula nebula-2" />
      <div className="bg-nebula nebula-3" />
      <div className="bg-atmospheric-glow" />
    </div>
  );
});

BackgroundEffects.displayName = 'BackgroundEffects';
export default BackgroundEffects;
