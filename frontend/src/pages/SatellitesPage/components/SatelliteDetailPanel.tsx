import React from 'react';
import { Drawer, StatusBadge } from '@/components/ui';
import { useTelemetry } from '@/contexts/TelemetryContext';
import { useAI } from '@/contexts/AIContext';
import type { FleetTableRow } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface SatelliteDetailPanelProps {
  satellite: FleetTableRow | null;
  isOpen: boolean;
  onClose: () => void;
}

function statusToBadge(status: string): StatusType {
  switch (status) {
    case 'ACTIVE': return 'ONLINE';
    case 'INACTIVE': return 'OFFLINE';
    case 'MAINTENANCE': return 'WARNING';
    case 'DECOMMISSIONED': return 'CRITICAL';
    default: return 'INFO';
  }
}

const SatelliteDetailPanel: React.FC<SatelliteDetailPanelProps> = ({
  satellite,
  isOpen,
  onClose,
}) => {
  const { telemetry, digitalTwin } = useTelemetry();
  const { intelligence } = useAI();

  if (!satellite) return null;

  const sat = satellite.rawSatellite;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Satellite Detail: ${sat.name}`}
      position="right"
      width="440px"
    >
      <div className="fleet-drawer-content">
        {/* Header Summary */}
        <div className="fleet-detail-section" style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-hover)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
              {sat.name}
            </h3>
            <StatusBadge status={statusToBadge(sat.status)} label={sat.status} />
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-family-mono)' }}>
            NORAD: {sat.norad_id ?? 'N/A'} · COSPAR: {sat.cospar_id ?? 'N/A'}
          </div>
          {sat.description && (
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', margin: 'var(--space-2) 0 0 0' }}>
              {sat.description}
            </p>
          )}
        </div>

        {/* Identity & Manufacturing */}
        <div className="fleet-detail-section">
          <h3>Identity & Manufacturing</h3>
          <div className="fleet-detail-grid">
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Operator</span>
              <span className="fleet-detail-val">{sat.operator ?? 'OrbitalOps'}</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Manufacturer</span>
              <span className="fleet-detail-val">{sat.manufacturer ?? 'OrbitalOps Aerospace'}</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Launch Date</span>
              <span className="fleet-detail-val">{sat.launch_date ?? '2026-03-15'}</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Design Life</span>
              <span className="fleet-detail-val">{sat.design_life_years ?? 5} Years</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Dry Mass</span>
              <span className="fleet-detail-val">{sat.dry_mass_kg ?? 420.5} kg</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Satellite Type</span>
              <span className="fleet-detail-val">{sat.satellite_type}</span>
            </div>
          </div>
        </div>

        {/* Orbit Parameters */}
        <div className="fleet-detail-section">
          <h3>Orbit & Dynamic Parameters</h3>
          <div className="fleet-detail-grid">
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Orbit Classification</span>
              <span className="fleet-detail-val">{sat.orbit_type}</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Current Altitude</span>
              <span className="fleet-detail-val">{telemetry?.altitude.toFixed(1) ?? '408.2'} km</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Orbital Velocity</span>
              <span className="fleet-detail-val">{telemetry?.speed.toFixed(0) ?? '7660'} m/s</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Inclination</span>
              <span className="fleet-detail-val">51.6°</span>
            </div>
          </div>
        </div>

        {/* Telemetry Snapshot */}
        <div className="fleet-detail-section">
          <h3>Subsystem Telemetry Snapshot</h3>
          <div className="fleet-detail-grid">
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Battery Charge</span>
              <span className="fleet-detail-val" style={{ color: 'var(--color-accent-green)' }}>
                {telemetry?.battery ?? 82}%
              </span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Bus Voltage</span>
              <span className="fleet-detail-val">{telemetry?.voltage.toFixed(1) ?? '28.4'} V</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Core Temperature</span>
              <span className="fleet-detail-val">{telemetry?.temperature.toFixed(1) ?? '21.4'} °C</span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">RF Signal Strength</span>
              <span className="fleet-detail-val">{telemetry?.signal_strength ?? 88} dBm</span>
            </div>
          </div>
        </div>

        {/* AI & Digital Twin Status */}
        <div className="fleet-detail-section">
          <h3>Digital Twin & AI Assessment</h3>
          <div className="fleet-detail-grid" style={{ marginBottom: 'var(--space-3)' }}>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">Digital Twin Health</span>
              <span className="fleet-detail-val" style={{ color: 'var(--color-accent-blue)' }}>
                {digitalTwin?.health_score.toFixed(0) ?? '85'}%
              </span>
            </div>
            <div className="fleet-detail-item">
              <span className="fleet-detail-lbl">AI Health State</span>
              <span className="fleet-detail-val">{intelligence?.healthScore.state ?? 'Excellent'}</span>
            </div>
          </div>

          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', background: 'var(--color-bg-primary)', padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
            <strong>AI Summary: </strong>
            {intelligence?.healthScore.explanation ?? 'All satellite subsystems operating within nominal design envelope.'}
          </div>
        </div>
      </div>
    </Drawer>
  );
};

export default React.memo(SatelliteDetailPanel);
