import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { GlassCard, Button, StatusBadge } from '@/components/ui';
import type { RecoveryStep } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface RecoveryPlannerProps {
  recoverySteps: RecoveryStep[];
  appliedStepIds: string[];
  onToggleStep: (stepId: string) => void;
  onExecuteRecovery: () => void;
}

const RecoveryPlanner: React.FC<RecoveryPlannerProps> = ({
  recoverySteps,
  appliedStepIds,
  onToggleStep,
  onExecuteRecovery,
}) => {
  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.recovery}>
      <div className="sim-section-header">
        <span className="section-icon">
          <ShieldCheck size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.recovery}</h2>
      </div>

      <GlassCard variant="interactive">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--color-accent-blue)' }}>
                Standard Operating Procedure (SOP) Contingency Actions
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', margin: 'var(--space-1) 0 0 0' }}>
                Select operator recovery actions to simulate post-contingency health restoration
              </p>
            </div>

            <Button
              variant="primary"
              icon={<CheckCircle2 size={16} />}
              onClick={onExecuteRecovery}
            >
              Re-Simulate Post-Recovery Trajectory
            </Button>
          </div>

          <div className="sim-sop-list">
            {recoverySteps.map((step) => {
              const isApplied = appliedStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  className={`sim-sop-item ${isApplied ? 'applied' : ''}`}
                  onClick={() => onToggleStep(step.id)}
                >
                  <input
                    type="checkbox"
                    className="sim-sop-checkbox"
                    checked={isApplied}
                    onChange={() => onToggleStep(step.id)}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)' }}>
                        {step.title}
                      </span>
                      <StatusBadge
                        status={isApplied ? 'ONLINE' : 'INFO'}
                        label={isApplied ? 'ACTION APPLIED' : 'PENDING'}
                        size="sm"
                      />
                    </div>

                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                      {step.description}
                    </span>

                    <div style={{ display: 'flex', gap: 'var(--space-4)', fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: 'var(--space-1)', fontFamily: 'var(--font-family-mono)' }}>
                      <span>Power Impact: <strong style={{ color: step.powerDeltaW < 0 ? 'var(--color-accent-green)' : 'var(--color-accent-amber)' }}>{step.powerDeltaW > 0 ? `+${step.powerDeltaW}W` : `${step.powerDeltaW}W`}</strong></span>
                      <span>Thermal Delta: <strong style={{ color: 'var(--color-accent-blue)' }}>{step.thermalDeltaC}°C</strong></span>
                      <span>Success Boost: <strong style={{ color: 'var(--color-accent-green)' }}>+{step.recoveryProbabilityBoost}%</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </GlassCard>
    </section>
  );
};

export default React.memo(RecoveryPlanner);
