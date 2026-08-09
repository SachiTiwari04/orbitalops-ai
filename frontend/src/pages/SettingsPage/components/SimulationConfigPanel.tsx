import React from 'react';
import { PlaySquare } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import type { SimulationConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface SimulationConfigPanelProps {
  config: SimulationConfig;
  onChange: (updated: Partial<SimulationConfig>) => void;
}

const SimulationConfigPanel: React.FC<SimulationConfigPanelProps> = ({
  config,
  onChange,
}) => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.simulation}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <PlaySquare size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.simulation}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-grid">
            {/* Default Scenario Preset */}
            <div className="cfg-field">
              <label>Default Startup Scenario Preset</label>
              <select
                value={config.defaultPresetKey}
                onChange={(e) => onChange({ defaultPresetKey: e.target.value })}
              >
                <option value="SOLAR_DEGRADATION">Solar Array Degradation (-30%)</option>
                <option value="THERMAL_SPIKE">Battery Cell Thermal Runaway (55°C)</option>
                <option value="COMM_BLACKOUT">Ground Station Comm Loss (12h)</option>
                <option value="ADCS_FAILURE">ADCS Reaction Wheel Failure</option>
                <option value="SAFE_MODE">Emergency Safe Mode Entry</option>
              </select>
            </div>

            {/* Default Playback Speed */}
            <div className="cfg-field">
              <label>Default Simulation Playback Speed</label>
              <select
                value={config.defaultSpeed}
                onChange={(e) => onChange({ defaultSpeed: parseInt(e.target.value, 10) })}
              >
                <option value={1}>1x Real-Time Speed</option>
                <option value={5}>5x Accelerated Speed</option>
                <option value={10}>10x Speed</option>
                <option value={60}>60x Speed (1 Sec = 1 Orbit Min)</option>
              </select>
            </div>
          </div>

          <div className="cfg-grid">
            {/* Physics Precision */}
            <div className="cfg-field">
              <label>Physics & Orbital Perturbation Precision</label>
              <select
                value={config.physicsPrecision}
                onChange={(e) => onChange({ physicsPrecision: e.target.value as any })}
              >
                <option value="STANDARD">Standard Deterministic Physics Model</option>
                <option value="HIGH_PRECISION">High Precision J2 Perturbation & Atmospheric Drag</option>
              </select>
            </div>
          </div>

          {/* Auto SOP Toggle */}
          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">Auto-Apply Contingency SOP Actions</span>
              <span className="cfg-toggle-desc">
                Automatically execute recovery action checklists when simulated health drops below 50%
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.autoSopExecutionEnabled}
              onChange={(e) => onChange({ autoSopExecutionEnabled: e.target.checked })}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(SimulationConfigPanel);
