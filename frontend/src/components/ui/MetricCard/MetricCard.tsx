import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useAnimatedValue } from '@/hooks/useAnimatedValue';
import { GlassCard } from '../GlassCard';
import type { MetricCardProps, MetricTrend } from './types';
import './MetricCard.css';

const trendIcons: Record<MetricTrend, React.ReactNode> = {
  up: <TrendingUp size={12} />,
  down: <TrendingDown size={12} />,
  'up-bad': <TrendingUp size={12} />,
  'down-good': <TrendingDown size={12} />,
  stable: <Minus size={12} />,
  none: null,
};

/**
 * MetricCard
 * 
 * Purpose:
 * Standardized telemetry and metric display composing GlassCard.
 * 
 * Used by:
 * Dashboard, Telemetry
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  label,
  value,
  unit,
  status,
  trend,
  decimals = 1,
  loading = false,
  sparkline,
  valueColor,
}) => {
  const animatedValue = useAnimatedValue(value, 600, decimals);
  
  // Normalize status for css classes
  const normalizedStatus = status.toLowerCase().replace(' ', '-');

  return (
    <GlassCard variant="metric" loading={loading} className={`metric-card-wrapper status-${normalizedStatus}`}>
      <div
        className="metric-card"
        role="meter"
        aria-label={`${label}: ${value} ${unit}`}
        aria-valuenow={value}
      >
        <div className="metric-card-icon">
          {icon}
        </div>
        <div className="metric-card-content">
          <span className="metric-card-label">{label}</span>
          <div className="metric-card-value-row">
            <span className="metric-card-value" style={valueColor ? { color: valueColor } : undefined}>{animatedValue}</span>
            <span className="metric-card-unit">{unit}</span>
          </div>
          {sparkline && <div className="metric-card-sparkline">{sparkline}</div>}
        </div>
        <div className="metric-card-indicators">
          <span className={`metric-status-dot status-${normalizedStatus}`} />
          {trend !== 'none' && (
            <span className={`metric-trend trend-${trend}`}>
              {trendIcons[trend]}
            </span>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default React.memo(MetricCard);
