/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  RefreshCw,
  Search,
  ArrowRight,
  User,
  ShoppingBag,
  Flame,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { kitchenApi } from '../api/kitchen.api';
import { ordersApi } from '../api/orders.api';

interface KitchenOrderItem {
  menuItem: string;
  itemName: string;
  quantity: number;
  price: number;
  variant?: string;
  modifiers?: string[];
  specialInstructions?: string;
}

interface KitchenOrder {
  _id: string;
  orderNumber: string;
  invoiceNumber: string;
  kitchenStatus: string;
  orderStatus: string;
  fulfillmentStatus?: string;
  createdAt: string;
  notes?: string;
  items: KitchenOrderItem[];
  customer?: { name?: string; phone?: string } | null;
  cashier?: { fullName?: string } | null;
}

// Simple Web Audio API sound generator for order alert chime
const playNewOrderChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // browser audio autoplay restrictions handling
  }
};

export const KitchenPage: React.FC = () => {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [prevCount, setPrevCount] = useState<number>(0);

  const loadKitchenOrders = useCallback(async () => {
    try {
      const res = await kitchenApi.getKitchenOrders({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: search || undefined,
        limit: 100,
      });
      const list = res?.data?.orders || res?.data?.items || res?.data || [];
      const orderList: KitchenOrder[] = Array.isArray(list) ? list : [];

      // Play audio chime if new ticket arrived
      if (soundEnabled && prevCount > 0 && orderList.length > prevCount) {
        playNewOrderChime();
        toast('🔔 New kitchen order received!', {
          icon: '🍳',
          style: { background: '#1e293b', color: '#f8fafc' },
        });
      }

      setPrevCount(orderList.length);
      setOrders(orderList);
    } catch {
      toast.error('Failed to load kitchen tickets.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, soundEnabled, prevCount]);

  useEffect(() => {
    loadKitchenOrders();
    const interval = setInterval(loadKitchenOrders, 5000);
    return () => clearInterval(interval);
  }, [loadKitchenOrders]);

  const handleUpdateKitchenStatus = async (orderId: string, nextStatus: string) => {
    setUpdatingId(orderId);
    try {
      await kitchenApi.updateKitchenStatus(orderId, nextStatus);
      toast.success(`Kitchen status updated to ${nextStatus}`);
      await loadKitchenOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update kitchen status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkServed = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await ordersApi.updateFulfillmentStatus(orderId, 'SERVED');
      toast.success('Order marked as SERVED');
      await loadKitchenOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update fulfillment status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getElapsedTime = (createdAt: string) => {
    const start = new Date(createdAt).getTime();
    const now = new Date().getTime();
    const diffMins = Math.floor((now - start) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const hours = Math.floor(diffMins / 60);
    return `${hours}h ${diffMins % 60}m ago`;
  };

  // Group orders into columns
  const newOrders = orders.filter(
    (o) =>
      (o.kitchenStatus || '').toUpperCase() === 'NEW' ||
      (o.kitchenStatus || '').toUpperCase() === 'ACCEPTED'
  );
  const preparingOrders = orders.filter(
    (o) => (o.kitchenStatus || '').toUpperCase() === 'PREPARING'
  );
  const readyOrders = orders.filter(
    (o) => (o.kitchenStatus || '').toUpperCase() === 'READY'
  );

  return (
    <div className="space-y-6">
      {/* ─── KDS Header ───────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <ChefHat className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">Kitchen Display System</h1>
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time food order preparation queue & kitchen status controller
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all ${soundEnabled
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40 hover:bg-blue-600/50'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              {soundEnabled ? 'Alert Sound ON' : 'Alert Sound OFF'}
            </button>

            <button
              type="button"
              onClick={loadKitchenOrders}
              className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl flex items-center gap-2 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
              Refresh Queue
            </button>
          </div>
        </div>

        {/* ─── Search & Status Filters ──────────────────────────────────────────────── */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, item, note..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-800/90 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: `All Orders (${orders.length})` },
              { id: 'NEW', label: `New (${newOrders.length})` },
              { id: 'PREPARING', label: `Preparing (${preparingOrders.length})` },
              { id: 'READY', label: `Ready (${readyOrders.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${statusFilter === tab.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3 Column KDS Board ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* ─── COLUMN 1: NEW / ACCEPTED ────────────────────────────────────────── */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col min-h-[450px]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]"></div>
              <h2 className="text-sm font-bold tracking-wide uppercase text-slate-200">
                1. New / Accepted
              </h2>
            </div>
            <span className="px-2.5 py-0.5 text-xs font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-800/60 rounded-full">
              {newOrders.length}
            </span>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto max-h-[calc(100vh-16rem)] pr-1">
            {newOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-500 text-xs italic">
                <ShoppingBag className="w-8 h-8 mb-2 opacity-30 text-cyan-400" />
                No incoming tickets
              </div>
            ) : (
              newOrders.map((order) => (
                <KdsTicketCard
                  key={order._id}
                  order={order}
                  accentColor="cyan"
                  updatingId={updatingId}
                  getElapsedTime={getElapsedTime}
                  onUpdateStatus={handleUpdateKitchenStatus}
                />
              ))
            )}
          </div>
        </div>

        {/* ─── COLUMN 2: PREPARING ────────────────────────────────────────────── */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col min-h-[450px]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]"></div>
              <h2 className="text-sm font-bold tracking-wide uppercase text-slate-200">
                2. Preparing
              </h2>
            </div>
            <span className="px-2.5 py-0.5 text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-800/60 rounded-full">
              {preparingOrders.length}
            </span>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto max-h-[calc(100vh-16rem)] pr-1">
            {preparingOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-500 text-xs italic">
                <Flame className="w-8 h-8 mb-2 opacity-30 text-amber-400" />
                No orders being prepared
              </div>
            ) : (
              preparingOrders.map((order) => (
                <KdsTicketCard
                  key={order._id}
                  order={order}
                  accentColor="amber"
                  updatingId={updatingId}
                  getElapsedTime={getElapsedTime}
                  onUpdateStatus={handleUpdateKitchenStatus}
                />
              ))
            )}
          </div>
        </div>

        {/* ─── COLUMN 3: READY ────────────────────────────────────────────────── */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col min-h-[450px] md:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"></div>
              <h2 className="text-sm font-bold tracking-wide uppercase text-slate-200">
                3. Ready for Service
              </h2>
            </div>
            <span className="px-2.5 py-0.5 text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 rounded-full">
              {readyOrders.length}
            </span>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto max-h-[calc(100vh-16rem)] pr-1">
            {readyOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-500 text-xs italic">
                <CheckCircle2 className="w-8 h-8 mb-2 opacity-30 text-emerald-400" />
                No orders ready for pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <KdsTicketCard
                  key={order._id}
                  order={order}
                  accentColor="emerald"
                  updatingId={updatingId}
                  getElapsedTime={getElapsedTime}
                  onUpdateStatus={handleUpdateKitchenStatus}
                  onMarkServed={handleMarkServed}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Individual KDS Ticket Card Component ─────────────────────────────────────

interface KdsTicketCardProps {
  order: KitchenOrder;
  accentColor: 'cyan' | 'amber' | 'emerald';
  updatingId: string | null;
  getElapsedTime: (createdAt: string) => string;
  onUpdateStatus: (id: string, status: string) => Promise<void>;
  onMarkServed?: (id: string) => Promise<void>;
}

const KdsTicketCard: React.FC<KdsTicketCardProps> = ({
  order,
  accentColor,
  updatingId,
  getElapsedTime,
  onUpdateStatus,
  onMarkServed,
}) => {
  const isUpdating = updatingId === order._id;
  const statusUpper = (order.kitchenStatus || 'NEW').toUpperCase();

  const borderColor =
    accentColor === 'cyan'
      ? 'border-cyan-500/40 hover:border-cyan-500/80'
      : accentColor === 'amber'
        ? 'border-amber-500/40 hover:border-amber-500/80'
        : 'border-emerald-500/40 hover:border-emerald-500/80';

  const badgeColor =
    accentColor === 'cyan'
      ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
      : accentColor === 'amber'
        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';

  return (
    <div
      className={`bg-slate-800/90 rounded-xl border ${borderColor} p-4 shadow-lg flex flex-col justify-between transition-all space-y-3`}
    >
      {/* Ticket Header */}
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
          <div>
            <span className="font-mono text-base font-bold text-white tracking-wide">
              {order.orderNumber}
            </span>
            {order.customer?.name && (
              <span className="block text-xs font-medium text-slate-400 flex items-center gap-1 mt-0.5">
                <User className="w-3 h-3 text-slate-400" />
                {order.customer.name}
              </span>
            )}
          </div>
          <div className="flex flex-col items-end">
            <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-md border ${badgeColor}`}>
              {statusUpper}
            </span>
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3 text-amber-400" />
              {getElapsedTime(order.createdAt)}
            </span>
          </div>
        </div>

        {/* Ticket Items List */}
        <div className="py-3 space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-start justify-between text-xs">
              <div className="flex items-start gap-2">
                <span className="px-1.5 py-0.5 font-bold text-slate-900 bg-amber-400 rounded-md font-mono shrink-0">
                  {item.quantity}x
                </span>
                <div>
                  <span className="font-semibold text-slate-100">{item.itemName}</span>
                  {item.variant && (
                    <span className="block text-[11px] text-slate-400 italic">
                      Variant: {item.variant}
                    </span>
                  )}
                  {item.modifiers && item.modifiers.length > 0 && (
                    <span className="block text-[11px] text-slate-400">
                      + {item.modifiers.join(', ')}
                    </span>
                  )}
                  {item.specialInstructions && (
                    <span className="block text-[11px] font-medium text-amber-300 bg-amber-950/60 border border-amber-800/60 px-1.5 py-0.5 rounded mt-0.5">
                      ⚠️ Note: {item.specialInstructions}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Global Order Special Instructions / Notes */}
        {order.notes && (
          <div className="p-2 text-xs bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-200 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>{order.notes}</span>
          </div>
        )}
      </div>

      {/* Ticket Action Button */}
      <div className="pt-2 border-t border-slate-700/60">
        {statusUpper === 'NEW' && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onUpdateStatus(order._id, 'ACCEPTED')}
            aria-label={`Accept order ${order.orderNumber}`}
            className="w-full min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold text-cyan-950 bg-cyan-400 hover:bg-cyan-300 active:bg-cyan-500 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            ACCEPT ORDER
          </button>
        )}

        {statusUpper === 'ACCEPTED' && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onUpdateStatus(order._id, 'PREPARING')}
            aria-label={`Start preparation for order ${order.orderNumber}`}
            className="w-full min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
            START PREPARATION
          </button>
        )}

        {statusUpper === 'PREPARING' && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onUpdateStatus(order._id, 'READY')}
            aria-label={`Mark order ${order.orderNumber} as ready`}
            className="w-full min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 active:bg-emerald-500 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            MARK READY
          </button>
        )}

        {statusUpper === 'READY' && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onMarkServed && onMarkServed(order._id)}
            aria-label={`Mark order ${order.orderNumber} as served`}
            className="w-full min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            MARK SERVED
          </button>
        )}
      </div>
    </div>
  );
};
