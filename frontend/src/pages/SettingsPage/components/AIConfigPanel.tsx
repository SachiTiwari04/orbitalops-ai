import React from 'react';
import { Brain } from 'lucide-react';
import { GlassCard, StatusBadge } from '@/components/ui';
import type { AIConfig } from '../types';
import { SETTINGS_SECTION_TITLES, DYNAMIC_AI_PROVIDERS } from '../constants';

interface AIConfigPanelProps {
  config: AIConfig;
  onChange: (updated: Partial<AIConfig>) => void;
}

const AIConfigPanel: React.FC<AIConfigPanelProps> = ({
  config,
  onChange,
}) => {
  const activeProvider = DYNAMIC_AI_PROVIDERS.find((p) => p.id === config.activeProviderId) ?? DYNAMIC_AI_PROVIDERS[0]!;

  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.ai}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Brain size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.ai}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-grid">
            {/* Active Provider */}
            <div className="cfg-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                Active AI Engine Provider
                <StatusBadge status={activeProvider.status} label={activeProvider.status} size="sm" />
              </label>
              <select
                value={config.activeProviderId}
                onChange={(e) => onChange({ activeProviderId: e.target.value })}
              >
                {DYNAMIC_AI_PROVIDERS.map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Recommendation Sensitivity */}
            <div className="cfg-field">
              <label>Recommendation Sensitivity Level</label>
              <select
                value={config.recommendationSensitivity}
                onChange={(e) => onChange({ recommendationSensitivity: e.target.value as any })}
              >
                <option value="LOW">Low (Conservative Alerts Only)</option>
                <option value="MEDIUM">Medium (Balanced Analysis)</option>
                <option value="HIGH">High (Proactive Operator Guidance)</option>
                <option value="AGGRESSIVE">Aggressive (Preemptive Threshold Mitigation)</option>
              </select>
            </div>
          </div>

          {/* Anomaly Confidence Threshold Slider */}
          <div className="sim-slider-field">
            <div className="sim-slider-header">
              <span className="sim-slider-label">Anomaly Detection Minimum Confidence Cutoff</span>
              <span className="sim-slider-value">{(config.anomalyConfidenceThreshold * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.50"
              max="0.95"
              step="0.05"
              value={config.anomalyConfidenceThreshold}
              onChange={(e) => onChange({ anomalyConfidenceThreshold: parseFloat(e.target.value) })}
            />
          </div>

          {/* Explainability Narrative Toggle */}
          <div className="cfg-toggle-field">
            <div className="cfg-toggle-info">
              <span className="cfg-toggle-lbl">AI Natural Language Narrative Explainability</span>
              <span className="cfg-toggle-desc">
                Generate human-readable diagnostic executive briefs summarizing system state
              </span>
            </div>
            <input
              type="checkbox"
              className="cfg-toggle-input"
              checked={config.explainabilityNarrativeEnabled}
              onChange={(e) => onChange({ explainabilityNarrativeEnabled: e.target.checked })}
            />
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(AIConfigPanel);
