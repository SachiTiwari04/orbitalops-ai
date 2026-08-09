import React from 'react';
import type { ChartLegendProps } from './types';
import './ChartLegend.css';

/**
 * ChartLegend
 *
 * Themed legend component for DS-2 charts.
 * Automatically injected by the Recharts <Legend /> component.
 *
 * Note: Interaction (clicking to show/hide series) is intentionally
 * excluded in this milestone per architecture guidelines.
 */
const ChartLegend: React.FC<ChartLegendProps> = ({
  payload,
  formatter,
}) => {
  if (!payload || payload.length === 0) {
    return null;
  }

  return (
    <ul className="chart-legend" aria-label="Chart Legend">
      {payload.map((entry, index) => {
        const displayValue = formatter 
          ? formatter(entry.value, entry, index)
          : entry.value;

        return (
          <li key={`legend-item-${index}`} className="chart-legend-item">
            <span 
              className="chart-legend-marker" 
              style={{ backgroundColor: entry.color }} 
              aria-hidden="true" 
            />
            <span className="chart-legend-label">{displayValue}</span>
          </li>
        );
      })}
    </ul>
  );
};

export default React.memo(ChartLegend);
