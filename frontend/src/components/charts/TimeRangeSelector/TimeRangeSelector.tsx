import React from 'react';
import type { TimeRangeSelectorProps, TimeRangeOption } from './types';
import './TimeRangeSelector.css';

const DEFAULT_OPTIONS: readonly TimeRangeOption[] = ['5m', '15m', '1h', '6h', '24h'];

/**
 * TimeRangeSelector
 *
 * DS-2 reusable segmented control for selecting time ranges.
 * Pure presentation component. Does not execute filtering logic.
 */
const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  selected,
  onChange,
  options = DEFAULT_OPTIONS,
  disabled = false,
  className = '',
}) => {
  return (
    <div 
      className={`ds-time-selector ${disabled ? 'is-disabled' : ''} ${className}`}
      role="radiogroup"
      aria-label="Time Range"
    >
      {options.map((option) => {
        const isSelected = selected === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            className={`ds-time-selector-btn ${isSelected ? 'is-active' : ''}`}
            onClick={() => !isSelected && onChange(option)}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
};

export default React.memo(TimeRangeSelector);
