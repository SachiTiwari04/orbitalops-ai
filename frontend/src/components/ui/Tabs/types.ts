import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

export interface TabsProps {
  /** Array of tab items */
  items: TabItem[];
  /** Currently active tab id (controlled) */
  activeId?: string;
  /** Default active tab id (uncontrolled) */
  defaultActiveId?: string;
  /** Callback when tab changes */
  onChange?: (id: string) => void;
  /** Optional custom CSS class */
  className?: string;
}
