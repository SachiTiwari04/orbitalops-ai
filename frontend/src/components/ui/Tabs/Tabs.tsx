import React, { useState } from 'react';
import type { TabsProps } from './types';
import './Tabs.css';

/**
 * Tabs
 * 
 * Purpose:
 * Navigation within a view to switch content sections.
 */
export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  defaultActiveId,
  onChange,
  className = '',
}) => {
  const [internalActiveId, setInternalActiveId] = useState(defaultActiveId || items[0]?.id);
  
  const currentId = activeId !== undefined ? activeId : internalActiveId;

  const handleTabClick = (id: string) => {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    if (onChange) {
      onChange(id);
    }
  };

  const activeContent = items.find(item => item.id === currentId)?.content;

  return (
    <div className={`tabs-container ${className}`}>
      <div className="tabs-list" role="tablist">
        {items.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={currentId === item.id}
            aria-controls={`tabpanel-${item.id}`}
            id={`tab-${item.id}`}
            className={`tab-button ${currentId === item.id ? 'active' : ''}`}
            onClick={() => handleTabClick(item.id)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
      <div 
        className="tab-content" 
        role="tabpanel" 
        id={`tabpanel-${currentId}`}
        aria-labelledby={`tab-${currentId}`}
      >
        {activeContent}
      </div>
    </div>
  );
};

export default React.memo(Tabs);
