import React from 'react';
import { Drawer, StatusBadge } from '@/components/ui';
import type { GroundStationTableRow } from '../types';
import type { StatusType } from '@/components/ui/StatusBadge/types';

interface StationDetailDrawerProps {
  station: GroundStationTableRow | null;
  isOpen: boolean;
  onClose: () => void;
}

function statusToBadge(status: string): StatusType {
  switch (status) {
    case 'ACTIVE': return 'ONLINE';
    case 'INACTIVE': return 'OFFLINE';
    case 'MAINTENANCE': return 'WARNING';
    default: return 'INFO';
  }
}

const StationDetailDrawer: React.FC<StationDetailDrawerProps> = ({
  station,
  isOpen,
  onClose,
}) => {
  if (!station) return null;

  const gs = station.rawStation;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Ground Station: ${gs.name}`}
      position="right"
      width="440px"
    >
      <div className="gs-drawer-content">
        {/* Header Summary */}
        <div className="gs-detail-section" style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-hover)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
            <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
              {gs.name} ({gs.code})
            </h3>
            <StatusBadge status={statusToBadge(gs.status)} label={gs.status} />
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-family-mono)' }}>
            {gs.city ?? 'Houston'}, {gs.country ?? 'USA'} · {station.coordinates}
          </div>
          {gs.description && (
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', margin: 'var(--space-2) 0 0 0' }}>
              {gs.description}
            </p>
          )}
        </div>

        {/* Identity & Geography */}
        <div className="gs-detail-section">
          <h3>Identity & Geographic Infrastructure</h3>
          <div className="gs-detail-grid">
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Station Code</span>
              <span className="gs-detail-val">{gs.code}</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Organization</span>
              <span className="gs-detail-val">{gs.organization ?? 'OrbitalOps'}</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Country / City</span>
              <span className="gs-detail-val">{gs.country ?? 'USA'} ({gs.city ?? 'Houston'})</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Altitude</span>
              <span className="gs-detail-val">{gs.altitude_m ?? 10} m MSL</span>
            </div>
          </div>
        </div>

        {/* Hardware & RF Specifications */}
        <div className="gs-detail-section">
          <h3>Hardware & RF Specifications</h3>
          <div className="gs-detail-grid">
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Antenna Architecture</span>
              <span className="gs-detail-val">{gs.antenna_type ?? 'PARABOLIC'}</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">RF Frequency Band</span>
              <span className="gs-detail-val">{gs.frequency_band ?? 'S'}-Band</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Max Tracking Range</span>
              <span className="gs-detail-val">{gs.max_range_km ?? 3000} km</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Channel Capacity</span>
              <span className="gs-detail-val">4 Concurrent Links</span>
            </div>
          </div>
        </div>

        {/* Operational Link Telemetry */}
        <div className="gs-detail-section">
          <h3>Current Radio Link Operations</h3>
          <div className="gs-detail-grid">
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Active Downlink</span>
              <span className="gs-detail-val" style={{ color: 'var(--color-accent-green)' }}>
                OPS-SAT-1 (LEO)
              </span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Signal Link Quality</span>
              <span className="gs-detail-val">{station.signalQuality} dBm</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Downlink Bitrate</span>
              <span className="gs-detail-val">120 Mbps</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">RF Packet Loss</span>
              <span className="gs-detail-val">0.02%</span>
            </div>
          </div>
        </div>

        {/* Hardware Health */}
        <div className="gs-detail-section">
          <h3>Station Hardware Health</h3>
          <div className="gs-detail-grid">
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Pedestal CPU Load</span>
              <span className="gs-detail-val">28%</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Network Latency</span>
              <span className="gs-detail-val">14 ms</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Transmitter Temp</span>
              <span className="gs-detail-val">24.2 °C</span>
            </div>
            <div className="gs-detail-item">
              <span className="gs-detail-lbl">Amplifier Power</span>
              <span className="gs-detail-val">450 W</span>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
};

export default React.memo(StationDetailDrawer);
