import React from 'react';
import type { PageHeaderProps } from './types';
import { StatusBadge } from '../StatusBadge';
import './PageHeader.css';

/**
 * PageHeader
 * 
 * Purpose:
 * Standardized header for workspaces.
 * 
 * Used by:
 * All pages in src/pages
 * 
 * Future:
 * Search, Filters, Breadcrumbs
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  status,
  actions,
  className = '',
}) => {
  return (
    <header className={`page-header ${className}`}>
      <div className="page-header-content">
        <div className="page-header-title-row">
          <h1 className="page-header-title">{title}</h1>
          {status && <StatusBadge status={status} />}
        </div>
        {subtitle && (
          <p className="page-header-subtitle">{subtitle}</p>
        )}
      </div>
      
      {actions && (
        <div className="page-header-actions">
          {actions}
        </div>
      )}
    </header>
  );
};

export default React.memo(PageHeader);
