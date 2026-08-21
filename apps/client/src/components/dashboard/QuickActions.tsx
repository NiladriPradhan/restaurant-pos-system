import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Receipt, Utensils, Users, BarChart3, Zap, ChefHat } from 'lucide-react';
import { APP_ROUTES } from '../../config/routes';

interface QuickActionsProps {
  userRole: string;
}

interface ActionItem {
  label: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  allowedRoles: string[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({ userRole }) => {
  const navigate = useNavigate();
  const role = userRole.toLowerCase();

  const allActions: ActionItem[] = [
    {
      label: 'New Order (POS)',
      description: 'Create & process customer bill',
      path: APP_ROUTES.POS,
      icon: <ShoppingCart className="w-5 h-5" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      borderColor: 'border-blue-200',
      allowedRoles: ['admin', 'manager', 'cashier', 'waiter'],
    },
    {
      label: 'Kitchen Orders Queue',
      description: 'Monitor & update order status',
      path: APP_ROUTES.ORDERS,
      icon: <ChefHat className="w-5 h-5" />,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 hover:bg-amber-100',
      borderColor: 'border-amber-200',
      allowedRoles: ['kitchen'],
    },
    {
      label: 'Active Orders Queue',
      description: 'Track table orders & delivery',
      path: APP_ROUTES.ORDERS,
      icon: <Receipt className="w-5 h-5" />,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 hover:bg-indigo-100',
      borderColor: 'border-indigo-200',
      allowedRoles: ['waiter'],
    },
    {
      label: 'View Orders',
      description: 'Search & reprint receipts',
      path: APP_ROUTES.ORDERS,
      icon: <Receipt className="w-5 h-5" />,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50 hover:bg-emerald-100',
      borderColor: 'border-emerald-200',
      allowedRoles: ['admin', 'manager', 'cashier'],
    },
    {
      label: 'Manage Menu',
      description: 'Update items & pricing',
      path: APP_ROUTES.MENU,
      icon: <Utensils className="w-5 h-5" />,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 hover:bg-amber-100',
      borderColor: 'border-amber-200',
      allowedRoles: ['admin'],
    },
    {
      label: 'Manage Users',
      description: 'Staff roles & permissions',
      path: APP_ROUTES.USERS,
      icon: <Users className="w-5 h-5" />,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      borderColor: 'border-purple-200',
      allowedRoles: ['admin'],
    },
    {
      label: 'View Reports',
      description: 'Financial & operational analytics',
      path: APP_ROUTES.REPORTS,
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50 hover:bg-teal-100',
      borderColor: 'border-teal-200',
      allowedRoles: ['admin', 'manager'],
    },
  ];

  const actions = allActions.filter((a) => a.allowedRoles.includes(role));

  if (actions.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          Quick Actions
        </h2>
        <span className="text-xs text-slate-400 font-medium">Role Shortcuts</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => navigate(action.path)}
            className={`p-4 rounded-xl border ${action.borderColor} ${action.bgColor} transition-all text-left flex items-start gap-3.5 group cursor-pointer shadow-2xs hover:shadow-xs`}
          >
            <div className={`p-2.5 bg-white rounded-xl shadow-2xs ${action.color} group-hover:scale-105 transition-transform`}>
              {action.icon}
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                {action.label}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
                {action.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
