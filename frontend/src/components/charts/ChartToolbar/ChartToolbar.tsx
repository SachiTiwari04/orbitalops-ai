import React from 'react';
import type { ChartToolbarProps } from './types';
import './ChartToolbar.css';

/**
 * ChartToolbar
 *
 * Slot-based toolbar layout container for DS-2 charts.
 * Responsibilities: Layout, spacing, responsiveness.
 * Strictly unaware of business actions (refresh, export, time ranges).
 */
const ChartToolbar: React.FC<ChartToolbarProps> = ({
  leftSlot,
  centerSlot,
  rightSlot,
  className = '',
}) => {
  return (
    <div className={`chart-toolbar ${className}`}>
      <div className="chart-toolbar-slot chart-toolbar-slot--left">
        {leftSlot}
      </div>
      <div className="chart-toolbar-slot chart-toolbar-slot--center">
        {centerSlot}
      </div>
      <div className="chart-toolbar-slot chart-toolbar-slot--right">
        {rightSlot}
      </div>
    </div>
  );
};

export default React.memo(ChartToolbar);
