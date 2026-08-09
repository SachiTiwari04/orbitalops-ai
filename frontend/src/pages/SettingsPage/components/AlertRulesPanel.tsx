import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import type { AlertRuleConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface AlertRulesPanelProps {
  config: AlertRuleConfig;
  onChange: (updated: Partial<AlertRuleConfig>) => void;
}

const AlertRulesPanel: React.FC<AlertRulesPanelProps> = ({
  config,
  onChange,
}) => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.alerts}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <AlertTriangle size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.alerts}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-grid">
            {/* Critical Threshold */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">Critical Alert Trigger Cutoff</span>
                <span className="sim-slider-value" style={{ color: 'var(--color-accent-red)' }}>{config.criticalThresholdPercent}%</span>
              </div>
              <input
                type="range"
                min="80"
                max="99"
                step="1"
                value={config.criticalThresholdPercent}
                onChange={(e) => onChange({ criticalThresholdPercent: parseInt(e.target.value, 10) })}
              />
            </div>

            {/* Warning Threshold */}
            <div className="sim-slider-field">
              <div className="sim-slider-header">
                <span className="sim-slider-label">Warning Alert Trigger Cutoff</span>
                <span className="sim-slider-value" style={{ color: 'var(--color-accent-amber)' }}>{config.warningThresholdPercent}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="85"
                step="1"
                value={config.warningThresholdPercent}
                onChange={(e) => onChange({ warningThresholdPercent: parseInt(e.target.value, 10) })}
              />
            </div>
          </div>

          <div className="cfg-grid">
            {/* Alert Retention Days */}
            <div className="cfg-field">
              <label>Alert History Log Retention</label>
              <select
                value={config.alertRetentionDays}
                onChange={(e) => onChange({ alertRetentionDays: parseInt(e.target.value, 10) })}
              >
                <option value={7}>7 Days Retention</option>
                <option value={30}>30 Days Retention (Default)</option>
                <option value={90}>90 Days Retention</option>
                <option value={365}>365 Days Retention</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">Audible Mission Sound Bleep Notifications</span>
              <span className="cfg-toggle-desc">
                Play distinct auditory audio tones upon critical telemetry anomaly triggers
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.audioBleepsEnabled}
              onChange={(e) => onChange({ audioBleepsEnabled: e.target.checked })}
            />
          </div>

          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">Auto-Acknowledge Resolved Telemetry Alerts</span>
              <span className="cfg-toggle-desc">
                Automatically archive active alert banners when parameter values return to nominal
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.autoAcknowledgeResolved}
              onChange={(e) => onChange({ autoAcknowledgeResolved: e.target.checked })}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(AlertRulesPanel);
