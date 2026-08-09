import type { Satellite, TelemetryRecord, DigitalTwinState, GroundStation } from '@/types';
import {
  mockSatellites,
  generateLiveTelemetry,
  generateDigitalTwinState,
  generateTelemetryHistory,
  mockGroundStations,
} from './mockData';

const API_BASE = '/api';

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Accept': 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

async function mutateJSON<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method,
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  if (response.status === 204) {
    return {} as T;
  }
  return response.json() as Promise<T>;
}

// --- Satellites ---
export async function getSatellites(): Promise<Satellite[]> {
  try {
    return await fetchJSON<Satellite[]>('/satellites');
  } catch {
    return mockSatellites;
  }
}

export async function getSatelliteById(id: string): Promise<Satellite | null> {
  try {
    return await fetchJSON<Satellite>(`/satellites/${id}`);
  } catch {
    return mockSatellites.find(s => s.id === id) ?? null;
  }
}

export async function createSatellite(data: Partial<Satellite>): Promise<Satellite> {
  try {
    return await mutateJSON<Satellite>('/satellites', 'POST', data);
  } catch {
    const newSat: Satellite = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : '3fa85f64-5717-4562-b3fc-2c963f66afa9',
      name: data.name || 'NEW-SAT',
      norad_id: data.norad_id ?? 59999,
      cospar_id: data.cospar_id ?? null,
      mission_name: data.mission_name ?? null,
      satellite_type: data.satellite_type ?? 'EARTH_OBSERVATION',
      orbit_type: data.orbit_type ?? 'LEO',
      status: data.status ?? 'ACTIVE',
      operator: data.operator ?? null,
      manufacturer: data.manufacturer ?? null,
      launch_date: data.launch_date ?? new Date().toISOString().split('T')[0]!,
      design_life_years: data.design_life_years ?? 5,
      dry_mass_kg: data.dry_mass_kg ?? 450,
      description: data.description ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
    };
    mockSatellites.push(newSat);
    return newSat;
  }
}

export async function updateSatellite(id: string, data: Partial<Satellite>): Promise<Satellite> {
  try {
    return await mutateJSON<Satellite>(`/satellites/${id}`, 'PUT', data);
  } catch {
    const index = mockSatellites.findIndex(s => s.id === id);
    if (index !== -1) {
      mockSatellites[index] = { ...mockSatellites[index]!, ...data, updated_at: new Date().toISOString() };
      return mockSatellites[index]!;
    }
    throw new Error('Satellite not found');
  }
}

export async function archiveSatellite(id: string): Promise<boolean> {
  try {
    await mutateJSON<void>(`/satellites/${id}`, 'DELETE');
    return true;
  } catch {
    const index = mockSatellites.findIndex(s => s.id === id);
    if (index !== -1) {
      mockSatellites.splice(index, 1);
    }
    return true;
  }
}

// --- Telemetry ---
export async function getLatestTelemetry(satelliteId: string): Promise<TelemetryRecord> {
  try {
    return await fetchJSON<TelemetryRecord>(`/telemetry/latest/${satelliteId}`);
  } catch {
    return generateLiveTelemetry(satelliteId);
  }
}

export async function getTelemetryHistory(satelliteId: string, limit: number = 30): Promise<TelemetryRecord[]> {
  try {
    const records = await fetchJSON<TelemetryRecord[]>(`/telemetry/satellites/${satelliteId}/latest?limit=${limit}`);
    // Backend returns records newest-first (descending). Reverse so points are in chronological ascending order for Recharts.
    return [...records].reverse();
  } catch {
    // Generate mock history with distinct ascending timestamps
    const historyPoints = generateTelemetryHistory(limit);
    return historyPoints.map((hp, idx) => ({
      id: `tel-hist-${idx}`,
      satellite_id: satelliteId,
      battery: hp.battery,
      temperature: hp.temperature,
      voltage: hp.voltage,
      current: hp.current,
      latitude: hp.latitude,
      longitude: hp.longitude,
      altitude: hp.altitude,
      speed: hp.speed,
      health_status: hp.battery < 30 ? 'CRITICAL' : hp.battery < 50 ? 'WARNING' : 'HEALTHY',
      signal_strength: hp.signal_strength,
      timestamp: hp.timestamp,
    }));
  }
}

// --- Digital Twin ---
export async function getDigitalTwinState(satelliteId: string): Promise<DigitalTwinState> {
  try {
    return await fetchJSON<DigitalTwinState>(`/digital-twin/${satelliteId}`);
  } catch {
    const telemetry = generateLiveTelemetry(satelliteId);
    return generateDigitalTwinState(satelliteId, telemetry);
  }
}

// --- Ground Stations ---
export async function getGroundStations(): Promise<GroundStation[]> {
  try {
    return await fetchJSON<GroundStation[]>('/ground-stations');
  } catch {
    return mockGroundStations;
  }
}

export async function createGroundStation(data: Partial<GroundStation>): Promise<GroundStation> {
  try {
    return await mutateJSON<GroundStation>('/ground-stations', 'POST', data);
  } catch {
    const newGS: GroundStation = {
      id: `gs-${Date.now()}-uuid`,
      name: data.name || 'New Tracking Station',
      code: data.code ? data.code.toUpperCase() : 'NEW-01',
      description: data.description ?? null,
      organization: data.organization ?? 'OrbitalOps',
      country: data.country ?? 'USA',
      city: data.city ?? 'Houston',
      latitude: data.latitude ?? 29.55,
      longitude: data.longitude ?? -95.10,
      altitude_m: data.altitude_m ?? 10,
      antenna_type: data.antenna_type ?? 'PARABOLIC',
      frequency_band: data.frequency_band ?? 'S',
      max_range_km: data.max_range_km ?? 3000,
      status: data.status ?? 'ACTIVE',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
    };
    mockGroundStations.push(newGS);
    return newGS;
  }
}

export async function updateGroundStation(id: string, data: Partial<GroundStation>): Promise<GroundStation> {
  try {
    return await mutateJSON<GroundStation>(`/ground-stations/${id}`, 'PUT', data);
  } catch {
    const index = mockGroundStations.findIndex(g => g.id === id);
    if (index !== -1) {
      mockGroundStations[index] = { ...mockGroundStations[index]!, ...data, updated_at: new Date().toISOString() };
      return mockGroundStations[index]!;
    }
    throw new Error('Ground station not found');
  }
}

export async function archiveGroundStation(id: string): Promise<boolean> {
  try {
    await mutateJSON<void>(`/ground-stations/${id}`, 'DELETE');
    return true;
  } catch {
    const index = mockGroundStations.findIndex(g => g.id === id);
    if (index !== -1) {
      mockGroundStations.splice(index, 1);
    }
    return true;
  }
}

// --- Health ---
export async function checkHealth(): Promise<boolean> {
  try {
    await fetchJSON<{ status: string }>('/health');
    return true;
  } catch {
    return false;
  }
}
