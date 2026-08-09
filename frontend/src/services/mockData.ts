import type {
  Satellite, TelemetryRecord, DigitalTwinState, GroundStation,
  MissionEvent, SystemMetrics, TelemetryHistoryPoint, OperationalStatus
} from '@/types';

// --- Helper: random float in range ---
function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// --- Helper: clamp ---
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// --- Mock Satellites Constellation (8 Units) ---
export const mockSatellites: Satellite[] = [
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    name: 'OPS-SAT-1',
    norad_id: 59001,
    cospar_id: '2026-001A',
    mission_name: 'Earth Observation',
    satellite_type: 'EARTH_OBSERVATION',
    orbit_type: 'LEO',
    status: 'ACTIVE',
    operator: 'OrbitalOps',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-03-15',
    design_life_years: 5.0,
    dry_mass_kg: 420.5,
    description: 'Primary Earth observation constellation unit.',
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa7',
    name: 'OPS-SAT-2',
    norad_id: 59002,
    cospar_id: '2026-002B',
    mission_name: 'Weather Imaging',
    satellite_type: 'EARTH_OBSERVATION',
    orbit_type: 'SSO',
    status: 'ACTIVE',
    operator: 'OrbitalOps',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-04-10',
    design_life_years: 5.0,
    dry_mass_kg: 380.0,
    description: 'Sun-synchronous meteorological imaging unit.',
    created_at: '2026-04-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa8',
    name: 'OPS-SAT-3',
    norad_id: 59003,
    cospar_id: '2026-003C',
    mission_name: 'Maritime Tracking',
    satellite_type: 'COMMUNICATION',
    orbit_type: 'LEO',
    status: 'ACTIVE',
    operator: 'OrbitalOps',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-05-02',
    design_life_years: 3.5,
    dry_mass_kg: 290.0,
    description: 'AIS and vessel tracking payload node.',
    created_at: '2026-05-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa9',
    name: 'OPS-SAT-4',
    norad_id: 59004,
    cospar_id: '2026-004D',
    mission_name: 'Communications Relay',
    satellite_type: 'COMMUNICATION',
    orbit_type: 'GEO',
    status: 'MAINTENANCE',
    operator: 'OrbitalOps',
    manufacturer: 'AeroSpace Dynamics Corp',
    launch_date: '2026-05-20',
    design_life_years: 10.0,
    dry_mass_kg: 850.0,
    description: 'Geostationary high-bandwidth Ku/Ka relay satellite.',
    created_at: '2026-05-10T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66af10',
    name: 'OPS-SAT-5',
    norad_id: 59005,
    cospar_id: '2026-005E',
    mission_name: 'Navigation Demonstrator',
    satellite_type: 'NAVIGATION',
    orbit_type: 'MEO',
    status: 'ACTIVE',
    operator: 'OrbitalOps',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-06-01',
    design_life_years: 7.0,
    dry_mass_kg: 620.0,
    description: 'Medium Earth Orbit precise positioning testbed.',
    created_at: '2026-05-20T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66af11',
    name: 'OPS-SAT-6',
    norad_id: 59006,
    cospar_id: '2026-006F',
    mission_name: 'Scientific Payload',
    satellite_type: 'SCIENTIFIC',
    orbit_type: 'POLAR',
    status: 'MAINTENANCE',
    operator: 'OrbitalOps',
    manufacturer: 'Nordic Space Systems',
    launch_date: '2026-06-15',
    design_life_years: 4.0,
    dry_mass_kg: 310.0,
    description: 'Polar magnetosphere and aurora research platform.',
    created_at: '2026-06-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66af12',
    name: 'OPS-SAT-7',
    norad_id: 59007,
    cospar_id: '2026-007G',
    mission_name: 'Disaster Monitoring',
    satellite_type: 'EARTH_OBSERVATION',
    orbit_type: 'SSO',
    status: 'ACTIVE',
    operator: 'OrbitalOps',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-06-28',
    design_life_years: 5.0,
    dry_mass_kg: 405.0,
    description: 'Rapid-response multispectral imagery constellation node.',
    created_at: '2026-06-15T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66af13',
    name: 'OPS-SAT-8',
    norad_id: 59008,
    cospar_id: '2026-008H',
    mission_name: 'Experimental AI Platform',
    satellite_type: 'EXPERIMENTAL',
    orbit_type: 'HEO',
    status: 'DECOMMISSIONED',
    operator: 'OrbitalOps Lab',
    manufacturer: 'OrbitalOps Aerospace',
    launch_date: '2026-07-05',
    design_life_years: 2.0,
    dry_mass_kg: 210.0,
    description: 'High Elliptical Orbit edge AI processing demonstrator.',
    created_at: '2026-07-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
];

