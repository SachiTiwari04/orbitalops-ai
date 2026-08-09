import React, { useState } from 'react';
import { FileText, Download, RefreshCw, Sparkles } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import type { TimeRangePreset, ReportExportConfig } from '../types';
import { ANALYTICS_SECTION_TITLES } from '../constants';

interface ReportGeneratorPanelProps {
  timeRange: TimeRangePreset;
  onRefreshAnalytics: () => void;
  onTriggerAIAudit: () => void;
  onExportData: (format: 'csv' | 'json') => void;
  onGenerateReport: (config: ReportExportConfig) => void;
}

const ReportGeneratorPanel: React.FC<ReportGeneratorPanelProps> = ({
  timeRange,
  onRefreshAnalytics,
  onTriggerAIAudit,
  onExportData,
  onGenerateReport,
}) => {
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportConfig, setReportConfig] = useState<ReportExportConfig>({
    reportTitle: 'OrbitalOps Executive Mission Analytics Brief',
    format: 'pdf',
    includeTelemetry: true,
    includeTwinHealth: true,
    includeAIRecommendations: true,
    timeRange,
  });

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateReport(reportConfig);
    setReportModalOpen(false);
  };

  return (
    <section className="an-section" aria-label={ANALYTICS_SECTION_TITLES.actions}>
      <div className="an-section-header">
        <span className="section-icon">
          <FileText size={18} />
        </span>
        <h2>{ANALYTICS_SECTION_TITLES.actions}</h2>
        <span className="an-scope-chip green">EXPORT ENGINE • EXECUTIVE REPORTS</span>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="primary"
              icon={<FileText size={16} />}
              onClick={() => setReportModalOpen(true)}
            >
              Generate Executive Brief Report
            </Button>

            <Button
              variant="secondary"
              icon={<Sparkles size={16} />}
              onClick={onTriggerAIAudit}
            >
              Trigger AI Deep Audit
            </Button>

            <Button
              variant="secondary"
              icon={<RefreshCw size={16} />}
              onClick={onRefreshAnalytics}
            >
              Refresh Analytics Engine
            </Button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={() => onExportData('csv')}
            >
              Export CSV
            </Button>

            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={() => onExportData('json')}
            >
              Export JSON
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Generate Executive Brief Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Generate Mission Analytics Executive Report"
        maxWidth="540px"
      >
        <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="an-form-field">
            <label>Report Title</label>
            <input
              type="text"
              required
              value={reportConfig.reportTitle}
              onChange={(e) => setReportConfig((prev) => ({ ...prev, reportTitle: e.target.value }))}
            />
          </div>

          <div className="an-form-field">
            <label>Output Format</label>
            <select
              value={reportConfig.format}
              onChange={(e) => setReportConfig((prev) => ({ ...prev, format: e.target.value as any }))}
            >
              <option value="pdf">PDF Document (.pdf)</option>
              <option value="html">Interactive Web Report (.html)</option>
              <option value="csv">Raw Telemetry Dataset (.csv)</option>
              <option value="json">Structured JSON Export (.json)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <label style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
              Report Sections to Include
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
              <input
                type="checkbox"
                checked={reportConfig.includeTelemetry}
                onChange={(e) => setReportConfig((prev) => ({ ...prev, includeTelemetry: e.target.checked }))}
              />
              Multi-Metric Comparative Telemetry Trends
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
              <input
                type="checkbox"
                checked={reportConfig.includeTwinHealth}
                onChange={(e) => setReportConfig((prev) => ({ ...prev, includeTwinHealth: e.target.checked }))}
              />
              Digital Twin Subsystem Wear & Health Matrix
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-primary)' }}>
              <input
                type="checkbox"
                checked={reportConfig.includeAIRecommendations}
                onChange={(e) => setReportConfig((prev) => ({ ...prev, includeAIRecommendations: e.target.checked }))}
              />
              AI Failure Horizon & Operator Brief
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" type="button" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Generate & Download Report
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};

export default React.memo(ReportGeneratorPanel);
