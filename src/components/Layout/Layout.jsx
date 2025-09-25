import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector } from '../../hooks/reduxHooks';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
  const { sidebarOpen } = useAppSelector((state) => state.ui);

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className={`flex-grow-1 transition-all ${sidebarOpen ? 'ms-lg-250' : 'ms-0'}`}>
          <div className="p-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;