export interface SkeletonProps {
  /** Width of the skeleton (e.g. '100%', '200px') */
  width?: string | number;
  /** Height of the skeleton */
  height?: string | number;
  /** Border radius */
  borderRadius?: string | number;
  /** Optional custom CSS class */
  className?: string;
}

export interface LoadingStateProps {
  /** Optional message to display */
  message?: string;
  /** Optional custom CSS class */
  className?: string;
}

export interface WorkspaceLoaderProps {
  /** Optional message to display */
  message?: string;
}
