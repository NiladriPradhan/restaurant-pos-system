import React, { useState, useEffect } from 'react';
import { LogOut, User, Clock, Menu, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  toggleSidebar: () => void;
  restaurantName?: string;
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  toggleSidebar,
  restaurantName = 'Restaurant POS',
  userName,
  userRole,
  onLogout,
}) => {
  const { user, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>('');

  const displayUserName = userName || user?.fullName || 'User';
  const displayUserRole = userRole || user?.role || 'Staff';

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      logout();
    }
  };

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-3 sm:px-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left side: Sidebar Toggle & Restaurant Branding */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleSidebar}
          aria-label="Toggle navigation menu"
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          title="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            POS
          </div>
          <span className="font-bold text-gray-800 text-base sm:text-lg tracking-tight hidden sm:inline">
            {restaurantName}
          </span>
        </div>
      </div>

      {/* Middle: Live Clock */}
      <div className="hidden md:flex items-center gap-2 text-sm text-gray-600 font-mono bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100">
        <Clock className="w-4 h-4 text-blue-600" />
        <span>{currentTime}</span>
      </div>

      {/* Right side: Notifications, Profile, & Logout */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        <button
          aria-label="View notifications"
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg relative transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Info Badge */}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-xs border border-blue-200">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-gray-800 leading-none">{displayUserName}</p>
            <p className="text-[10px] text-gray-500 uppercase mt-0.5">{displayUserRole}</p>
          </div>
        </div>

        {/* Logout Action */}
        <button
          onClick={handleLogout}
          aria-label="Logout of system"
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-0.5"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
