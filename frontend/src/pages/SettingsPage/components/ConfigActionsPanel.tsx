import React, { useState } from 'react';
import { Save, RotateCcw, Download, Upload, AlertCircle } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import { configStorage } from '../services/configStorage';
import type { PlatformConfig } from '../types';
import { SETTINGS_SECTION_TITLES } from '../constants';

interface ConfigActionsPanelProps {
  onSave: () => void;
  onReset: () => void;
  onExport: () => void;
  onImportConfig: (importedConfig: PlatformConfig) => void;
}

const ConfigActionsPanel: React.FC<ConfigActionsPanelProps> = ({
  onSave,
  onReset,
  onExport,
  onImportConfig,
}) => {
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [jsonInputText, setJsonInputText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    try {
      const parsed = JSON.parse(jsonInputText);
      const validation = configStorage.validateConfigSchema(parsed);
      if (!validation.valid) {
        setValidationError(`Schema Error: ${validation.errors.join(' ')}`);
        return;
      }
      onImportConfig(parsed as PlatformConfig);
      setImportModalOpen(false);
      setJsonInputText('');
    } catch {
      setValidationError('Invalid JSON syntax. Please verify file format.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setJsonInputText(text);
    };
    reader.readAsText(file);
  };

  return (
    <section className="cfg-section" aria-label={SETTINGS_SECTION_TITLES.actions}>
      <div className="cfg-section-header">
        <span className="section-icon">
          <Save size={18} />
        </span>
        <h2>{SETTINGS_SECTION_TITLES.actions}</h2>
      </div>

      <GlassCard variant="default">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="primary"
              icon={<Save size={16} />}
              onClick={onSave}
            >
              Save Configuration Changes
            </Button>

            <Button
              variant="secondary"
              icon={<RotateCcw size={16} />}
              onClick={onReset}
            >
              Reset to Factory Defaults
            </Button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Button
              variant="secondary"
              icon={<Upload size={16} />}
              onClick={() => setImportModalOpen(true)}
            >
              Import Config JSON
            </Button>

            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={onExport}
            >
              Export Config JSON
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Import Config JSON Modal */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Import Platform Configuration File"
        maxWidth="540px"
      >
        <form onSubmit={handleImportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="cfg-field">
            <label>Upload Configuration File (.json)</label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
            />
          </div>

          <div className="cfg-field">
            <label>Or Paste Raw Configuration JSON</label>
            <textarea
              rows={8}
              placeholder="Paste JSON configuration payload here..."
              value={jsonInputText}
              onChange={(e) => {
                setJsonInputText(e.target.value);
                setValidationError(null);
              }}
            />
          </div>

          {validationError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-accent-red)', fontSize: 'var(--font-size-xs)' }}>
              <AlertCircle size={16} />
              <span>{validationError}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" type="button" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Validate & Import Config
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};

export default React.memo(ConfigActionsPanel);
