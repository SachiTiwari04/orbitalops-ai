import React from 'react';

export interface DrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback to close the drawer */
  onClose: () => void;
  /** Drawer title */
  title: string;
  /** Drawer content */
  children: React.ReactNode;
  /** Position of the drawer */
  position?: 'left' | 'right';
  /** Custom width */
  width?: string;
}
