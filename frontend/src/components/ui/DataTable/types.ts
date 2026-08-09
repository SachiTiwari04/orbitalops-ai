import React from 'react';

export interface Column<T> {
  key: Extract<keyof T, string>;
  header: React.ReactNode;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  loading?: boolean;
  emptyState?: React.ReactNode;
  className?: string;
}