// --- Correlated Spacecraft Physics State ---
let orbitStep = 0;
let currentTelemetry = {
  battery: 86.4,
  temperature: 22.8,
  voltage: 28.4,
  current: 4.8,
  latitude: 12.97,
  longitude: 77.59,
  altitude: 408.2,
  speed: 7660,
  signal_strength: 88,
  cpu_usage: 36,
  power_consumption: 145,
};

// Helper to compute physics at step `stepIdx`
export function computePhysicsAtStep(stepIdx: number, prevTemp: number, prevBat: number) {
  // 90-step orbital cycle (0..90 steps). Sunlight when sin > 0 (~50 steps sunlight, ~40 steps eclipse)
  const angle = (stepIdx / 90) * 2 * Math.PI;
  const rawSun = Math.sin(angle);
  const sunlightFactor = Math.max(0, rawSun);
  const isEclipse = sunlightFactor === 0;

  // CPU usage fluctuates realistically around 30-55%
  const cpu = clamp(35 + 12 * Math.sin(stepIdx * 0.15) + rand(-2, 2), 20, 85);
  const power = clamp(125 + (cpu / 100) * 35 + rand(-2, 2), 110, 195);

  // Battery physics: charges during sunlight, drains during eclipse proportional to power draw
  let bat: number;
  if (!isEclipse) {
    // Charging in sunlight
    bat = clamp(prevBat + 0.22 * sunlightFactor + rand(-0.04, 0.04), 20, 98.5);
  } else {
    // Discharge in eclipse — strictly non-increasing base
    const drainRate = 0.14 + (power / 1000);
    bat = clamp(prevBat - drainRate + rand(-0.03, 0.02), 20, 98.5);
  }

  // Thermal physics: solar heating + CPU heat generation with exponential smoothing
  const targetTemp = 14 + 18 * sunlightFactor + (cpu - 30) * 0.04;
  const temp = clamp(prevTemp + 0.08 * (targetTemp - prevTemp) + rand(-0.1, 0.1), -5, 42);

  // Signal noise & periodic orbital pass dip (pass handover every ~30 steps)
  const passDip = (stepIdx % 30 >= 27) ? rand(-14, -18) : 0;
  const sig = clamp(88 + rand(-1.2, 1.2) + passDip, 52, 98);

  // Extremely stable orbital mechanics
  const alt = clamp(408.2 + 0.25 * Math.cos(stepIdx * 0.08) + rand(-0.04, 0.04), 407.5, 409.0);
  const spd = clamp(7660 + 1.8 * Math.sin(stepIdx * 0.08) + rand(-0.4, 0.4), 7655, 7665);

  const voltage = parseFloat((28.4 + rand(-0.08, 0.08)).toFixed(1));
  const current = parseFloat((power / voltage).toFixed(2));

  return {
    battery: parseFloat(bat.toFixed(1)),
    temperature: parseFloat(temp.toFixed(1)),
    voltage,
    current,
    latitude: parseFloat((12.97 + rand(-0.3, 0.3)).toFixed(4)),
    longitude: parseFloat((77.59 + rand(-0.3, 0.3)).toFixed(4)),
    altitude: parseFloat(alt.toFixed(1)),
    speed: parseFloat(spd.toFixed(0)),
    signal_strength: Math.round(sig),
    cpu_usage: Math.round(cpu),
    power_consumption: Math.round(power),
  };
}

