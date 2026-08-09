import React from 'react';
import { Battery, Thermometer, Activity, Waves } from 'lucide-react';

export interface ChartMeta {
  readonly key: string;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: React.ReactNode;
  readonly color: string;
  readonly dataKey: string;
}

export const CHART_DEFINITIONS: readonly ChartMeta[] = [
  {
    key: 'battery',
    title: 'Battery Trend',
    subtitle: 'Historical battery performance',
    icon: React.createElement(Battery, { size: 16 }),
    color: '#00e699',
    dataKey: 'battery',
  },
  {
    key: 'temperature',
    title: 'Temperature Trend',
    subtitle: 'Thermal profile over time',
    icon: React.createElement(Thermometer, { size: 16 }),
    color: '#00d4ff',
    dataKey: 'temperature',
  },
  {
    key: 'signal',
    title: 'Signal Strength Trend',
    subtitle: 'Communication link quality',
    icon: React.createElement(Activity, { size: 16 }),
    color: '#aa77ff',
    dataKey: 'signal_strength',
  },
  {
    key: 'power',
    title: 'Power Consumption Trend',
    subtitle: 'System power draw analysis',
    icon: React.createElement(Waves, { size: 16 }),
    color: '#ffaa00',
    dataKey: 'power',
  },
] as const;
