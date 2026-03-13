import React from 'react';
import { Star } from 'lucide-react';

interface StarsProps {
  rating: number;
  max?: number;
  className?: string;
  size?: number;
}

export const Stars: React.FC<StarsProps> = ({ rating, max = 5, className = '', size = 16 }) => {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {[...Array(max)].map((_, i) => (
        <Star
          key={i}
          size={size}
          className={`${
            i < Math.round(rating)
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-gray-600'
          }`}
        />
      ))}
    </div>
  );
};
