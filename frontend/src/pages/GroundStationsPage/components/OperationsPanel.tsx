import React, { useState } from 'react';
import { Plus, RefreshCw, Download, Calendar } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import type { Satellite, GroundStation } from '@/types';
import type { GroundStationFormData, GroundStationTableRow, PassScheduleFormData } from '../types';
import { GS_SECTION_TITLES, DEFAULT_GS_FORM_DATA, ANTENNA_TYPE_OPTIONS, FREQUENCY_BAND_OPTIONS } from '../constants';

interface OperationsPanelProps {
  onRefresh: () => void;
  onExport: (format: 'csv' | 'json') => void;
  onRegisterSubmit: (formData: GroundStationFormData) => Promise<void>;
  onEditSubmit: (id: string, formData: GroundStationFormData) => Promise<void>;
  onArchiveConfirm: (id: string) => Promise<void>;
  onSchedulePassSubmit: (formData: PassScheduleFormData) => void;
  satellites: Satellite[];
  stations: GroundStation[];
  registerModalOpen: boolean;
  setRegisterModalOpen: (open: boolean) => void;
  editModalOpen: boolean;
  setEditModalOpen: (open: boolean) => void;
  archiveModalOpen: boolean;
  setArchiveModalOpen: (open: boolean) => void;
  selectedRow: GroundStationTableRow | null;
  formData: GroundStationFormData;
  setFormData: React.Dispatch<React.SetStateAction<GroundStationFormData>>;
}

