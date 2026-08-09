import React, { useMemo } from 'react';
import { Bell } from 'lucide-react';
import { AlertBanner, EmptyState } from '@/components/ui';
import { useAlerts } from '@/contexts/AlertContext';
import type { AlertVariant } from '@/components/ui/AlertBanner/types';
import type { AlertSeverity } from '@/contexts/AlertContext';
import { SECTION_TITLES, PLACEHOLDER_TEXT } from '../constants';

/**
 * ActiveAlerts
 *
 * "What requires my attention right now?"
 * Renders unresolved alerts from AlertContext using AlertBanner.
 * No duplicated alert logic — purely presentational.
 */

const SEVERITY_TO_VARIANT: Record<AlertSeverity, AlertVariant> = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  CRITICAL: 'critical',
};

const ActiveAlerts: React.FC = () => {
  const { alerts, acknowledgeAlert, resolveAlert } = useAlerts();

  const unresolvedAlerts = useMemo(
    () => alerts.filter((a) => !a.resolved).slice(0, 10),
    [alerts]
  );

  if (unresolvedAlerts.length === 0) {
    return (
      <section
        className="telemetry-section"
        aria-label={SECTION_TITLES.activeAlerts}
      >
        <div className="telemetry-section-header">
          <span className="section-icon">
            <Bell size={18} />
          </span>
          <h2>{SECTION_TITLES.activeAlerts}</h2>
        </div>
        <EmptyState
          icon={<Bell size={32} />}
          title={PLACEHOLDER_TEXT.noAlerts}
          description="All subsystems reporting nominal status."
        />
      </section>
    );
  }

  return (
    <section
      className="telemetry-section"
      aria-label={SECTION_TITLES.activeAlerts}
    >
      <div className="telemetry-section-header">
        <span className="section-icon">
          <Bell size={18} />
        </span>
        <h2>{SECTION_TITLES.activeAlerts}</h2>
      </div>
      <div className="active-alerts-list" role="log" aria-live="polite">
        {unresolvedAlerts.map((alert) => (
          <AlertBanner
            key={alert.id}
            title={`[${alert.category}] ${alert.source}`}
            description={alert.message}
            variant={SEVERITY_TO_VARIANT[alert.severity]}
            dismissible={!alert.acknowledged}
            onDismiss={() => {
              if (!alert.acknowledged) {
                acknowledgeAlert(alert.id);
              } else {
                resolveAlert(alert.id);
              }
            }}
          />
        ))}
      </div>
    </section>
  );
};

export default React.memo(ActiveAlerts);
