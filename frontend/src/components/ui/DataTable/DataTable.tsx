import React from 'react';
import type { DataTableProps } from './types';
import { Skeleton } from '../Loading';
import './DataTable.css';

/**
 * DataTable
 * 
 * Purpose:
 * Core table component for structured lists.
 * 
 * Future:
 * Sorting, pagination, filters
 */
export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  loading = false,
  emptyState,
  className = '',
}: DataTableProps<T>) {
  return (
    <div className={`data-table-container ${className}`}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <tr key={`loading-${i}`}>
                {columns.map((col) => (
                  <td key={col.key}>
                    <Skeleton height="20px" width="100%" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: 'var(--space-8)' }}>
                {emptyState || 'No data available'}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr key={keyExtractor(row)}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
