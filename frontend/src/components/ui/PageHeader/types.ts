import React from 'react';
import type { StatusType } from '../StatusBadge/types';

export interface PageHeaderProps {
  /** Main title of the workspace */
  title: string;
  /** Subtitle or description */
  subtitle?: string;
  /** Overall workspace status */
  status?: StatusType;
  /** Optional action buttons (rendered on the right) */
  actions?: React.ReactNode;
  /** Optional custom CSS class */
  className?: string;
}
