import React, { useEffect, useState } from 'react';

const width = window.innerWidth;
const height = window.innerHeight;

const StarBackground = () => {
  const [stars, setStars] = useState<{id: number, x: number, y: number, size: number, opacity: number}[]>([]);

  useEffect(() => {
    // Generate initial stars
    const starCount = 60;
    const initialStars = Array.from({ length: starCount }).map((_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 1,
      opacity: Math.random(),
    }));
    setStars(initialStars);
  }, []);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
      {stars.map((star) => (
        <div
          key={star.id}
          style={{
            position: 'absolute',
            left: `${star.x}px`,
            top: `${star.y}px`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            backgroundColor: '#FFFFFF',
            borderRadius: '5px',
          }}
        />
      ))}
    </div>
  );
};

export default StarBackground;