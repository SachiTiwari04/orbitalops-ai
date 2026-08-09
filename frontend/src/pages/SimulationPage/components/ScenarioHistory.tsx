import React, { useMemo } from 'react';
import { History, Play } from 'lucide-react';
import { DataTable, StatusBadge, Button } from '@/components/ui';
import type { Column } from '@/components/ui/DataTable/types';
import type { ScenarioHistoryItem } from '../types';
import { SIMULATION_SECTION_TITLES } from '../constants';

interface ScenarioHistoryProps {
  history: ScenarioHistoryItem[];
  onLoadScenario: (item: ScenarioHistoryItem) => void;
}

const ScenarioHistory: React.FC<ScenarioHistoryProps> = ({
  history,
  onLoadScenario,
}) => {
  const columns: Array<Column<ScenarioHistoryItem>> = useMemo(
    () => [
      {
        key: 'presetName',
        header: 'Scenario Preset',
        render: (row) => (
          <div>
            <div style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)' }}>
              {row.presetName}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-family-mono)' }}>
              {row.dateExecuted}
            </div>
          </div>
        ),
      },
      {
        key: 'parametersSummary',
        header: 'Parameters Summary',
        render: (row) => (
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            {row.parametersSummary}
          </span>
        ),
      },
      {
        key: 'healthImpact',
        header: 'Health Impact',
        render: (row) => (
          <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-accent-amber)' }}>
            {row.healthImpact}
          </span>
        ),
      },
      {
        key: 'recoveryStatus',
        header: 'Recovery Status',
        render: (row) => <StatusBadge status={row.recoveryStatus} size="sm" />,
      },
      {
        key: 'id',
        header: 'Action',
        render: (row) => (
          <Button
            variant="ghost"
            size="sm"
            icon={<Play size={14} />}
            onClick={() => onLoadScenario(row)}
          >
            Load Scenario
          </Button>
        ),
      },
    ],
    [onLoadScenario]
  );

  return (
    <section className="sim-section" aria-label={SIMULATION_SECTION_TITLES.history}>
      <div className="sim-section-header">
        <span className="section-icon">
          <History size={18} />
        </span>
        <h2>{SIMULATION_SECTION_TITLES.history}</h2>
      </div>

      <DataTable
        data={history}
        columns={columns}
        keyExtractor={(row) => row.id}
        emptyState="No custom scenarios saved in history yet."
      />
    </section>
  );
};

export default React.memo(ScenarioHistory);
