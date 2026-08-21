import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { ProtectedRoute } from '../components/common/ProtectedRoute';

// Fast-path core screens
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { POSPage } from '../pages/POSPage';
import { OrdersPage } from '../pages/OrdersPage';
import { KitchenPage } from '../pages/KitchenPage';
import { MenuPage } from '../pages/MenuPage';
import { CategoriesPage } from '../pages/CategoriesPage';
import { CustomersPage } from '../pages/CustomersPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { APP_ROUTES } from '../config/routes';

// Lazy-loaded heavy modules
const InventoryPage = lazy(() => import('../pages/InventoryPage').then(m => ({ default: m.InventoryPage })));
const ReportsPage = lazy(() => import('../pages/ReportsPage').then(m => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import('../pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const UsersPage = lazy(() => import('../pages/UsersPage').then(m => ({ default: m.UsersPage })));

const PageLoader = () => (
  <div className="flex h-64 w-full items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
  </div>
);

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  // ── Auth Routes (no sidebar/header) ─────────────────────────────────────────
  {
    element: <AuthLayout />,
    children: [{ path: APP_ROUTES.LOGIN, element: <LoginPage /> }],
  },

  // ── Protected App Routes (with MainLayout) ───────────────────────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: '/unauthorized', element: <UnauthorizedPage /> },

          // All Roles Base Routes (Dashboard viewable by all roles)
          { index: true, element: <DashboardPage /> },
          { path: APP_ROUTES.DASHBOARD, element: <DashboardPage /> },

          // Reports Route (All Roles, granular permissions handled inside page/API)
          {
            element: <ProtectedRoute allowedRoles={['admin', 'manager', 'cashier', 'kitchen', 'waiter']} />,
            children: [
              { path: APP_ROUTES.REPORTS, element: withSuspense(ReportsPage) },
            ],
          },

          // Admin Only Routes
          {
            element: <ProtectedRoute allowedRoles={['admin']} />,
            children: [
              { path: APP_ROUTES.USERS, element: withSuspense(UsersPage) },
              { path: APP_ROUTES.INVENTORY, element: withSuspense(InventoryPage) },
              { path: `${APP_ROUTES.INVENTORY}/:tab`, element: withSuspense(InventoryPage) },
              { path: APP_ROUTES.SETTINGS, element: withSuspense(SettingsPage) },
            ],
          },

          // Menu & Category Management (Viewable by All Roles, Editable by Admin/Manager)
          {
            element: <ProtectedRoute allowedRoles={['admin', 'manager', 'cashier', 'kitchen', 'waiter']} />,
            children: [
              { path: APP_ROUTES.CATEGORIES, element: <CategoriesPage /> },
              { path: APP_ROUTES.MENU, element: <MenuPage /> },
            ],
          },

          // Cashier, Waiter, Admin POS Screen
          {
            element: <ProtectedRoute allowedRoles={['admin', 'manager', 'cashier', 'waiter']} />,
            children: [
              { path: APP_ROUTES.POS, element: <POSPage /> },
              { path: APP_ROUTES.CUSTOMERS, element: <CustomersPage /> },
            ],
          },

          // Common Order Queue Access (All Roles)
          {
            element: <ProtectedRoute allowedRoles={['admin', 'manager', 'cashier', 'kitchen', 'waiter']} />,
            children: [
              { path: APP_ROUTES.ORDERS, element: <OrdersPage /> },
              { path: '/orders/:id', element: <OrdersPage /> },
            ],
          },

          // Dedicated Kitchen Display System Route
          {
            element: <ProtectedRoute allowedRoles={['admin', 'manager', 'kitchen']} />,
            children: [
              { path: APP_ROUTES.KITCHEN, element: <KitchenPage /> },
            ],
          },
        ],
      },
    ],
  },

  // ── 404 Catch-All ────────────────────────────────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
]);
