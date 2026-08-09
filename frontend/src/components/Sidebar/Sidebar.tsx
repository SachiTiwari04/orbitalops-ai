import React from 'react';
import {
  LayoutDashboard,
  Satellite,
  Radio,
  Box,
  Globe2,
  BarChart3,
  FlaskConical,
  Settings,
  ChevronLeft,
  ChevronRight,
  Circle,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';
import './Sidebar.css';

// ---------------------------------------------------------------------------
// Navigation items
// ---------------------------------------------------------------------------

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/' },
  { id: 'satellites', label: 'Satellites', icon: <Satellite size={18} />, path: '/satellites' },
  { id: 'telemetry', label: 'Telemetry', icon: <Radio size={18} />, path: '/telemetry' },
  { id: 'digital-twin', label: 'Digital Twin', icon: <Box size={18} />, path: '/digital-twin' },
  { id: 'ground-stations', label: 'Ground Stations', icon: <Globe2 size={18} />, path: '/ground-stations' },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} />, path: '/analytics' },
  { id: 'simulation', label: 'Simulation', icon: <FlaskConical size={18} />, path: '/simulation' },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} />, path: '/settings' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = useTheme();

  return (
    <aside
      className={`sidebar glass-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}
      role="navigation"
      aria-label="Main Navigation"
    >
      <nav className="sidebar-nav">
        <ul className="sidebar-nav-list" role="menubar">
          {NAV_ITEMS.map((item) => (
            <li key={item.id} role="none">
              <NavLink
                to={item.path}
                role="menuitem"
                className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                title={sidebarCollapsed ? item.label : undefined}
                id={`nav-${item.id}`}
                end={item.path === '/'} // Ensures '/' only matches exact path
              >
                {({ isActive }) => (
                  <>
                    <span className="nav-icon">{item.icon}</span>
                    <span className="nav-label">{item.label}</span>
                    {isActive && <span className="nav-active-indicator" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <div className="sidebar-system-status">
          <Circle size={8} className="system-status-dot" />
          <span className="system-status-text">Systems Operational</span>
        </div>

        <div className="sidebar-version">
          <span>v0.7.0</span>
        </div>

        <button
          className="sidebar-collapse-btn"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          id="sidebar-collapse-btn"
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  );
};

export default React.memo(Sidebar);
