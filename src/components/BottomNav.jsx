import { NavLink, useLocation } from 'react-router-dom';
import './BottomNav.css';

const tabs = [
  { to: '/', icon: '📝', label: 'Registro' },
  { to: '/history', icon: '📊', label: 'Histórico' },
  { to: '/trackers', icon: '✅', label: 'Trackers' },
  { to: '/settings', icon: '⚙️', label: 'Config' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" id="bottom-nav">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `bottom-nav-item ${isActive ? 'bottom-nav-item--active' : ''}`
          }
        >
          <span className="bottom-nav-icon">{tab.icon}</span>
          <span className="bottom-nav-label">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
