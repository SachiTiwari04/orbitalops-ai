import React from 'react';
import { Activity } from 'lucide-react';
import { GlassCard } from '@/components/ui';
import type { TelemetryConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface TelemetryConfigPanelProps {
  config: TelemetryConfig;
  onChange: (updated: Partial<TelemetryConfig>) => void;
}

const TelemetryConfigPanel: React.FC<TelemetryConfigPanelProps> = ({
  config,
  onChange,
}) => {
  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.telemetry}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Activity size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.telemetry}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-grid">
            {/* Refresh Interval */}
            <div className="cfg-field">
              <label>Telemetry Refresh Polling Interval</label>
              <select
                value={config.refreshIntervalSeconds}
                onChange={(e) => onChange({ refreshIntervalSeconds: parseInt(e.target.value, 10) })}
              >
                <option value={1}>1 Second (Real-time Fast Polling)</option>
                <option value={2}>2 Seconds (Balanced Polling)</option>
                <option value={5}>5 Seconds (Low Bandwidth)</option>
                <option value={10}>10 Seconds (Minimal Polling)</option>
              </select>
            </div>

            {/* History Buffer Samples */}
            <div className="cfg-field">
              <label>Ring Buffer History Sample Size</label>
              <select
                value={config.historyBufferSamples}
                onChange={(e) => onChange({ historyBufferSamples: parseInt(e.target.value, 10) })}
              >
                <option value={100}>100 Samples (~1.5 Minutes)</option>
                <option value={300}>300 Samples (~5 Minutes - Default)</option>
                <option value={500}>500 Samples (~8.3 Minutes)</option>
                <option value={1000}>1000 Samples (~16.6 Minutes)</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">Live Streaming Telemetry Pipeline</span>
              <span className="cfg-toggle-desc">
                Enable WebSocket telemetry push streaming for zero-latency parameter updates
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.liveStreamingEnabled}
              onChange={(e) => onChange({ liveStreamingEnabled: e.target.checked })}
            />
          </div>

          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">Auto-Pause Polling When Tab Inactive</span>
              <span className="cfg-toggle-desc">
                Saves network bandwidth and background CPU usage when browser tab loses focus
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.autoPauseInactiveTab}
              onChange={(e) => onChange({ autoPauseInactiveTab: e.target.checked })}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(TelemetryConfigPanel);
