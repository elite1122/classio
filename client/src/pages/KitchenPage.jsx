import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchKitchenQueue, updateKitchenOrderStatus } from '../services/kitchenService';
import {
  ChefHat,
  Clock,
  CheckCircle,
  Flame,
  Bell,
  Volume2,
  VolumeX,
  RefreshCw,
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

export default function KitchenPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [checkedItems, setCheckedItems] = useState({});

  const loadQueue = async () => {
    setIsLoading(true);
    try {
      const res = await fetchKitchenQueue();
      if (res?.success && Array.isArray(res.data)) {
        setOrders(res.data);
      }
    } catch (err) {
      console.warn('Failed to load kitchen queue:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
    // Auto-refresh queue every 12 seconds
    const interval = setInterval(() => {
      loadQueue();
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusBump = async (orderId, nextStatus) => {
    try {
      await updateKitchenOrderStatus(orderId, nextStatus);
      loadQueue();
    } catch (err) {
      alert(err?.message || 'Failed to update order status');
    }
  };

  const toggleCheckItem = (orderRef, itemIdx) => {
    const key = `${orderRef}_${itemIdx}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 sm:p-6 space-y-6">
      {/* Top KDS Control Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center font-black">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Kitchen Display System (KDS)</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-primary-500 text-black font-extrabold">
                {orders.length} Active
              </span>
            </h1>
            <p className="text-xs text-zinc-400">
              Station: <strong className="text-white">Main Cookline</strong> | Staff: {user?.fullName || 'Kitchen Head'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <Link
            to="/pos"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-brand-primary-400 border border-zinc-700 text-xs font-bold transition-all"
            title="Open POS Terminal"
          >
            <span>POS Terminal</span>
          </Link>
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 text-xs font-bold transition-all"
            title="Open Admin Dashboard"
          >
            <span>Admin</span>
          </Link>

          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-500 border-zinc-700'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Chime ON' : 'Chime Muted'}</span>
          </button>

          <button
            onClick={loadQueue}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black border border-brand-primary-500/30 text-xs font-extrabold transition-all flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <div className="text-center py-28 space-y-3 bg-zinc-900/50 rounded-3xl border border-zinc-900">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mx-auto flex items-center justify-center">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-white">Kitchen Queue All Clear!</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            All customer and POS dine-in tickets have been cooked and dispatched.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
          {orders.map((o) => {
            const elapsed = o.elapsedMinutes || 0;
            const isUrgent = elapsed > 20;
            const isWarning = elapsed > 10 && !isUrgent;

            return (
              <div
                key={o.orderToken || o._id}
                className={`bg-zinc-900 rounded-3xl border-2 flex flex-col justify-between overflow-hidden shadow-2xl transition-all ${
                  isUrgent
                    ? 'border-rose-500 ring-2 ring-rose-500/20'
                    : isWarning
                    ? 'border-amber-500/80 ring-1 ring-amber-500/10'
                    : 'border-zinc-800'
                }`}
              >
                {/* Order Header */}
                <div className="p-4 bg-zinc-950/70 border-b border-zinc-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg font-black text-white tracking-wide">
                      {o.orderRef}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 ${
                        isUrgent
                          ? 'bg-rose-500 text-white animate-pulse'
                          : isWarning
                          ? 'bg-amber-500 text-black'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{elapsed}m ago</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold px-2.5 py-0.5 rounded-lg bg-zinc-800 text-zinc-200">
                      {o.saleType === 'Dine-in' ? <UtensilsCrossed className="w-3.5 h-3.5 text-brand-primary-400" /> : null}
                      {o.saleType === 'Takeaway' ? <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" /> : null}
                      {o.saleType === 'Delivery' ? <Bike className="w-3.5 h-3.5 text-emerald-400" /> : null}
                      <span>{o.saleType || o.fulfillmentType}</span>
                      {o.tableNumber ? (
                        <strong className="text-brand-primary-400 ml-1">({o.tableNumber})</strong>
                      ) : null}
                    </span>

                    <span
                      className={`text-[11px] font-black uppercase px-2 py-0.5 rounded ${
                        o.orderStatus === 'Preparing'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          : o.orderStatus === 'Ready'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                  </div>

                  {o.notes ? (
                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                      <span>Note: {o.notes}</span>
                    </div>
                  ) : null}
                </div>

                {/* Item List */}
                <div className="p-4 space-y-2.5 divide-y divide-zinc-800/60 max-h-[300px] overflow-y-auto">
                  {o.items?.map((item, idx) => {
                    const isChecked = Boolean(checkedItems[`${o.orderRef}_${idx}`]);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleCheckItem(o.orderRef, idx)}
                        className={`pt-2.5 first:pt-0 flex items-start justify-between cursor-pointer select-none transition-opacity ${
                          isChecked ? 'opacity-40 line-through' : 'opacity-100'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-zinc-800 text-brand-primary-400 border border-zinc-700 flex items-center justify-center font-black text-sm shrink-0">
                            {item.quantity}x
                          </span>
                          <div>
                            <span className="font-extrabold text-sm text-white block">
                              {lang === 'bn' ? (item.name?.bn || item.name) : (item.name?.en || item.name)}
                            </span>
                            {item.notes ? (
                              <span className="text-[11px] text-amber-400 block font-medium">
                                * {item.notes}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-4 h-4 rounded accent-brand-primary-500 mt-1 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Bump Action Button */}
                <div className="p-4 bg-zinc-950/70 border-t border-zinc-800">
                  {o.orderStatus === 'Confirmed' ? (
                    <button
                      onClick={() => handleStatusBump(o.orderToken, 'Preparing')}
                      className="w-full py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95"
                    >
                      <Flame className="w-4 h-4" />
                      <span>Start Cooking (রান্না শুরু)</span>
                    </button>
                  ) : o.orderStatus === 'Preparing' ? (
                    <button
                      onClick={() => handleStatusBump(o.orderToken, 'Ready')}
                      className="w-full py-3 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-95"
                    >
                      <Bell className="w-4 h-4" />
                      <span>Mark Ready (খাবার প্রস্তুত)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStatusBump(o.orderToken, 'Completed')}
                      className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Order Served / Out (সম্পন্ন)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
