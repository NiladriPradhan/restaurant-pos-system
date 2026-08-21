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
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  allowedRoles?: string[];
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed = false }) => {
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

  const sidebarWidth = collapsed ? 'w-20' : 'w-64';

  return (
    <aside
      className={`bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] ${sidebarWidth} transition-all duration-300 flex flex-col border-r border-slate-800 shrink-0`}
    >
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === APP_ROUTES.DASHBOARD}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer Branding inside sidebar */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
          Restaurant POS v1.0
        </div>
      )}
    </aside>
  );
};
