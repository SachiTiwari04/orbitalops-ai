import React from 'react';
import { Palette } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import type { AppearanceConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface AppearanceConfigPanelProps {
  config: AppearanceConfig;
  onChange: (updated: Partial<AppearanceConfig>) => void;
}

const AppearanceConfigPanel: React.FC<AppearanceConfigPanelProps> = ({
  config,
  onChange,
}) => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.appearance}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Palette size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.appearance}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-grid">
            {/* Theme Mode */}
            <div className="cfg-field">
              <label>Mission Control Color Theme</label>
              <select
                value={config.themeMode}
                onChange={(e) => onChange({ themeMode: e.target.value as any })}
              >
                <option value="DARK_GLASS">Dark Glassmorphism (Default Cyan / Blue Glow)</option>
                <option value="HIGH_CONTRAST">High-Contrast Dark (Flight Operator Accessibility)</option>
                <option value="DEEP_SPACE">Deep Space Black (OLED High Energy Efficiency)</option>
              </select>
            </div>

            {/* Interface Density */}
            <div className="cfg-field">
              <label>Workspace Layout Spacing Density</label>
              <select
                value={config.interfaceDensity}
                onChange={(e) => onChange({ interfaceDensity: e.target.value as any })}
              >
                <option value="COMPACT">Compact (Maximum Multi-Card Grid Density)</option>
                <option value="COMFORTABLE">Comfortable (Balanced Mission View - Default)</option>
                <option value="SPACIOUS">Spacious (Large Screen Display / Projection)</option>
              </select>
            </div>
          </div>

          <div className="cfg-grid">
            {/* Chart Style */}
            <div className="cfg-field">
              <label>Telemetry Chart Visual Fill Style</label>
              <select
                value={config.chartRenderingStyle}
                onChange={(e) => onChange({ chartRenderingStyle: e.target.value as any })}
              >
                <option value="GLASS_GRADIENT">Glass Gradient Fill (Rich Aesthetics)</option>
                <option value="SOLID_VECTOR">Solid Vector Lines (Monochrome Precision)</option>
              </select>
            </div>
          </div>

          {/* Micro Animations Toggle */}
          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">UI Micro-Animations & Glow Effects</span>
              <span className="cfg-toggle-desc">
                Enable smooth CSS transitions, glowing status pulses, and card hover effects
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.microAnimationsEnabled}
              onChange={(e) => onChange({ microAnimationsEnabled: e.target.checked })}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(AppearanceConfigPanel);
