import React from 'react';
import { Target } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import { useMission } from '@/contexts/MissionContext';
import type { MissionConfig } from '../types';
import { SETTINGS_SECTION_TITLES, TIMEZONE_OPTIONS } from '../constants';

interface MissionConfigPanelProps {
  config: MissionConfig;
  onChange: (updated: Partial<MissionConfig>) => void;
}

const MissionConfigPanel: React.FC<MissionConfigPanelProps> = ({
  config,
  onChange,
}) => {
  const { satellites, activeSatelliteId, setActiveSatellite } = useMission();

  const handleSatelliteChange = (satId: string) => {
    setActiveSatellite(satId);
    onChange({ activeSatelliteId: satId });
  };

  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.mission}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Target size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.mission}</h2>
      </div>

      <GlassCard variant="default">
        <div className="cfg-grid">
          {/* Active Mission ID */}
          <div className="cfg-field">
            <label>Active Mission Identifier</label>
            <input
              type="text"
              value={config.activeMissionId}
              onChange={(e) => onChange({ activeMissionId: e.target.value })}
            />
          </div>

          {/* Satellite Target Focus */}
          <div className="cfg-field">
            <label>Target Satellite Focus</label>
            <select
              value={activeSatelliteId ?? config.activeSatelliteId}
              onChange={(e) => handleSatelliteChange(e.target.value)}
            >
              {satellites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.norad_id} · {s.orbit_type})
                </option>
              ))}
            </select>
          </div>

          {/* Timezone */}
          <div className="cfg-field">
            <label>Mission Timezone Standard</label>
            <select
              value={config.timezone}
              onChange={(e) => onChange({ timezone: e.target.value })}
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          {/* Units */}
          <div className="cfg-field">
            <label>Measurement Unit System</label>
            <select
              value={config.unitSystem}
              onChange={(e) => onChange({ unitSystem: e.target.value as any })}
            >
              <option value="METRIC">Metric (SI Units - km, °C, kg, W)</option>
              <option value="IMPERIAL">Imperial (mi, °F, lbs, W)</option>
            </select>
          </div>

          {/* Coordinate Format */}
          <div className="cfg-field" style={{ gridColumn: '1 / -1' }}>
            <label>Geographic Coordinate Display Format</label>
            <select
              value={config.coordinateFormat}
              onChange={(e) => onChange({ coordinateFormat: e.target.value as any })}
            >
              <option value="DD">Decimal Degrees (DD: 29.5543°, -95.0972°)</option>
              <option value="DMS">Degrees Minutes Seconds (DMS: 29° 33' 15" N, 95° 5' 49" W)</option>
              <option value="MGRS">Military Grid Reference System (MGRS)</option>
            </select>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(MissionConfigPanel);
