import React from 'react';
import type { SkeletonProps } from './types';
import './Loading.css';

/**
 * Skeleton
 * 
 * Purpose:
 * Placeholder for data that is currently fetching.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  borderRadius = 'var(--radius-md)',
  className = '',
}) => {
  return (
    <div 
      className={`skeleton-base ${className}`}
      style={{ width, height, borderRadius }}
      aria-hidden="true"
    />
  );
};

export default React.memo(Skeleton);
