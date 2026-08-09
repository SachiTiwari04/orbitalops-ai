import React from 'react';
import { Power, FlameKindling, Radio, Navigation, Package } from 'lucide-react';
import type { SubsystemConfig } from '../types';

export const DEFAULT_SUBSYSTEM_OFFSETS = {
  power: -2,
  thermal: -4,
  comms: +1,
  navigation: +3,
  payload: -1,
} as const;

export const SUBSYSTEM_CONFIGS: readonly SubsystemConfig[] = [
  {
    key: 'power',
    label: 'Power',
    icon: React.createElement(Power, { size: 20 }),
    healthOffset: DEFAULT_SUBSYSTEM_OFFSETS.power,
    description: 'Electrical power subsystem including solar panels and battery management',
  },
  {
    key: 'thermal',
    label: 'Thermal',
    icon: React.createElement(FlameKindling, { size: 20 }),
    healthOffset: DEFAULT_SUBSYSTEM_OFFSETS.thermal,
    description: 'Thermal control subsystem managing spacecraft temperature',
  },
  {
    key: 'comms',
    label: 'Communications',
    icon: React.createElement(Radio, { size: 20 }),
    healthOffset: DEFAULT_SUBSYSTEM_OFFSETS.comms,
    description: 'RF communications and telemetry data link',
  },
  {
    key: 'navigation',
    label: 'Navigation',
    icon: React.createElement(Navigation, { size: 20 }),
    healthOffset: DEFAULT_SUBSYSTEM_OFFSETS.navigation,
    description: 'Guidance, navigation, and control subsystem',
  },
  {
    key: 'payload',
    label: 'Payload',
    icon: React.createElement(Package, { size: 20 }),
    healthOffset: DEFAULT_SUBSYSTEM_OFFSETS.payload,
    description: 'Mission-specific payload instruments and sensors',
  },
] as const;