// --- Generate fluctuating live telemetry ---
export function generateLiveTelemetry(satelliteId: string): TelemetryRecord {
  orbitStep += 1;
  const phys = computePhysicsAtStep(orbitStep, currentTelemetry.temperature, currentTelemetry.battery);

  currentTelemetry = {
    ...currentTelemetry,
    ...phys,
  };

  const healthStatus = currentTelemetry.battery < 30 || currentTelemetry.signal_strength < 60
    ? 'CRITICAL'
    : currentTelemetry.battery < 50 || currentTelemetry.signal_strength < 75 || currentTelemetry.temperature > 36
      ? 'WARNING'
      : 'HEALTHY';

  return {
    id: `tel-${Date.now()}`,
    satellite_id: satelliteId,
    battery: currentTelemetry.battery,
    temperature: currentTelemetry.temperature,
    voltage: currentTelemetry.voltage,
    current: currentTelemetry.current,
    latitude: currentTelemetry.latitude,
    longitude: currentTelemetry.longitude,
    altitude: currentTelemetry.altitude,
    speed: currentTelemetry.speed,
    health_status: healthStatus,
    signal_strength: currentTelemetry.signal_strength,
    timestamp: new Date().toISOString(),
  };
}

// --- Generate realistic telemetry history for Recharts ---
export function generateTelemetryHistory(count: number = 100): TelemetryHistoryPoint[] {
  const points: TelemetryHistoryPoint[] = [];
  const now = Date.now();
  let temp = 20.0;
  let bat = 82.0;

  for (let i = 0; i < count; i++) {
    const stepIdx = i;
    const phys = computePhysicsAtStep(stepIdx, temp, bat);
    temp = phys.temperature;
    bat = phys.battery;

    points.push({
      timestamp: new Date(now - (count - i) * 30000).toISOString(),
      latitude: phys.latitude,
      longitude: phys.longitude,
      battery: phys.battery,
      temperature: phys.temperature,
      signal_strength: phys.signal_strength,
      altitude: phys.altitude,
      speed: phys.speed,
      voltage: phys.voltage,
      current: phys.current,
    });
  }
  return points;
}

// --- Mock Digital Twin ---
export function generateDigitalTwinState(satelliteId: string, telemetry: TelemetryRecord): DigitalTwinState {
  const healthScore = (
    (telemetry.battery / 100) * 30 +
    (telemetry.signal_strength / 100) * 25 +
    (1 - Math.abs(telemetry.temperature - 22) / 50) * 25 +
    (telemetry.altitude > 380 && telemetry.altitude < 430 ? 20 : 10)
  );

  const clamped = clamp(healthScore, 0, 100);
  const status: OperationalStatus = clamped >= 75 ? 'NOMINAL' : clamped >= 50 ? 'DRIFTING' : 'CRITICAL';

  const warnings: string[] = [];
  const recommendations: string[] = [];

  if (telemetry.battery < 50) {
    warnings.push(`Battery below threshold at ${telemetry.battery}%.`);
    recommendations.push('Reduce payload power consumption.');
  }
  if (telemetry.signal_strength < 70) {
    warnings.push(`Signal strength degraded at ${telemetry.signal_strength}.`);
    recommendations.push('Schedule ground station pass for link quality assessment.');
  }
  if (telemetry.temperature > 35) {
    warnings.push(`Temperature elevated at ${telemetry.temperature}°C.`);
    recommendations.push('Activate thermal management subsystem.');
  }

  return {
    satellite_id: satelliteId,
    timestamp: telemetry.timestamp,
    health_score: parseFloat(clamped.toFixed(1)),
    battery_percentage: telemetry.battery,
    temperature: telemetry.temperature,
    signal_strength: telemetry.signal_strength,
    operational_status: status,
    warnings,
    recommendations,
  };
}

