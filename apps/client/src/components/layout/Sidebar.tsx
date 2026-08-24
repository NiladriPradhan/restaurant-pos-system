import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Utensils,
  FolderTree,
  Users,
  Boxes,
  BarChart3,
  Settings,
  UserCog,
} from 'lucide-react';
import { APP_ROUTES } from '../../config/routes';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  allowedRoles?: string[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { user } = useAuth();
  const currentRole = (user?.role || 'admin').toLowerCase();

  const allNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      path: APP_ROUTES.DASHBOARD,
      icon: <LayoutDashboard className="w-5 h-5" />,
      allowedRoles: ['admin', 'manager', 'cashier', 'kitchen', 'waiter'],
    },
    {
      label: 'POS Screen',
      path: APP_ROUTES.POS,
      icon: <ShoppingCart className="w-5 h-5" />,
      allowedRoles: ['admin', 'cashier', 'waiter'],
    },
    {
      label: 'Orders',
      path: APP_ROUTES.ORDERS,
      icon: <Receipt className="w-5 h-5" />,
      allowedRoles: ['admin', 'manager', 'cashier', 'kitchen', 'waiter'],
    },
    {
      label: 'Kitchen Display',
      path: APP_ROUTES.KITCHEN,
      icon: <Utensils className="w-5 h-5 text-amber-400" />,
      allowedRoles: ['admin', 'manager', 'kitchen'],
    },
    {
      label: 'Menu Items',
      path: APP_ROUTES.MENU,
      icon: <Utensils className="w-5 h-5" />,
      allowedRoles: ['admin', 'manager'],
    },
    {
      label: 'Categories',
      path: APP_ROUTES.CATEGORIES,
      icon: <FolderTree className="w-5 h-5" />,
      allowedRoles: ['admin'],
    },
    {
      label: 'Customers',
      path: APP_ROUTES.CUSTOMERS,
      icon: <Users className="w-5 h-5" />,
      allowedRoles: ['admin', 'cashier', 'waiter'],
    },
    {
      label: 'Inventory',
      path: APP_ROUTES.INVENTORY,
      icon: <Boxes className="w-5 h-5" />,
      allowedRoles: ['admin'],
    },
    {
      label: 'Reports',
      path: APP_ROUTES.REPORTS,
      icon: <BarChart3 className="w-5 h-5" />,
      allowedRoles: ['admin', 'manager', 'cashier', 'kitchen', 'waiter'],
    },
    {
      label: 'Settings',
      path: APP_ROUTES.SETTINGS,
      icon: <Settings className="w-5 h-5" />,
      allowedRoles: ['admin'],
    },
    {
      label: 'User & Roles',
      path: APP_ROUTES.USERS,
      icon: <UserCog className="w-5 h-5" />,
      allowedRoles: ['admin'],
    },
  ];

  // Filter items according to active user role
  const navItems = allNavItems.filter(
    (item) => !item.allowedRoles || item.allowedRoles.includes(currentRole)
  );

  const desktopWidth = collapsed ? 'md:w-20' : 'md:w-64';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-35 md:hidden"
        />
      )}

      <aside
        className={`bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] flex flex-col border-r border-slate-800 shrink-0 transition-all duration-300 z-40 ${desktopWidth} ${
          mobileOpen
            ? 'fixed inset-y-0 left-0 w-64 shadow-2xl translate-x-0'
            : 'fixed inset-y-0 left-0 w-64 -translate-x-full md:translate-x-0 md:static'
        }`}
      >
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === APP_ROUTES.DASHBOARD}
              onClick={() => onCloseMobile?.()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                } ${collapsed ? 'md:justify-center md:px-2' : ''}`
              }
            >
              <span className="shrink-0">{item.icon}</span>
              <span className={`truncate ${collapsed ? 'md:hidden' : ''}`}>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer Branding inside sidebar */}
        <div className={`p-4 border-t border-slate-800 text-center text-xs text-slate-500 ${collapsed ? 'md:hidden' : ''}`}>
          Restaurant POS v1.0
        </div>
      </aside>
    </>
  );
};
