/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from '../lib/axios';
import toast from 'react-hot-toast';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo user profiles matching demo credentials buttons
const DEMO_PROFILES: Record<string, UserProfile> = {
  'admin@restaurant.com': {
    id: 'demo-admin-1',
    fullName: 'Super Admin',
    email: 'admin@restaurant.com',
    role: 'admin',
    permissions: ['*'],
    isActive: true,
  },
  'manager@restaurant.com': {
    id: 'demo-manager-2',
    fullName: 'Restaurant Manager',
    email: 'manager@restaurant.com',
    role: 'manager',
    permissions: [
      'orders.*',
      'menu.*',
      'categories.*',
      'inventory.*',
      'reports.view',
      'customers.create',
      'customers.read',
      'customers.update',
      'payments.process',
      'payments.read',
      'payments.refund',
      'receipts.view',
      'receipts.print',
      'receipts.reprint',
    ],
    isActive: true,
  },
  'cashier@restaurant.com': {
    id: 'demo-cashier-3',
    fullName: 'John Cashier',
    email: 'cashier@restaurant.com',
    role: 'cashier',
    permissions: [
      'orders.create',
      'orders.read',
      'orders.update',
      'payments.process',
      'customers.create',
      'customers.read',
      'categories.read',
      'menu.read',
      'receipts.view',
      'receipts.print',
      'receipts.reprint',
    ],
    isActive: true,
  },
  'kitchen@restaurant.com': {
    id: 'demo-kitchen-4',
    fullName: 'Kitchen Staff',
    email: 'kitchen@restaurant.com',
    role: 'kitchen',
    permissions: ['orders.read', 'orders.status_update', 'categories.read', 'menu.read'],
    isActive: true,
  },
  'waiter@restaurant.com': {
    id: 'demo-waiter-5',
    fullName: 'Waiter Staff',
    email: 'waiter@restaurant.com',
    role: 'waiter',
    permissions: ['orders.create', 'orders.read', 'orders.update', 'categories.read', 'menu.read', 'receipts.view'],
    isActive: true,
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const savedUser = localStorage.getItem('pos_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('pos_access_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async (authToken: string) => {
    const storedDemoEmail = localStorage.getItem('pos_demo_email');

    // If using a demo token or demo email, resolve profile locally without API error
    if (authToken.startsWith('demo_token_') || (storedDemoEmail && DEMO_PROFILES[storedDemoEmail])) {
      const demoUser =
        storedDemoEmail && DEMO_PROFILES[storedDemoEmail]
          ? DEMO_PROFILES[storedDemoEmail]
          : Object.values(DEMO_PROFILES).find((p) => `demo_token_${p.role}` === authToken) ||
          DEMO_PROFILES['admin@restaurant.com'];

      setUser(demoUser || null);
      localStorage.setItem('pos_user', JSON.stringify(demoUser));
      return;
    }

    try {
      const res = await apiClient.get('/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.data?.success && res.data?.data) {
        const d = res.data.data;
        const profile: UserProfile = {
          id: d.id || d._id,
          fullName: d.fullName,
          email: d.email,
          phone: d.phone,
          role: d.role,
          permissions: d.permissions || [],
          isActive: d.isActive ?? true,
        };

        setUser(profile);
        localStorage.setItem('pos_user', JSON.stringify(profile));
        return;
      }
    } catch {
      // Fallback: check cached user if server is offline or request fails
      const savedUserStr = localStorage.getItem('pos_user');
      if (savedUserStr) {
        try {
          const cachedProfile = JSON.parse(savedUserStr);
          setUser(cachedProfile);
          return;
        } catch {
          // invalid cache
        }
      }

      // If unrecoverable auth error (e.g. invalid JWT token), clear auth state
      localStorage.removeItem('pos_access_token');
      localStorage.removeItem('pos_user');
      localStorage.removeItem('pos_demo_email');
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('pos_access_token');
      if (savedToken) {
        setToken(savedToken);
        await fetchProfile(savedToken);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };
    initAuth();
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Attempt API call to server
      const res = await apiClient.post('/auth/login', { email, password });
      if (res.data?.success && res.data?.data) {
        const accessToken = res.data.data.accessToken;
        const userData = res.data.data.user;

        const profile: UserProfile = {
          id: userData.id || userData._id,
          fullName: userData.fullName,
          email: userData.email,
          role: userData.role,
          permissions: userData.permissions || [],
          isActive: true,
        };

        localStorage.setItem('pos_access_token', accessToken);
        localStorage.setItem('pos_user', JSON.stringify(profile));
        localStorage.removeItem('pos_demo_email');

        setToken(accessToken);
        setUser(profile);
        return;
      }
    } catch (err: any) {
      // If API fails due to network/server issue, check demo login fallback
      const lowerEmail = email.toLowerCase();
      if (DEMO_PROFILES[lowerEmail]) {
        const demoToken = `demo_token_${DEMO_PROFILES[lowerEmail].role}`;
        const demoUser = DEMO_PROFILES[lowerEmail];

        localStorage.setItem('pos_access_token', demoToken);
        localStorage.setItem('pos_demo_email', lowerEmail);
        localStorage.setItem('pos_user', JSON.stringify(demoUser));

        setToken(demoToken);
        setUser(demoUser);
        return;
      }
      throw new Error(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiClient.post('/auth/logout').catch(() => { });
    localStorage.removeItem('pos_access_token');
    localStorage.removeItem('pos_user');
    localStorage.removeItem('pos_demo_email');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully.');
  };

  const hasRole = (...roles: string[]): boolean => {
    if (!user) return false;
    const currentRole = user.role.toLowerCase();
    return roles.map((r) => r.toLowerCase()).includes(currentRole);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (user.permissions.includes('*')) return true;
    return user.permissions.some((p) => {
      if (p === permission) return true;
      if (p.endsWith('.*')) {
        const modulePrefix = p.replace('.*', '');
        return permission.startsWith(modulePrefix);
      }
      return false;
    });
  };

  const refreshUser = async () => {
    if (token) {
      await fetchProfile(token);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        logout,
        hasRole,
        hasPermission,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
