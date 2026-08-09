import React from 'react';
import { Plus, RefreshCw, Download } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import type { Satellite } from '@/types';
import type { SatelliteFormData, FleetTableRow } from '../types';
import { FLEET_SECTION_TITLES, DEFAULT_FORM_DATA, SATELLITE_TYPE_OPTIONS, ORBIT_TYPE_OPTIONS } from '../constants';

interface FleetActionsProps {
  onRefresh: () => void;
  onExport: (format: 'csv' | 'json') => void;
  onRegisterSubmit: (formData: SatelliteFormData) => Promise<void>;
  onEditSubmit: (id: string, formData: SatelliteFormData) => Promise<void>;
  onArchiveConfirm: (id: string) => Promise<void>;
  registerModalOpen: boolean;
  setRegisterModalOpen: (open: boolean) => void;
  editModalOpen: boolean;
  setEditModalOpen: (open: boolean) => void;
  archiveModalOpen: boolean;
  setArchiveModalOpen: (open: boolean) => void;
  selectedRow: FleetTableRow | null;
  formData: SatelliteFormData;
  setFormData: React.Dispatch<React.SetStateAction<SatelliteFormData>>;
}

const FleetActions: React.FC<FleetActionsProps> = ({
  onRefresh,
  onExport,
  onRegisterSubmit,
  onEditSubmit,
  onArchiveConfirm,
  registerModalOpen,
  setRegisterModalOpen,
  editModalOpen,
  setEditModalOpen,
  archiveModalOpen,
  setArchiveModalOpen,
  selectedRow,
  formData,
  setFormData,
}) => {
  const isSubmittingRef = React.useRef(false);

  const handleFormChange = (field: keyof SatelliteFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    try {
      await onRegisterSubmit(formData);
      setRegisterModalOpen(false);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRow || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    try {
      await onEditSubmit(selectedRow.id, formData);
      setEditModalOpen(false);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const handleArchive = async () => {
    if (!selectedRow || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    try {
      await onArchiveConfirm(selectedRow.id);
      setArchiveModalOpen(false);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.actions}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <Plus size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.actions}</h2>
      </div>

      <GlassCard variant="default" className="fleet-toolbar-card">
        <div className="fleet-actions-bar">
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              setFormData(DEFAULT_FORM_DATA);
              setRegisterModalOpen(true);
            }}
          >
            Register Satellite
          </Button>

          <Button
            variant="secondary"
            icon={<RefreshCw size={16} />}
            onClick={onRefresh}
          >
            Refresh Fleet
          </Button>

          <Button
            variant="secondary"
            icon={<Download size={16} />}
            onClick={() => onExport('csv')}
          >
            Export CSV
          </Button>

          <Button
            variant="secondary"
            icon={<Download size={16} />}
            onClick={() => onExport('json')}
          >
            Export JSON
          </Button>
        </div>
      </GlassCard>

      {/* 1. Register Satellite Modal — Redesigned Aerospace Control Panel */}
      <Modal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        title="Register New Satellite Unit"
        maxWidth="960px"
      >
        <form onSubmit={handleRegister} className="fleet-modal-form">
          <div className="fleet-modal-two-col">
            {/* Left Column */}
            <div className="fleet-modal-col">
              <div className="fleet-form-field">
                <label className="fleet-modal-label">SATELLITE NAME *</label>
                <input
                  type="text"
                  required
                  className="fleet-modal-input"
                  placeholder="e.g. OPS-SAT-4"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">NORAD CATALOG ID</label>
                <input
                  type="number"
                  className="fleet-modal-input"
                  placeholder="e.g. 59004"
                  value={formData.norad_id}
                  onChange={(e) => handleFormChange('norad_id', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">COSPAR DESIGNATOR</label>
                <input
                  type="text"
                  className="fleet-modal-input"
                  placeholder="e.g. 2026-004D"
                  value={formData.cospar_id}
                  onChange={(e) => handleFormChange('cospar_id', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">MISSION NAME</label>
                <input
                  type="text"
                  className="fleet-modal-input"
                  placeholder="e.g. OrbitalOps Survey"
                  value={formData.mission_name}
                  onChange={(e) => handleFormChange('mission_name', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">SATELLITE TYPE</label>
                <select
                  className="fleet-modal-select"
                  value={formData.satellite_type}
                  onChange={(e) => handleFormChange('satellite_type', e.target.value as any)}
                >
                  {SATELLITE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">ORBIT CLASSIFICATION</label>
                <select
                  className="fleet-modal-select"
                  value={formData.orbit_type}
                  onChange={(e) => handleFormChange('orbit_type', e.target.value as any)}
                >
                  {ORBIT_TYPE_OPTIONS.filter((o) => o.value !== 'ALL').map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="fleet-modal-col">
              <div className="fleet-form-field">
                <label className="fleet-modal-label">OPERATOR</label>
                <input
                  type="text"
                  className="fleet-modal-input"
                  placeholder="e.g. OrbitalOps Mission Control"
                  value={formData.operator}
                  onChange={(e) => handleFormChange('operator', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">MANUFACTURER</label>
                <input
                  type="text"
                  className="fleet-modal-input"
                  placeholder="e.g. AeroSpace Dynamics Corp"
                  value={formData.manufacturer}
                  onChange={(e) => handleFormChange('manufacturer', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">LAUNCH DATE</label>
                <input
                  type="date"
                  className="fleet-modal-input"
                  value={formData.launch_date}
                  onChange={(e) => handleFormChange('launch_date', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">DESIGN LIFE (YEARS)</label>
                <input
                  type="number"
                  step="0.5"
                  className="fleet-modal-input"
                  placeholder="e.g. 5.0"
                  value={formData.design_life_years}
                  onChange={(e) => handleFormChange('design_life_years', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">DRY MASS (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  className="fleet-modal-input"
                  placeholder="e.g. 450.0"
                  value={formData.dry_mass_kg}
                  onChange={(e) => handleFormChange('dry_mass_kg', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">OPERATIONAL STATUS</label>
                <select
                  className="fleet-modal-select"
                  value={formData.status}
                  onChange={(e) => handleFormChange('status', e.target.value as any)}
                >
                  <option value="ACTIVE">ACTIVE (Nominal Operations)</option>
                  <option value="MAINTENANCE">MAINTENANCE (Diagnostics / Drift)</option>
                  <option value="INACTIVE">INACTIVE (Standby Mode)</option>
                  <option value="DECOMMISSIONED">DECOMMISSIONED (De-orbit / Retired)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Description Full Width */}
          <div className="fleet-form-field fleet-modal-fullwidth">
            <label className="fleet-modal-label">OPERATIONAL DESCRIPTION / PAYLOAD OVERVIEW</label>
            <textarea
              className="fleet-modal-textarea"
              rows={4}
              placeholder="Describe mission profile, payload, operational notes..."
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="fleet-modal-actions">
            <Button variant="ghost" type="button" onClick={() => setRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register Satellite
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. Edit Satellite Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Edit Satellite: ${selectedRow?.name ?? ''}`}
        maxWidth="960px"
      >
        <form onSubmit={handleEdit} className="fleet-modal-form">
          <div className="fleet-modal-two-col">
            <div className="fleet-modal-col">
              <div className="fleet-form-field">
                <label className="fleet-modal-label">SATELLITE NAME *</label>
                <input
                  type="text"
                  required
                  className="fleet-modal-input"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">MISSION NAME</label>
                <input
                  type="text"
                  className="fleet-modal-input"
                  value={formData.mission_name}
                  onChange={(e) => handleFormChange('mission_name', e.target.value)}
                />
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">SATELLITE TYPE</label>
                <select
                  className="fleet-modal-select"
                  value={formData.satellite_type}
                  onChange={(e) => handleFormChange('satellite_type', e.target.value as any)}
                >
                  {SATELLITE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="fleet-modal-col">
              <div className="fleet-form-field">
                <label className="fleet-modal-label">ORBIT CLASSIFICATION</label>
                <select
                  className="fleet-modal-select"
                  value={formData.orbit_type}
                  onChange={(e) => handleFormChange('orbit_type', e.target.value as any)}
                >
                  {ORBIT_TYPE_OPTIONS.filter((o) => o.value !== 'ALL').map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fleet-form-field">
                <label className="fleet-modal-label">OPERATIONAL STATUS</label>
                <select
                  className="fleet-modal-select"
                  value={formData.status}
                  onChange={(e) => handleFormChange('status', e.target.value as any)}
                >
                  <option value="ACTIVE">ACTIVE (Nominal Operations)</option>
                  <option value="MAINTENANCE">MAINTENANCE (Diagnostics / Drift)</option>
                  <option value="INACTIVE">INACTIVE (Standby Mode)</option>
                  <option value="DECOMMISSIONED">DECOMMISSIONED (De-orbit / Retired)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="fleet-form-field fleet-modal-fullwidth">
            <label className="fleet-modal-label">OPERATIONAL DESCRIPTION / PAYLOAD OVERVIEW</label>
            <textarea
              className="fleet-modal-textarea"
              rows={4}
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          <div className="fleet-modal-actions">
            <Button variant="ghost" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* 3. Archive Confirmation Modal */}
      <Modal
        isOpen={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        title="Confirm Satellite Archival"
        maxWidth="480px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', margin: 0 }}>
            Are you sure you want to archive <strong>{selectedRow?.name}</strong> (NORAD ID: {selectedRow?.norad_id})?
          </p>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-amber)', margin: 0 }}>
            Warning: Archiving will perform a soft-delete on the satellite registration record (`deleted_at`). Historical telemetry will be preserved.
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
            <Button variant="ghost" onClick={() => setArchiveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleArchive}>
              Archive Satellite
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default React.memo(FleetActions);