// --- Mock Ground Stations (5 Canonical Units) ---
export const mockGroundStations: GroundStation[] = [
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f660001',
    name: 'Houston Operations Center',
    code: 'HOU-01',
    description: 'Primary S/X-Band ground station network node',
    organization: 'OrbitalOps',
    country: 'United States',
    city: 'Houston',
    latitude: 29.5543,
    longitude: -95.0972,
    altitude_m: 15,
    antenna_type: 'PARABOLIC',
    frequency_band: 'X',
    max_range_km: 3500,
    status: 'ACTIVE',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f660002',
    name: 'Bangalore Tracking Station',
    code: 'BLR-01',
    description: 'Asia-Pacific tracking & telemetry node',
    organization: 'OrbitalOps',
    country: 'India',
    city: 'Bangalore',
    latitude: 12.9716,
    longitude: 77.5946,
    altitude_m: 920,
    antenna_type: 'PHASED_ARRAY',
    frequency_band: 'S',
    max_range_km: 4500,
    status: 'ACTIVE',
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f660003',
    name: 'Svalbard Arctic Station',
    code: 'SVB-01',
    description: 'High-latitude polar orbit tracking & Ka-Band downlink array',
    organization: 'OrbitalOps',
    country: 'Norway',
    city: 'Svalbard',
    latitude: 78.2232,
    longitude: 15.6267,
    altitude_m: 15,
    antenna_type: 'PARABOLIC',
    frequency_band: 'KA',
    max_range_km: 5000,
    status: 'ACTIVE',
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f660004',
    name: 'Madrid Tracking Station',
    code: 'MAD-01',
    description: 'European telemetry & tracking gateway',
    organization: 'OrbitalOps',
    country: 'Spain',
    city: 'Madrid',
    latitude: 40.4168,
    longitude: -3.7038,
    altitude_m: 667,
    antenna_type: 'PARABOLIC',
    frequency_band: 'X',
    max_range_km: 3800,
    status: 'ACTIVE',
    created_at: '2026-04-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f660005',
    name: 'Perth Tracking Station',
    code: 'PER-01',
    description: 'Southern ocean AIS & S-Band telemetry contact node',
    organization: 'OrbitalOps',
    country: 'Australia',
    city: 'Perth',
    latitude: -31.9505,
    longitude: 115.8605,
    altitude_m: 32,
    antenna_type: 'PHASED_ARRAY',
    frequency_band: 'S',
    max_range_km: 4200,
    status: 'MAINTENANCE',
    created_at: '2026-05-01T00:00:00Z',
    updated_at: '2026-07-06T00:00:00Z',
    deleted_at: null,
  },
];

// --- Mock Mission Events ---
export function generateMissionEvents(): MissionEvent[] {
  const now = Date.now();
  return [
    { id: 'evt-1', timestamp: new Date(now - 120000).toISOString(), type: 'success', message: 'Telemetry link established with OPS-SAT-1', source: 'COMMS' },
    { id: 'evt-2', timestamp: new Date(now - 300000).toISOString(), type: 'info', message: 'Sun-tracking solar wing deployment complete for OPS-SAT-2', source: 'GNC' },
    { id: 'evt-3', timestamp: new Date(now - 600000).toISOString(), type: 'warning', message: 'Reaction wheel #2 speed transient on OPS-SAT-3', source: 'ADCS' },
    { id: 'evt-4', timestamp: new Date(now - 900000).toISOString(), type: 'warning', message: 'Ku-Band downlink power degradation on OPS-SAT-4', source: 'COMMS' },
    { id: 'evt-5', timestamp: new Date(now - 1200000).toISOString(), type: 'info', message: 'MEO GNSS signal calibration nominal for OPS-SAT-5', source: 'NAV' },
    { id: 'evt-6', timestamp: new Date(now - 1500000).toISOString(), type: 'warning', message: 'Auroral particle sensor thermal warning on OPS-SAT-6', source: 'TCS' },
    { id: 'evt-7', timestamp: new Date(now - 1800000).toISOString(), type: 'success', message: 'Multispectral image package payload downlink (4.8 GB)', source: 'PAYLOAD' },
    { id: 'evt-8', timestamp: new Date(now - 2100000).toISOString(), type: 'critical', message: 'Edge AI accelerator memory error on OPS-SAT-8', source: 'AI' },
  ];
}

// --- Mock System Metrics (fluctuating) ---
let sysMetrics: SystemMetrics = { cpu_usage: 34, memory_usage: 58, power_consumption: 145, uptime_hours: 2184 };

export function generateSystemMetrics(): SystemMetrics {
  sysMetrics = {
    cpu_usage: clamp(sysMetrics.cpu_usage + rand(-3, 3), 15, 85),
    memory_usage: clamp(sysMetrics.memory_usage + rand(-2, 2), 40, 80),
    power_consumption: clamp(sysMetrics.power_consumption + rand(-5, 5), 100, 200),
    uptime_hours: sysMetrics.uptime_hours + 1 / 3600,
  };
  return { ...sysMetrics };
}
