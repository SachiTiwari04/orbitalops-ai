import React from 'react';
import { Radio } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import type { GroundStationConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface GroundStationConfigPanelProps {
  config: GroundStationConfig;
  onChange: (updated: Partial<GroundStationConfig>) => void;
}

const GroundStationConfigPanel: React.FC<GroundStationConfigPanelProps> = ({
  config,
  onChange,
}) => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.groundStation}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Radio size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.groundStation}</h2>
      </div>

      <GlassCard variant="default">
        <div className="cfg-grid">
          {/* Auto Handover Elevation Angle */}
          <div className="sim-slider-field">
            <div className="sim-slider-header">
              <span className="sim-slider-label">Auto-Handover Tracking Elevation Angle</span>
              <span className="sim-slider-value">{config.autoHandoverElevationDeg}° ELEV</span>
            </div>
            <input
              type="range"
              min="5"
              max="25"
              step="1"
              value={config.autoHandoverElevationDeg}
              onChange={(e) => onChange({ autoHandoverElevationDeg: parseInt(e.target.value, 10) })}
            />
          </div>

          {/* Pass Acquisition Buffer */}
          <div className="sim-slider-field">
            <div className="sim-slider-header">
              <span className="sim-slider-label">AOS Pass Acquisition Contact Buffer</span>
              <span className="sim-slider-value">{config.passAcquisitionBufferMinutes} Min</span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              step="1"
              value={config.passAcquisitionBufferMinutes}
              onChange={(e) => onChange({ passAcquisitionBufferMinutes: parseInt(e.target.value, 10) })}
            />
          </div>

          {/* Link Frequency Priority */}
          <div className="cfg-field" style={{ gridColumn: '1 / -1' }}>
            <label>RF Downlink Frequency Band Priority</label>
            <select
              value={config.linkFrequencyPriority}
              onChange={(e) => onChange({ linkFrequencyPriority: e.target.value as any })}
            >
              <option value="X_BAND">X-Band Primary (High-Speed Payload Downlink)</option>
              <option value="S_BAND">S-Band Primary (Nominal Telemetry & Telecommand)</option>
              <option value="KA_BAND">Ka-Band Primary (Ultra-Wideband Experimental)</option>
            </select>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(GroundStationConfigPanel);
