import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { APP_ROUTES } from '../../config/routes';

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate(APP_ROUTES.LOGIN);
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-slate-50 text-slate-900 font-sans overflow-x-hidden">
      <Header toggleSidebar={handleToggleSidebar} onLogout={handleLogout} />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main className="flex-1 w-full min-w-0 overflow-y-auto p-3 sm:p-4 md:p-6 transition-all duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
