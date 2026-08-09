import React, { useState, useMemo } from 'react';
import { Bell, Check, ShieldCheck } from 'lucide-react';
import { GlassCard, EmptyState, Button, StatusBadge } from '@/components/ui';
import { useAlerts } from '@/contexts/AlertContext';
import { FLEET_SECTION_TITLES } from '../constants';
import type { StatusType } from '@/components/ui/StatusBadge/types';

function alertSeverityToStatus(sev: string): StatusType {
  switch (sev) {
    case 'CRITICAL': return 'CRITICAL';
    case 'WARNING': return 'WARNING';
    case 'SUCCESS': return 'SUCCESS';
    default: return 'INFO';
  }
}

const RecentAlerts: React.FC = () => {
  const { alerts, acknowledgeAlert } = useAlerts();
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alt) => {
      if (alt.resolved) return false;
      if (severityFilter === 'ALL') return true;
      return alt.severity === severityFilter;
    });
  }, [alerts, severityFilter]);

  return (
    <section className="fleet-section" aria-label={FLEET_SECTION_TITLES.alerts}>
      <div className="fleet-section-header">
        <span className="section-icon">
          <Bell size={18} />
        </span>
        <h2>{FLEET_SECTION_TITLES.alerts}</h2>
      </div>

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const).map((sev) => (
          <Button
            key={sev}
            variant={severityFilter === sev ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSeverityFilter(sev)}
          >
            {sev}
          </Button>
        ))}
      </div>

      {filteredAlerts.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck size={40} style={{ color: 'var(--color-accent-green)' }} />}
          title="No Active Fleet Alerts"
          description="All telemetry feeds and subsystem evaluations are nominal."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {filteredAlerts.map((alt) => (
            <GlassCard key={alt.id} variant={alt.severity === 'CRITICAL' ? 'critical' : 'default'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <StatusBadge status={alertSeverityToStatus(alt.severity)} />
                    <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-accent-blue)' }}>
                      [{alt.category}] {alt.source}
                    </span>
                    <span style={{ fontSize: '10px', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>
                      {new Date(alt.timestamp).toLocaleTimeString([], { hour12: false })}
                    </span>
                  </div>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', margin: '4px 0 0 0' }}>
                    {alt.message}
                  </p>
                </div>

                {!alt.acknowledged && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Check size={14} />}
                    onClick={() => acknowledgeAlert(alt.id)}
                  >
                    Acknowledge
                  </Button>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </section>
  );
};

export default React.memo(RecentAlerts);
