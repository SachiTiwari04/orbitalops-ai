import React from 'react';
import './PanelHeader.css';

interface PanelHeaderProps {
  title: string;
  /** Optional action element (button, icon, etc.) */
  action?: React.ReactNode;
  /** Optional icon element */
  icon?: React.ReactNode;
}

const PanelHeader: React.FC<PanelHeaderProps> = ({ title, action, icon }) => {
  return (
    <div className="panel-header">
      <div className="panel-header-top">
        <div className="panel-header-left">
          {icon && <span className="panel-header-icon">{icon}</span>}
          <h2 className="panel-header-title">{title}</h2>
        </div>
        {action && <div className="panel-header-action">{action}</div>}
      </div>
      <div className="panel-header-divider" />
    </div>
  );
};

export default React.memo(PanelHeader);
