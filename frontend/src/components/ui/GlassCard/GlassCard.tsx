import React from 'react';
import type { GlassCardProps } from './types';
import { StatusBadge } from '../StatusBadge';
import './GlassCard.css';

/**
 * GlassCard
 * 
 * Purpose:
 * Reusable aerospace glass container.
 * 
 * Used by:
 * Dashboard, Telemetry, Analytics, and composes MetricCard.
 * 
 * Variants:
 * default, metric, interactive, outlined, critical
 * 
 * Future:
 * Storybook compatibility
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  title,
  subtitle,
  children,
  className = '',
  variant = 'default',
  status,
  loading = false,
  header,
  footer,
  id,
  style,
  onClick,
}) => {
  return (
    <div
      id={id}
      className={`glass-card-component variant-${variant} ${className} ${onClick ? 'interactive' : ''} ${loading ? 'loading' : ''}`}
      role="region"
      aria-label={title || 'Glass Card'}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
    >
      {/* Header Section */}
      {(header || title || subtitle || status) && (
        <div className="glass-card-header">
          {header ? (
            header
          ) : (
            <>
              <div className="glass-card-title-group">
                {title && <h3 className="glass-card-title">{title}</h3>}
                {subtitle && <span className="glass-card-subtitle">{subtitle}</span>}
              </div>
              {status && <StatusBadge status={status} size="sm" />}
            </>
          )}
        </div>
      )}

      {/* Body Section */}
      <div className="glass-card-body">
        {loading ? (
          <div className="glass-card-skeleton" aria-busy="true">Loading...</div>
        ) : (
          children
        )}
      </div>

      {/* Footer Section */}
      {footer && (
        <div className="glass-card-footer">
          {footer}
        </div>
      )}
    </div>
  );
};

export default React.memo(GlassCard);
