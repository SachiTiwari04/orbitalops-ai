import type { TimelineSeverityMap, PriorityLevel } from '../types';

export const TIMELINE_SEVERITY_MAP: TimelineSeverityMap = {
  info: { status: 'INFO', variant: 'info' },
  success: { status: 'SUCCESS', variant: 'success' },
  warning: { status: 'WARNING', variant: 'warning' },
  critical: { status: 'CRITICAL', variant: 'critical' },
} as const;

export const DEFAULT_OPERATOR_REVIEW_INTERVALS: Record<PriorityLevel, number> = {
  ROUTINE: 1800,    // 30 min
  ADVISORY: 900,    // 15 min
  CAUTION: 300,     // 5 min
  WARNING: 120,     // 2 min
  CRITICAL: 30,     // 30 sec
} as const;
