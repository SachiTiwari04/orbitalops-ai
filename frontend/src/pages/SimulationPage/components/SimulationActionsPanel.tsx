import React, { useState } from 'react';
import { Save, Download, RotateCcw } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import type { ScenarioParameters } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface SimulationActionsPanelProps {
  onSavePreset: (presetName: string) => void;
  onExportData: (format: 'csv' | 'json') => void;
  onResetBaseline: () => void;
  currentParams: ScenarioParameters;
}

const SimulationActionsPanel: React.FC<SimulationActionsPanelProps> = ({
  onSavePreset,
  onExportData,
  onResetBaseline,
}) => {
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState('');

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetNameInput.trim()) return;
    onSavePreset(presetNameInput.trim());
    setPresetNameInput('');
    setSaveModalOpen(false);
  };

  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.actions}>
      <div className="sim-section-header">
        <span className="section-icon">
          <Save size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.actions}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="primary"
              icon={<Save size={16} />}
              onClick={() => setSaveModalOpen(true)}
            >
              Save Custom Scenario Preset
            </Button>

            <Button
              variant="secondary"
              icon={<RotateCcw size={16} />}
              onClick={onResetBaseline}
            >
              Reset to Nominal Baseline
            </Button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={() => onExportData('csv')}
            >
              Export Trajectory CSV
            </Button>

            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={() => onExportData('json')}
            >
              Export Trajectory JSON
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Save Custom Preset Modal */}
      <Modal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        title="Save Custom What-If Scenario Preset"
        maxWidth="480px"
      >
        <form onSubmit={handleSaveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="sim-form-field">
            <label>Preset Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Eclipse High Power Load Contingency"
              value={presetNameInput}
              onChange={(e) => setPresetNameInput(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" type="button" onClick={() => setSaveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Scenario Preset
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};

export default React.memo(SimulationActionsPanel);
