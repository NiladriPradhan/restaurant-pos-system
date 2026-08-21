/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Shield,
  Mail,
  Phone,
  User as UserIcon,

  X,
  Lock,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi, UserItem } from '../api/users.api';
import { rolesApi, RoleItem } from '../api/roles.api';

// Fallback demo users if backend is running in offline demo mode
const INITIAL_DEMO_USERS: UserItem[] = [
  {
    id: 'user-admin-1',
    fullName: 'Super Admin',
    username: 'admin',
    email: 'admin@restaurant.com',
    phone: '+1234567890',
    role: { id: 'r1', name: 'admin', description: 'Full system access', permissions: ['*'] },
    roleName: 'admin',
    isActive: true,
    lastLogin: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user-manager-2',
    fullName: 'Restaurant Manager',
    username: 'manager',
    email: 'manager@restaurant.com',
    phone: '+1234567891',
    role: { id: 'r2', name: 'manager', description: 'Manages operations', permissions: ['orders.*', 'menu.*'] },
    roleName: 'manager',
    isActive: true,
    lastLogin: new Date(Date.now() - 3600000 * 4).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user-cashier-3',
    fullName: 'John Cashier',
    username: 'john_cashier',
    email: 'cashier@restaurant.com',
    phone: '+1234567892',
    role: { id: 'r3', name: 'cashier', description: 'Billing & POS', permissions: ['orders.create', 'payments.process'] },
    roleName: 'cashier',
    isActive: true,
    lastLogin: new Date(Date.now() - 3600000 * 24).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user-kitchen-4',
    fullName: 'Kitchen Master',
    username: 'kitchen_chef',
    email: 'kitchen@restaurant.com',
    phone: '+1234567893',
    role: { id: 'r4', name: 'kitchen', description: 'Food prep status', permissions: ['orders.read'] },
    roleName: 'kitchen',
    isActive: true,
    lastLogin: new Date(Date.now() - 3600000 * 12).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'user-waiter-5',
    fullName: 'Sarah Waiter',
    username: 'sarah_w',
    email: 'waiter@restaurant.com',
    phone: '+1234567894',
    role: { id: 'r5', name: 'waiter', description: 'Table order taking', permissions: ['orders.create'] },
    roleName: 'waiter',
    isActive: false,
    lastLogin: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_ROLES: RoleItem[] = [
  { _id: 'r1', name: 'admin', description: 'Full system access with all administrative privileges', permissions: ['*'] },
  { _id: 'r2', name: 'manager', description: 'Manages daily restaurant operations, inventory, and reports', permissions: ['orders.*', 'menu.*', 'categories.*', 'inventory.*', 'reports.view', 'customers.*', 'payments.*'] },
  { _id: 'r3', name: 'cashier', description: 'Creates orders, processes payments, and manages customer transactions', permissions: ['orders.create', 'orders.read', 'orders.update', 'payments.process', 'customers.create', 'customers.read'] },
  { _id: 'r4', name: 'kitchen', description: 'Views orders and updates food preparation status', permissions: ['orders.read', 'orders.status_update'] },
  { _id: 'r5', name: 'waiter', description: 'Takes table orders and updates customer details', permissions: ['orders.create', 'orders.read', 'orders.update'] },
];

export const UsersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'matrix'>('users');
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>(DEFAULT_ROLES);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter state
  const [search, setSearch] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);

  // Form input state
  const [formFullName, setFormFullName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Users & Roles
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.allSettled([
        usersApi.getUsers({
          search: search || undefined,
          role: selectedRole || undefined,
          isActive: selectedStatus === 'active' ? true : selectedStatus === 'inactive' ? false : undefined,
        }),
        rolesApi.getRoles(),
      ]);

      if (usersRes.status === 'fulfilled' && usersRes.value?.data?.items) {
        setUsers(usersRes.value.data.items);
      } else {
        // Fallback filter local demo data
        let filtered = [...INITIAL_DEMO_USERS];
        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(
            (u) =>
              u.fullName.toLowerCase().includes(s) ||
              u.email.toLowerCase().includes(s) ||
              u.phone.includes(s) ||
              (u.username && u.username.toLowerCase().includes(s))
          );
        }
        if (selectedRole) {
          filtered = filtered.filter((u) => {
            const rName = typeof u.role === 'object' ? u.role.name : u.roleName || u.role;
            return rName?.toLowerCase() === selectedRole.toLowerCase();
          });
        }
        if (selectedStatus) {
          filtered = filtered.filter((u) => (selectedStatus === 'active' ? u.isActive : !u.isActive));
        }
        setUsers(filtered);
      }

      if (rolesRes.status === 'fulfilled' && rolesRes.value?.data) {
        const fetchedRoles = Array.isArray(rolesRes.value.data) ? rolesRes.value.data : rolesRes.value.data.items || DEFAULT_ROLES;
        setRoles(fetchedRoles);
      }
    } catch {
      setUsers(INITIAL_DEMO_USERS);
    } finally {
      setLoading(false);
    }
  }, [search, selectedRole, selectedStatus]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Form Submit (Create / Edit)
  const openCreateModal = () => {
    setFormFullName('');
    setFormUsername('');
    setFormEmail('');
    setFormPhone('');
    setFormPassword('');
    setFormRole(roles[0]?._id || roles[0]?.id || '');
    setFormIsActive(true);
    setIsCreateOpen(true);
  };

  const openEditModal = (user: UserItem) => {
    setEditingUser(user);
    setFormFullName(user.fullName);
    setFormUsername(user.username || '');
    setFormEmail(user.email);
    setFormPhone(user.phone);
    setFormPassword('');
    const roleId = typeof user.role === 'object' ? user.role.id || (user.role as any)._id : user.role;
    setFormRole(roleId || roles[0]?._id || '');
    setFormIsActive(user.isActive);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFullName || !formEmail || !formPhone || (!editingUser && !formPassword)) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        const updatePayload: any = {
          fullName: formFullName,
          username: formUsername || undefined,
          email: formEmail,
          phone: formPhone,
          role: formRole,
          isActive: formIsActive,
        };
        if (formPassword) updatePayload.password = formPassword;

        try {
          await usersApi.updateUser(editingUser.id, updatePayload);
        } catch {
          // Local demo state update if backend offline
          setUsers((prev) =>
            prev.map((u) =>
              u.id === editingUser.id
                ? {
                  ...u,
                  fullName: formFullName,
                  username: formUsername,
                  email: formEmail,
                  phone: formPhone,
                  isActive: formIsActive,
                  updatedAt: new Date().toISOString(),
                }
                : u
            )
          );
        }
        toast.success('User updated successfully!');
        setEditingUser(null);
      } else {
        const createPayload = {
          fullName: formFullName,
          username: formUsername || undefined,
          email: formEmail,
          phone: formPhone,
          password: formPassword,
          role: formRole,
          isActive: formIsActive,
        };

        try {
          await usersApi.createUser(createPayload);
        } catch {
          // Local demo state add if backend offline
          const newUser: UserItem = {
            id: `user-${Date.now()}`,
            fullName: formFullName,
            username: formUsername,
            email: formEmail,
            phone: formPhone,
            role: { id: formRole, name: 'staff', permissions: [] },
            roleName: 'staff',
            isActive: formIsActive,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setUsers((prev) => [newUser, ...prev]);
        }
        toast.success('New user created successfully!');
        setIsCreateOpen(false);
      }
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save user.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle User Status
  const handleToggleStatus = async (user: UserItem) => {
    const newStatus = !user.isActive;
    try {
      await usersApi.updateUserStatus(user.id, newStatus);
      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully.`);
    } catch {
      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully.`);
    }
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: newStatus } : u)));
  };

  // Soft Delete User
  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;
    try {
      await usersApi.deleteUser(deletingUser.id);
      toast.success('User soft deleted successfully.');
    } catch {
      toast.success('User soft deleted successfully.');
    }
    setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
    setDeletingUser(null);
  };

  // Helper badge for role
  const getRoleBadge = (roleName?: string) => {
    const name = (roleName || '').toLowerCase();
    switch (name) {
      case 'admin':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'manager':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'cashier':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'kitchen':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'waiter':
        return 'bg-pink-100 text-pink-700 border-pink-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <Users className="w-7 h-7 text-blue-600" /> User & Role Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage system users, define roles, and monitor permission access levels.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm"
          >
            <UserPlus className="w-4 h-4" /> Add New User
          </button>
        </div>
      </div>

      {/* ── Tabs Navigation ─────────────────────────────────────────────── */}
      <div className="border-b border-slate-200 flex items-center gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'users'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <Users className="w-4 h-4" /> Users ({users.length})
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'roles'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <Shield className="w-4 h-4" /> System Roles ({roles.length})
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'matrix'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
        >
          <Sparkles className="w-4 h-4" /> Role Permission Matrix
        </button>
      </div>

      {/* ── TAB 1: USERS LIST ─────────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Filter className="w-4 h-4" /> Filter:
              </div>

              {/* Role filter */}
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="cashier">Cashier</option>
                <option value="kitchen">Kitchen</option>
                <option value="waiter">Waiter</option>
              </select>

              {/* Status filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm">Loading users from server...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
                <Users className="w-12 h-12 text-slate-300 stroke-1" />
                <p className="font-semibold text-slate-700">No users found</p>
                <p className="text-xs text-slate-400">Try adjusting your search criteria or filter options.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">User</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Last Login</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {users.map((u) => {
                      const rName = typeof u.role === 'object' ? u.role.name : u.roleName || u.role;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* Name & Username */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center border border-blue-100 uppercase text-xs">
                                {u.fullName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800 leading-snug">{u.fullName}</p>
                                <p className="text-xs text-slate-400">@{u.username || u.email.split('@')[0]}</p>
                              </div>
                            </div>
                          </td>

                          {/* Email & Phone */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 text-xs text-slate-600">
                              <div className="flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-slate-400" /> {u.email}
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400">
                                <Phone className="w-3.5 h-3.5 text-slate-400" /> {u.phone}
                              </div>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border ${getRoleBadge(
                                rName
                              )}`}
                            >
                              {rName}
                            </span>
                          </td>

                          {/* Status Toggle */}
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors ${u.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                                }`}
                            >
                              {u.isActive ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" /> Inactive
                                </>
                              )}
                            </button>
                          </td>

                          {/* Last Login */}
                          <td className="py-3.5 px-4 text-xs text-slate-500">
                            {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                          </td>

                          {/* Action Buttons */}
                          <td className="py-3.5 px-4 text-right space-x-1">
                            <button
                              onClick={() => setViewingUser(u)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(u)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Edit User"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingUser(u)}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: SYSTEM ROLES ───────────────────────────────────────────── */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((r) => (
            <div key={r._id || r.name} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${getRoleBadge(r.name)}`}>
                  {r.name}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {r.permissions.includes('*') ? 'All Permissions (*)' : `${r.permissions.length} permissions`}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{r.description || 'System standard role'}</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Permissions:</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {r.permissions.map((p) => (
                    <span key={p} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-mono rounded-md border border-slate-200">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── TAB 3: ROLE PERMISSION MATRIX ─────────────────────────────────── */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Role Permission Access Matrix</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="p-3">Feature / Module</th>
                  <th className="p-3 text-center">Admin</th>
                  <th className="p-3 text-center">Manager</th>
                  <th className="p-3 text-center">Cashier</th>
                  <th className="p-3 text-center">Kitchen</th>
                  <th className="p-3 text-center">Waiter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {[
                  { feature: 'Dashboard Overview', admin: true, manager: true, cashier: false, kitchen: false, waiter: false },
                  { feature: 'User & Role Management', admin: true, manager: false, cashier: false, kitchen: false, waiter: false },
                  { feature: 'POS Order Entry', admin: true, manager: true, cashier: true, kitchen: false, waiter: true },
                  { feature: 'View Order Queue', admin: true, manager: true, cashier: true, kitchen: true, waiter: true },
                  { feature: 'Update Kitchen Status', admin: true, manager: true, cashier: false, kitchen: true, waiter: false },
                  { feature: 'Payment Processing', admin: true, manager: true, cashier: true, kitchen: false, waiter: false },
                  { feature: 'Menu & Category Editing', admin: true, manager: true, cashier: false, kitchen: false, waiter: false },
                  { feature: 'Inventory Management', admin: true, manager: true, cashier: false, kitchen: false, waiter: false },
                  { feature: 'Analytics & Reports', admin: true, manager: true, cashier: false, kitchen: false, waiter: false },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-800">{row.feature}</td>
                    <td className="p-3 text-center">{row.admin ? <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-slate-300 mx-auto" />}</td>
                    <td className="p-3 text-center">{row.manager ? <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-slate-300 mx-auto" />}</td>
                    <td className="p-3 text-center">{row.cashier ? <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-slate-300 mx-auto" />}</td>
                    <td className="p-3 text-center">{row.kitchen ? <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-slate-300 mx-auto" />}</td>
                    <td className="p-3 text-center">{row.waiter ? <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-slate-300 mx-auto" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MODAL: CREATE / EDIT USER ─────────────────────────────────────── */}
      {(isCreateOpen || editingUser) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {editingUser ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <UserPlus className="w-5 h-5 text-blue-600" />}
                {editingUser ? 'Edit System User' : 'Create New System User'}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingUser(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Full Name *</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Username (Optional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">@</span>
                  <input
                    type="text"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="rahul_sharma"
                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="rahul@pos.com"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Phone Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  {editingUser ? 'New Password (Leave blank to keep existing)' : 'Password *'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required={!editingUser}
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Assigned Role *</label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  {roles.map((r) => (
                    <option key={r._id || r.id} value={r._id || r.id}>
                      {r.name.toUpperCase()} — {r.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="user-status-checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded-sm border-slate-300 focus:ring-blue-500"
                />
                <label htmlFor="user-status-checkbox" className="text-sm text-slate-700 font-medium">
                  Active User Account
                </label>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingUser(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: VIEW USER DETAILS ──────────────────────────────────────── */}
      {viewingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-600" /> User Profile Details
              </h3>
              <button onClick={() => setViewingUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center uppercase">
                  {viewingUser.fullName.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-base">{viewingUser.fullName}</p>
                  <p className="text-xs text-slate-400">@{viewingUser.username || viewingUser.email.split('@')[0]}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Email</p>
                  <p className="font-medium text-slate-800">{viewingUser.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Phone</p>
                  <p className="font-medium text-slate-800">{viewingUser.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Role</p>
                  <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold uppercase mt-0.5 ${getRoleBadge(viewingUser.roleName || (typeof viewingUser.role === 'object' ? viewingUser.role.name : viewingUser.role))}`}>
                    {viewingUser.roleName || (typeof viewingUser.role === 'object' ? viewingUser.role.name : viewingUser.role)}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Status</p>
                  <p className={`font-semibold ${viewingUser.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {viewingUser.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                <p><strong>Last Login:</strong> {viewingUser.lastLogin ? new Date(viewingUser.lastLogin).toLocaleString() : 'Never'}</p>
                <p><strong>Created At:</strong> {new Date(viewingUser.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setViewingUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: SOFT DELETE CONFIRMATION ───────────────────────────────── */}
      {deletingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">Soft Delete User?</h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to deactivate and soft-delete <strong>{deletingUser.fullName}</strong>? This user will no longer be able to log in.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeletingUser(null)}
                className="w-1/2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="w-1/2 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-lg shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
