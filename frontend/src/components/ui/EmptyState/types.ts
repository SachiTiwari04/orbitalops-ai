import React from 'react';

export interface EmptyStateProps {
  /** Icon to display (lucide-react) */
  icon?: React.ReactNode;
  /** Main heading */
  title: string;
  /** Explanatory description */
  description?: string;
  /** Primary call to action */
  primaryAction?: React.ReactNode;
  /** Secondary call to action */
  secondaryAction?: React.ReactNode;
  /** Optional custom CSS class */
  className?: string;
}
