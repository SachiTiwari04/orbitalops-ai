import React, { useMemo, useId } from 'react';
import type { SparklineProps } from './types';
import './Sparkline.css';

/**
 * Sparkline
 *
 * Lightweight, pure SVG micro-chart for MetricCards.
 * Zero dependency on Recharts for optimal performance in lists/grids.
 */
const Sparkline: React.FC<SparklineProps> = ({
  data,
  dataKey,
  color = 'var(--color-accent-blue)',
  strokeWidth = 2,
  fillArea = true,
  className = '',
}) => {
  const gradientId = useId();

  const { points, areaPath, linePath } = useMemo(() => {
    if (!data || data.length === 0) return { points: [], areaPath: '', linePath: '' };

    // Extract values
    const values: number[] = data.map((d: any) => 
      typeof d === 'number' ? d : (dataKey ? d[dataKey] : d.value)
    );

    if (values.length === 0) return { points: [], areaPath: '', linePath: '' };
    if (values.length === 1) values.push(values[0] as number); // need at least 2 points to draw a line

    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1; // avoid division by zero

    // Use a fixed SVG viewport of 100x30
    const width = 100;
    const height = 30;

    const coords = values.map((val, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - strokeWidth * 2) - strokeWidth;
      return { x, y };
    });

    const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x},${c.y}`).join(' ');
    
    // Area closes at the bottom corners
    const area = `${path} L ${width},${height} L 0,${height} Z`;

    return { points: coords, areaPath: area, linePath: path };
  }, [data, dataKey, strokeWidth]);

  if (!linePath) return null;

  return (
    <div className={`ds-sparkline-wrapper ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 100 30"
        className="ds-sparkline-svg"
        preserveAspectRatio="none"
      >
        {fillArea && (
          <>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                <stop offset="100%" stopColor={color} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d={areaPath}
              fill={`url(#${gradientId})`}
              className="ds-sparkline-area"
            />
          </>
        )}
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ds-sparkline-line"
        />
      </svg>
    </div>
  );
};

export default React.memo(Sparkline);
