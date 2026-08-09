import React from 'react';
import { Info, AlertTriangle, XCircle, CheckCircle, X } from 'lucide-react';
import type { AlertBannerProps, AlertVariant } from './types';
import './AlertBanner.css';

const variantIcons: Record<AlertVariant, React.ElementType<any>> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  critical: AlertTriangle,
  error: XCircle,
};

/**
 * AlertBanner
 * 
 * Purpose:
 * Contextual feedback messages for user actions or system states.
 */
export const AlertBanner: React.FC<AlertBannerProps> = ({
  title,
  description,
  variant = 'info',
  actions,
  dismissible = false,
  onDismiss,
  className = '',
}) => {
  const Icon: any = variantIcons[variant];

  return (
    <div className={`alert-banner variant-${variant} ${className}`} role="alert">
      <div className="alert-banner-icon">
        <Icon size={18} />
      </div>
      <div className="alert-banner-content">
        <h4 className="alert-banner-title">{title}</h4>
        {description && <p className="alert-banner-description">{description}</p>}
        {actions && <div className="alert-banner-actions">{actions}</div>}
      </div>
      {dismissible && (
        <button 
          className="alert-banner-dismiss" 
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default React.memo(AlertBanner);