const OperationsPanel: React.FC<OperationsPanelProps> = ({
  onRefresh,
  onExport,
  onRegisterSubmit,
  onEditSubmit,
  onArchiveConfirm,
  onSchedulePassSubmit,
  satellites,
  stations,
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

  // Schedule Pass Modal State
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleData, setScheduleData] = useState<PassScheduleFormData>({
    satelliteId: satellites[0]?.id ?? '',
    stationId: stations[0]?.id ?? '',
    startTime: '14:30',
    durationMinutes: '15',
  });

  const handleFormChange = (field: keyof GroundStationFormData, value: string) => {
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

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSchedulePassSubmit(scheduleData);
    setScheduleModalOpen(false);
  };

  return (
    <section className="gs-section" aria-label={GS_SECTION_TITLES.actions}>
      <div className="gs-section-header">
        <span className="section-icon">
          <Plus size={18} />
        </span>
        <h2>{GS_SECTION_TITLES.actions}</h2>
      </div>

      <GlassCard variant="default">
        <div className="gs-actions-bar">
          <div className="gs-actions-group">
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={() => {
                setFormData(DEFAULT_GS_FORM_DATA);
                setRegisterModalOpen(true);
              }}
            >
              Register Ground Station
            </Button>

            <Button
              variant="secondary"
              icon={<Calendar size={16} />}
              onClick={() => setScheduleModalOpen(true)}
            >
              Schedule Pass
            </Button>

            <Button
              variant="secondary"
              icon={<RefreshCw size={16} />}
              onClick={onRefresh}
            >
              Refresh Network
            </Button>
          </div>

          <div className="gs-actions-group">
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
        </div>
      </GlassCard>

      {/* 1. Register Station Modal */}
      <Modal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        title="Register New Ground Station Node"
        maxWidth="640px"
      >
        <form onSubmit={handleRegister} className="gs-form-grid">
          <div className="gs-form-field">
            <label>Station Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Svalbard Station"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Station Code *</label>
            <input
              type="text"
              required
              placeholder="e.g. SVB-01"
              value={formData.code}
              onChange={(e) => handleFormChange('code', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Organization</label>
            <input
              type="text"
              value={formData.organization}
              onChange={(e) => handleFormChange('organization', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Country</label>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => handleFormChange('country', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>City / Location</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleFormChange('city', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Latitude (°)</label>
            <input
              type="number"
              step="0.0001"
              value={formData.latitude}
              onChange={(e) => handleFormChange('latitude', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Longitude (°)</label>
            <input
              type="number"
              step="0.0001"
              value={formData.longitude}
              onChange={(e) => handleFormChange('longitude', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Altitude (m MSL)</label>
            <input
              type="number"
              value={formData.altitude_m}
              onChange={(e) => handleFormChange('altitude_m', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Antenna Architecture</label>
            <select
              value={formData.antenna_type}
              onChange={(e) => handleFormChange('antenna_type', e.target.value as any)}
            >
              {ANTENNA_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="gs-form-field">
            <label>RF Frequency Band</label>
            <select
              value={formData.frequency_band}
              onChange={(e) => handleFormChange('frequency_band', e.target.value as any)}
            >
              {FREQUENCY_BAND_OPTIONS.filter((f) => f.value !== 'ALL').map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="gs-form-field">
            <label>Max Tracking Range (km)</label>
            <input
              type="number"
              value={formData.max_range_km}
              onChange={(e) => handleFormChange('max_range_km', e.target.value)}
            />
          </div>

          <div className="gs-form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <textarea
              rows={3}
              placeholder="Enter station hardware capabilities or tracking notes..."
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
            <Button variant="secondary" type="button" onClick={() => setRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register Station
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. Edit Station Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Edit Station: ${selectedRow?.name ?? ''}`}
        maxWidth="640px"
      >
        <form onSubmit={handleEdit} className="gs-form-grid">
          <div className="gs-form-field">
            <label>Station Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Organization</label>
            <input
              type="text"
              value={formData.organization}
              onChange={(e) => handleFormChange('organization', e.target.value)}
            />
          </div>

          <div className="gs-form-field">
            <label>Antenna Architecture</label>
            <select
              value={formData.antenna_type}
              onChange={(e) => handleFormChange('antenna_type', e.target.value as any)}
            >
              {ANTENNA_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="gs-form-field">
            <label>Max Tracking Range (km)</label>
            <input
              type="number"
              value={formData.max_range_km}
              onChange={(e) => handleFormChange('max_range_km', e.target.value)}
            />
          </div>

          <div className="gs-form-field" style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
            <Button variant="secondary" type="button" onClick={() => setEditModalOpen(false)}>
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
        title="Confirm Station Archival"
        maxWidth="480px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', margin: 0 }}>
            Are you sure you want to archive <strong>{selectedRow?.name}</strong> (Code: {selectedRow?.code})?
          </p>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-amber)', margin: 0 }}>
            Warning: Archiving will soft-delete the ground station metadata (`deleted_at`).
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
            <Button variant="secondary" onClick={() => setArchiveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleArchive}>
              Archive Station
            </Button>
          </div>
        </div>
      </Modal>

      {/* 4. Schedule Pass Modal */}
      <Modal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Schedule Satellite Communication Pass"
        maxWidth="500px"
      >
        <form onSubmit={handleScheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="gs-form-field">
            <label>Target Satellite</label>
            <select
              value={scheduleData.satelliteId}
              onChange={(e) => setScheduleData((prev) => ({ ...prev, satelliteId: e.target.value }))}
            >
              {satellites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.orbit_type})
                </option>
              ))}
            </select>
          </div>

          <div className="gs-form-field">
            <label>Tracking Ground Station</label>
            <select
              value={scheduleData.stationId}
              onChange={(e) => setScheduleData((prev) => ({ ...prev, stationId: e.target.value }))}
            >
              {stations.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.code})
                </option>
              ))}
            </select>
          </div>

          <div className="gs-form-field">
            <label>Pass Start Time (UTC)</label>
            <input
              type="time"
              value={scheduleData.startTime}
              onChange={(e) => setScheduleData((prev) => ({ ...prev, startTime: e.target.value }))}
            />
          </div>

          <div className="gs-form-field">
            <label>Duration (Minutes)</label>
            <input
              type="number"
              value={scheduleData.durationMinutes}
              onChange={(e) => setScheduleData((prev) => ({ ...prev, durationMinutes: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" type="button" onClick={() => setScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Confirm Pass Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};

export default React.memo(OperationsPanel);
