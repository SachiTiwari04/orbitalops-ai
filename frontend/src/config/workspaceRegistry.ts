import { 
  LayoutDashboard, 
  Activity, 
  Cpu, 
  BarChart3, 
  PlaySquare, 
  Radio, 
  Satellite, 
  Settings 
} from 'lucide-react';
import React from 'react';

export interface WorkspaceConfig {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  icon: React.ElementType;
  description: string;
}

export const workspaceRegistry: WorkspaceConfig[] = [
  {
    id: 'dashboard',
    title: 'Mission Dashboard',
    subtitle: 'Global Operations Overview',
    route: '/',
    icon: LayoutDashboard,
    description: 'Centralized overview of current mission status, critical alerts, and global operations.',
  },
  {
    id: 'satellites',
    title: 'Satellite Management',
    subtitle: 'Active Fleet Overview',
    route: '/satellites',
    icon: Satellite,
    description: 'Manage active satellite fleet, orbital parameters, and physical assets.',
  },
  {
    id: 'telemetry',
    title: 'Telemetry',
    subtitle: 'Live Data Streams',
    route: '/telemetry',
    icon: Activity,
    description: 'Real-time telemetry feeds, historical packet analysis, and metric tracking.',
  },
  {
    id: 'digital-twin',
    title: 'Digital Twin',
    subtitle: 'Subsystem Diagnostics',
    route: '/digital-twin',
    icon: Cpu,
    description: 'Engineering diagnostics, subsystem states, and predictive health modeling.',
  },
  {
    id: 'ground-stations',
    title: 'Ground Stations',
    subtitle: 'Global Network Status',
    route: '/ground-stations',
    icon: Radio,
    description: 'Connection status, visibility windows, and ground infrastructure mapping.',
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Mission Trends',
    route: '/analytics',
    icon: BarChart3,
    description: 'Historical trend analysis, performance metrics, and operational insights.',
  },
  {
    id: 'simulation',
    title: 'Simulation',
    subtitle: 'Scenario Playback',
    route: '/simulation',
    icon: PlaySquare,
    description: 'Scenario planning, mission rehearsal, and failure injection testing.',
  },
  {
    id: 'settings',
    title: 'Settings',
    subtitle: 'Application Configuration',
    route: '/settings',
    icon: Settings,
    description: 'Operator preferences, interface themes, and connection management.',
  }
];
