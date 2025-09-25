import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { Menu, LogOut, User, ChevronDown, X } from 'lucide-react';
import CustomDropdown from '../common/CustomDropdown';

const Header = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen } = useAppSelector((state) => state.ui);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const handleToggleSidebar = () => {
    dispatch(toggleSidebar());
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm border-bottom fixed-top">
        <div className="container-fluid">
          <button
            className="btn btn-outline-secondary me-3"
            onClick={handleToggleSidebar}
            type="button"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          
          <Link className="navbar-brand fw-bold text-primary text-decoration-none" to="/dashboard">
            {import.meta.env.VITE_APP_NAME}
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto d-none d-lg-flex">
              <li className="nav-item">
                <Link 
                  className={`nav-link fw-medium ${isActiveRoute('/dashboard') ? 'active' : ''}`}
                  to="/dashboard"
                >
                  Dashboard
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link fw-medium ${isActiveRoute('/posts') ? 'active' : ''}`}
                  to="/posts"
                >
                  Posts
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link fw-medium ${isActiveRoute('/profile') ? 'active' : ''}`}
                  to="/profile"
                >
                  Profile
                </Link>
              </li>
            </ul>

            <ul className="navbar-nav align-items-center">
              <li className="nav-item">
                <CustomDropdown
                  title={
                    <span className="d-flex align-items-center">
                      <User size={16} className="me-1" />
                      {user?.name}
                      <ChevronDown size={14} className="ms-1" />
                    </span>
                  }
                  align="end"
                  variant="link"
                  className="nav-item-dropdown"
                >
                  <Link 
                    className="dropdown-item d-flex align-items-center" 
                    to="/profile"
                    onClick={() => document.querySelector('.dropdown-toggle')?.click()} // Close dropdown on click
                  >
                    <User size={16} className="me-2" />
                    Profile
                  </Link>
                  <hr className="dropdown-divider" />
                  <button 
                    className="dropdown-item d-flex align-items-center text-danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} className="me-2" />
                    Logout
                  </button>
                </CustomDropdown>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div 
          className="sidebar-backdrop d-lg-none"
          onClick={handleToggleSidebar}
        ></div>
      )}

      <style>{`
        .nav-item-dropdown .dropdown-toggle {
          border: none;
          background: transparent;
          color: #6c757d !important;
          text-decoration: none;
          padding: 0.5rem;
          font-weight: normal;
        }
        
        .nav-item-dropdown .dropdown-toggle:hover {
          color: #495057 !important;
          background: transparent;
        }
        
        .nav-item-dropdown .dropdown-menu {
          min-width: 200px;
        }
        
        .nav-item-dropdown .dropdown-item {
          padding: 0.5rem 1rem;
        }
        
        /* Remove default button styles */
        .nav-item-dropdown .btn.dropdown-toggle {
          box-shadow: none !important;
          outline: none !important;
        }
        
        .nav-item-dropdown .btn.dropdown-toggle:focus {
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
};

export default Header;