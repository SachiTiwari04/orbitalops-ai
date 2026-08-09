import React from 'react';
import type { ChartTooltipProps } from './types';
import './ChartTooltip.css';

/**
 * ChartTooltip
 *
 * Reusable and themed tooltip component for DS-2 charts.
 * Automatically injected by the Recharts <Tooltip /> component.
 */
const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const displayLabel = labelFormatter && label != null ? labelFormatter(label) : label;

  return (
    <div className="chart-tooltip" role="tooltip" aria-live="polite">
      {displayLabel != null && (
        <div className="chart-tooltip-header">
          {displayLabel}
        </div>
      )}
      <ul className="chart-tooltip-list">
        {payload.map((entry, index) => {
          const displayValue = valueFormatter 
            ? valueFormatter(entry.value, entry.dataKey)
            : entry.value;

          return (
            <li key={`tooltip-item-${entry.dataKey}-${index}`} className="chart-tooltip-item">
              <span 
                className="chart-tooltip-marker" 
                style={{ backgroundColor: entry.color }} 
                aria-hidden="true" 
              />
              <span className="chart-tooltip-name">{entry.name}</span>
              <span className="chart-tooltip-value">{displayValue}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default React.memo(ChartTooltip);
