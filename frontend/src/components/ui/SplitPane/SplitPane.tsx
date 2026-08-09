import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { SplitPaneProps } from './types';
import './SplitPane.css';

/**
 * SplitPane
 * 
 * Purpose:
 * Resizable split views for complex layouts like Digital Twin.
 */
export const SplitPane: React.FC<SplitPaneProps> = ({
  panelA,
  panelB,
  direction = 'horizontal',
  initialSizeA = '50%',
  minSizeA = '200px',
  minSizeB = '200px',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sizeA, setSizeA] = useState<string>(initialSizeA);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();

      if (direction === 'horizontal') {
        const newWidth = e.clientX - containerRect.left;
        setSizeA(`${newWidth}px`);
      } else {
        const newHeight = e.clientY - containerRect.top;
        setSizeA(`${newHeight}px`);
      }
    },
    [isResizing, direction]
  );

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const styleA: React.CSSProperties = {
    [direction === 'horizontal' ? 'width' : 'height']: sizeA,
    [direction === 'horizontal' ? 'minWidth' : 'minHeight']: minSizeA,
  };

  const styleB: React.CSSProperties = {
    flex: 1,
    [direction === 'horizontal' ? 'minWidth' : 'minHeight']: minSizeB,
  };

  return (
    <div 
      ref={containerRef} 
      className={`split-pane-container direction-${direction} ${className}`}
      style={{ cursor: isResizing ? (direction === 'horizontal' ? 'col-resize' : 'row-resize') : 'auto' }}
    >
      <div className="split-pane-panel" style={styleA}>
        {panelA}
      </div>
      <div className="split-pane-resizer" onMouseDown={startResizing} />
      <div className="split-pane-panel" style={styleB}>
        {panelB}
      </div>
    </div>
  );
};

export default React.memo(SplitPane);
