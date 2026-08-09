export type StatusType = 
  | 'ONLINE' 
  | 'OFFLINE' 
  | 'WARNING' 
  | 'CRITICAL' 
  | 'DEMO MODE' 
  | 'CONNECTING' 
  | 'RECONNECTING' 
  | 'SUCCESS' 
  | 'ERROR' 
  | 'INFO'
  // Support legacy types during migration
  | 'nominal' 
  | 'warning' 
  | 'critical' 
  | 'info' 
  | 'offline';

export interface StatusBadgeProps {
  /** The status to display */
  status: StatusType;
  /** Optional label override. If not provided, formats the status string */
  label?: string;
  /** Whether to show a pulsing animation dot */
  pulse?: boolean;
  /** Size of the badge */
  size?: 'sm' | 'md' | 'lg';
  /** Additional CSS class */
  className?: string;
}
