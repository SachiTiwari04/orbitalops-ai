import React from 'react';
import { Sliders } from 'lucide-react';
import { GlassCard, Button } from '@/components/ui';
import type { ScenarioParameters } from '../types';
import { SIMULATION_SECTION_TITLES, DEFAULT_SCENARIO_PARAMS } from '../constants';

interface ScenarioBuilderProps {
  params: ScenarioParameters;
  onChangeParams: (newParams: Partial<ScenarioParameters>) => void;
  onResetParams: () => void;
}

const ScenarioBuilder: React.FC<ScenarioBuilderProps> = ({
  params,
  onChangeParams,
  onResetParams,
}) => {
  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.builder}>
      <div className="sim-section-header">
        <span className="section-icon">
          <Sliders size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.builder}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Adjust parameters to model custom failure modes and environmental anomalies
            </span>
            <Button variant="ghost" size="sm" onClick={onResetParams}>
              Reset Parameters
            </Button>
          </div>

          <div className="sim-builder-grid">
            {/* 1. Solar Array Generation Efficiency */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">Solar Array Generation Efficiency</span>
                <span className="sim-slider-value">{params.solarEfficiencyPercent}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={params.solarEfficiencyPercent}
                onChange={(e) => onChangeParams({ solarEfficiencyPercent: parseFloat(e.target.value) })}
              />
            </div>

            {/* 2. Thermal Spike Offset */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">Core Thermal Spike Offset</span>
                <span className="sim-slider-value">+{params.thermalOffsetCelsius}°C</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={params.thermalOffsetCelsius}
                onChange={(e) => onChangeParams({ thermalOffsetCelsius: parseFloat(e.target.value) })}
              />
            </div>

            {/* 3. Comm Blackout Duration */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">Ground Comm Blackout Duration</span>
                <span className="sim-slider-value">{params.commBlackoutDurationHours} hrs</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={params.commBlackoutDurationHours}
                onChange={(e) => onChangeParams({ commBlackoutDurationHours: parseFloat(e.target.value) })}
              />
            </div>

            {/* 4. ADCS Reaction Wheel Torque Loss */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">ADCS Torque Loss</span>
                <span className="sim-slider-value">{params.adcsTorqueLossPercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={params.adcsTorqueLossPercent}
                onChange={(e) => onChangeParams({ adcsTorqueLossPercent: parseFloat(e.target.value) })}
              />
            </div>

            {/* 5. Force Safe Mode Toggle */}
            <div className="sim-slider-field" style={{ gridColumn: '1 / -1', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="sim-slider-label">Force Emergency Safe Mode Entry</span>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
                  Triggers autonomous load shedding and locks satellite into sun-pointing survival mode
                </span>
              </div>
              <input
                type="checkbox"
                style={{ width: '20px', height: '20px', accentColor: 'var(--color-accent-blue)', cursor: 'pointer' }}
                checked={params.forceSafeMode}
                onChange={(e) => onChangeParams({ forceSafeMode: e.target.checked })}
              />
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(ScenarioBuilder);
