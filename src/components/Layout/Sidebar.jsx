import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../hooks/reduxHooks';
import { 
  Home, 
  FileText, 
  User, 
  Settings 
} from 'lucide-react';

const Sidebar = () => {
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/posts', icon: FileText, label: 'Posts' },
    { path: '/profile', icon: User, label: 'Profile' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div 
        className={`sidebar bg-white border-end vh-100 position-fixed start-0 top-0 d-none d-lg-block ${
          sidebarOpen ? '' : 'sidebar-collapsed'
        }`}
        style={{ 
          width: '250px', 
          zIndex: 1000,
          top: '64px', // Header height
          height: 'calc(100vh - 64px)',
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease'
        }}
      >
        <nav className="nav flex-column p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActiveRoute(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link d-flex align-items-center py-3 px-3 rounded mb-1 text-decoration-none ${
                  isActive 
                    ? 'active bg-primary text-white' 
                    : 'text-dark hover-bg-light'
                }`}
              >
                <Icon size={18} className="me-3" />
                <span className="fw-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Sidebar */}
      <div 
        className={`sidebar bg-white border-end vh-100 position-fixed start-0 top-0 d-lg-none ${
          sidebarOpen ? 'show' : ''
        }`}
        style={{ 
          width: '250px', 
          zIndex: 1001,
          top: '64px', // Header height
          height: 'calc(100vh - 64px)',
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease'
        }}
      >
        <nav className="nav flex-column p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActiveRoute(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link d-flex align-items-center py-3 px-3 rounded mb-1 text-decoration-none ${
                  isActive 
                    ? 'active bg-primary text-white' 
                    : 'text-dark hover-bg-light'
                }`}
                onClick={() => dispatch(toggleSidebar())} // Close sidebar on mobile when link is clicked
              >
                <Icon size={18} className="me-3" />
                <span className="fw-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;