import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { DrawerProps } from './types';
import './Drawer.css';

/**
 * Drawer
 * 
 * Purpose:
 * Slide-out panel for supplementary actions (e.g., AI Assistant).
 */
export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  position = 'right',
  width = '400px',
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Auto-focus close button when opened
  useEffect(() => {
    if (isOpen) {
      // Delay to allow the transition to start before focusing
      const timer = setTimeout(() => closeButtonRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className={`drawer-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} aria-hidden={!isOpen}>
      <div 
        className={`drawer-content position-${position}`}
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="drawer-header">
          <h2 className="drawer-title">{title}</h2>
          <button ref={closeButtonRef} className="drawer-close" onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </div>
        <div className="drawer-body">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default React.memo(Drawer);
