import React, { useEffect, useState, useMemo } from 'react';
import type { GaugeChartProps } from './types';
import { chartRegistry } from '@/components/charts/ChartRegistry';
import './GaugeChart.css';

/**
 * GaugeChart
 *
 * DS-2 reusable SVG gauge chart.
 * Strictly presentation-only, zero dependencies.
 */
const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  min = 0,
  max = 100,
  label,
  unit = '',
  thresholds = [],
  baseColor = 'var(--color-accent-blue)',
  animate = true,
  valueFormatter,
  className = '',
}) => {
  const [currentValue, setCurrentValue] = useState(animate ? min : value);

  useEffect(() => {
    if (animate && !chartRegistry.animation.disableAfterMount) {
      const timer = setTimeout(() => {
        setCurrentValue(value);
      }, 50); // slight delay to trigger CSS transition
      return () => clearTimeout(timer);
    } else {
      setCurrentValue(value);
    }
  }, [value, animate]);

  // Determine active color based on thresholds
  const activeColor = useMemo(() => {
    if (!thresholds || thresholds.length === 0) return baseColor;
    // Sort thresholds descending to find the highest exceeded threshold
    const sorted = [...thresholds].sort((a, b) => b.value - a.value);
    const met = sorted.find((t) => value >= t.value);
    return met ? met.color : baseColor;
  }, [value, thresholds, baseColor]);

  // SVG metrics for a half-circle arc
  const radius = 40;
  const strokeWidth = 8;
  const circumference = Math.PI * radius;
  
  // Calculate dash offset based on value percentage
  const clampedValue = Math.min(Math.max(currentValue, min), max);
  const percentage = (clampedValue - min) / (max - min);
  const strokeDashoffset = circumference * (1 - percentage);

  const displayValue = valueFormatter ? valueFormatter(value) : value.toString();

  return (
    <div 
      className={`ds-gauge-wrapper ${className}`}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label || 'Gauge'}
    >
      <svg 
        viewBox="-4 -4 108 64" 
        className="ds-gauge-svg"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Background Arc */}
        <path
          className="ds-gauge-bg"
          d={`M 10 50 A 40 40 0 0 1 90 50`}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Foreground Arc */}
        <path
          className="ds-gauge-fill"
          d={`M 10 50 A 40 40 0 0 1 90 50`}
          fill="none"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>

      <div className="ds-gauge-content">
        <div className="ds-gauge-value">
          {displayValue}
          {unit && <span className="ds-gauge-unit">{unit}</span>}
        </div>
        {label && <div className="ds-gauge-label">{label}</div>}
      </div>
    </div>
  );
};

export default React.memo(GaugeChart);
