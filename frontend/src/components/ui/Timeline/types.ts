import React from 'react';
import type { StatusType } from '../StatusBadge/types';

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description?: string;
  status?: StatusType;
  icon?: React.ReactNode;
}

export interface TimelineProps {
  events: TimelineEvent[];
  className?: string;
}
