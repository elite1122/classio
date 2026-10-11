import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchAdminOrders,
  verifyOrderPayment,
  rejectOrderPayment,
  updateOrderStatus,
} from '../services/adminService';
import { fetchMenuItems } from '../services/menuService';
import EditProductModal from '../components/common/EditProductModal';
import {
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Bike,
  UtensilsCrossed,
  ShoppingBag,
  Eye,
  Loader2,
  DollarSign,
  TrendingUp,
  ShieldAlert,
  Edit3,
  Tag,
} from 'lucide-react';

export default function AdminOrdersPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [kpis, setKpis] = useState({
    totalOrdersToday: 0,
    totalRevenueToday: 0,
    pendingVerificationCount: 0,
    activeDineInCount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [filterTab, setFilterTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Verification Modal State
  const [selectedOrderForVerification, setSelectedOrderForVerification] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetchAdminOrders({
        paymentStatus: filterTab === 'pending_verification' ? 'Verification Pending' : undefined,
        saleType: ['Dine-in', 'Takeaway', 'Delivery'].includes(filterTab) ? filterTab : undefined,
      });

      if (res?.success && res.data) {
        setOrders(res.data.orders || []);
        if (res.data.kpis) setKpis(res.data.kpis);
      }
    } catch (err) {
      console.warn('Failed to fetch admin orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMenuItems = async () => {
    setIsLoading(true);
    try {
      const items = await fetchMenuItems();
      if (items && Array.isArray(items)) {
        setMenuItems(items);
      }
    } catch (err) {
      console.warn('Failed to load menu items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (filterTab === 'menu_products') {
      loadMenuItems();
    } else {
      loadOrders();
    }
  }, [filterTab]);

  const handleItemUpdated = (updated) => {
    setMenuItems((prev) =>
      prev.map((i) => (i.id === updated.id ? { ...i, ...updated } : i))
    );
  };

  const handleVerify = async () => {
    if (!selectedOrderForVerification) return;
    setIsActionLoading(true);
    setActionError('');
    try {
      const res = await verifyOrderPayment(
        selectedOrderForVerification.orderToken,
        verificationNotes
      );
      if (res?.success) {
        setSelectedOrderForVerification(null);
        setVerificationNotes('');
        loadOrders();
      }
    } catch (err) {
      setActionError(err?.message || 'Verification failed.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedOrderForVerification) return;
    if (!rejectionReason.trim()) {
      setActionError('Please specify rejection reason.');
      return;
    }
    setIsActionLoading(true);
    setActionError('');
    try {
      const res = await rejectOrderPayment(
        selectedOrderForVerification.orderToken,
        rejectionReason.trim()
      );
      if (res?.success) {
        setSelectedOrderForVerification(null);
        setRejectionReason('');
        loadOrders();
      }
    } catch (err) {
      setActionError(err?.message || 'Rejection failed.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (err) {
      alert(err?.message || 'Failed to update status.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (o.orderRef && o.orderRef.toLowerCase().includes(q)) ||
      (o.customer?.name && o.customer.name.toLowerCase().includes(q)) ||
      (o.customer?.phone && o.customer.phone.includes(q)) ||
      (o.trxId && o.trxId.toLowerCase().includes(q))
    );
  });

  const filteredMenuItems = menuItems.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const enName = (item.name?.en || '').toLowerCase();
    const bnName = (item.name?.bn || '').toLowerCase();
    const code = (item.itemCode || item.id || '').toLowerCase();
    const category = (item.category || '').toLowerCase();
    return enName.includes(q) || bnName.includes(q) || code.includes(q) || category.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-card pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <span>Order Management & POS Dashboard</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time kitchen queues, manual payment verification, and order auditing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/reports"
            className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-brand-primary-400 hover:text-brand-primary-300 border border-brand-primary-500/30 text-xs font-bold transition-all"
          >
            📊 Reports
          </Link>
          <Link
            to="/admin/inventory"
            className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
          >
            Inventory
          </Link>
          <Link
            to="/admin/bazar"
            className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
          >
            + Bazar
          </Link>
          <Link
            to="/admin/suppliers"
            className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
          >
            Suppliers
          </Link>
          <Link
            to="/pos/closing"
            className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all"
          >
            Closing
          </Link>

          <button
            onClick={() => (filterTab === 'menu_products' ? loadMenuItems() : loadOrders())}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-zinc-400 block">Today's Orders</span>
            <span className="text-xl font-black text-white">{kpis.totalOrdersToday}</span>
          </div>
        </div>

        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-zinc-400 block">Revenue Today</span>
            <span className="text-xl font-black text-emerald-400">৳ {kpis.totalRevenueToday}</span>
          </div>
        </div>

        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-zinc-400 block">Pending Verification</span>
            <span className="text-xl font-black text-amber-400">
              {kpis.pendingVerificationCount}
            </span>
          </div>
        </div>

        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-zinc-400 block">Active Dine-in</span>
            <span className="text-xl font-black text-white">{kpis.activeDineInCount}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
          {[
            { id: 'all', label: 'All Orders' },
            {
              id: 'pending_verification',
              label: `Needs Verification (${kpis.pendingVerificationCount})`,
              badge: kpis.pendingVerificationCount > 0,
            },
            { id: 'Dine-in', label: 'Dine-in' },
            { id: 'Takeaway', label: 'Takeaway' },
            { id: 'Delivery', label: 'Delivery' },
            {
              id: 'menu_products',
              label: lang === 'bn' ? '🍽️ পণ্য ও মূল্য (১৭ টি)' : '🍽️ Products & Prices (17)',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                filterTab === tab.id
                  ? 'bg-brand-primary-500 text-black border-brand-primary-500'
                  : 'bg-surface-card text-zinc-400 border-surface-elevated hover:text-white'
              } ${tab.badge ? 'ring-2 ring-amber-500/50' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              filterTab === 'menu_products'
                ? (lang === 'bn' ? 'খাবার বা কোড দিয়ে খুঁজুন...' : 'Search dish or item code...')
                : 'Search ref, phone, trx...'
            }
            className="w-full bg-surface-card border border-surface-elevated rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-primary-500"
          />
        </div>
      </div>

      {filterTab === 'menu_products' ? (
        /* Products & Prices Table for Owner */
        <div className="bg-surface-card rounded-2xl border border-surface-elevated overflow-hidden">
          <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-primary-400" />
                <span>{lang === 'bn' ? 'রেস্তোরাঁর মেনু ও মূল্য তালিকা (১৭ টি সক্রিয় পণ্য)' : 'Restaurant Menu & Pricing (17 Active Items)'}</span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {lang === 'bn'
                  ? 'অনার এবং ক্যাশিয়ার উভয়ই সরাসরি পণ্যের বাংলা/ইংরেজি নাম এবং বিক্রয় মূল্য পরিবর্তন করতে পারেন।'
                  : 'Owner and Cashier can edit dish name (Bengali/English) and price directly.'}
              </p>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700">
              {filteredMenuItems.length} {lang === 'bn' ? 'টি আইটেম' : 'items'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-surface-elevated text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-surface-elevated">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Dish Name (English / বাংলা)</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Base Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredMenuItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-zinc-500">
                      {lang === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি।' : 'No products found.'}
                    </td>
                  </tr>
                ) : (
                  filteredMenuItems.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-zinc-400">
                        {item.itemCode || item.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover border border-zinc-700/60 flex-shrink-0"
                            />
                          ) : null}
                          <div>
                            <div className="font-bold text-white text-sm">
                              {item.name?.en || item.name}
                            </div>
                            <div className="text-xs text-brand-primary-400/90 font-medium">
                              {item.name?.bn || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-[11px] font-medium border border-zinc-700">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-black text-brand-primary-400 font-mono">
                          ৳ {item.basePrice}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.isAvailable !== false
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                          }`}
                        >
                          {item.isAvailable !== false ? (lang === 'bn' ? 'সক্রিয়' : 'Active') : (lang === 'bn' ? 'বন্ধ' : 'Off')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-primary-500/10 hover:bg-brand-primary-500 hover:text-black text-brand-primary-400 font-extrabold text-xs transition-all border border-brand-primary-500/30"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{lang === 'bn' ? 'মূল্য/নাম পরিবর্তন' : 'Edit Price/Name'}</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Orders Data Table */
        <div className="bg-surface-card rounded-2xl border border-surface-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-surface-elevated text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-surface-elevated">
                <tr>
                  <th className="py-3 px-4">Ref / Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-zinc-500">
                      No orders matching selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr key={o.orderToken || o._id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="py-3 px-4 font-mono">
                        <div className="font-bold text-white">{o.orderRef}</div>
                        <div className="text-[10px] text-zinc-500">
                          {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 font-semibold text-white">
                          {o.saleType === 'Dine-in' ? <UtensilsCrossed className="w-3.5 h-3.5 text-brand-primary-400" /> : null}
                          {o.saleType === 'Takeaway' ? <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" /> : null}
                          {o.saleType === 'Delivery' ? <Bike className="w-3.5 h-3.5 text-emerald-400" /> : null}
                          <span>{o.saleType || o.fulfillmentType}</span>
                          {o.tableNumber ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-zinc-800 rounded text-brand-primary-400">
                              {o.tableNumber}
                            </span>
                          ) : null}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-white truncate max-w-[120px]">
                          {o.customer?.name || 'Walk-in'}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono">
                          {o.customer?.phone || '—'}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="truncate max-w-[140px] text-zinc-300">
                          {o.items?.map((it) => `${it.quantity}x ${it.name?.en || it.name?.bn || 'Item'}`).join(', ')}
                        </div>
                        <div className="text-[10px] text-zinc-500">{o.items?.length || 0} items</div>
                      </td>

                      <td className="py-3 px-4 font-mono font-black text-brand-primary-400 whitespace-nowrap">
                        ৳ {o.totalAmount}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-white flex items-center gap-1">
                          <span>{o.paymentMethod}</span>
                          {o.trxId ? (
                            <span className="text-[10px] text-zinc-400 font-mono">({o.trxId})</span>
                          ) : null}
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold mt-0.5 ${
                            o.paymentStatus === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : o.paymentStatus === 'Verification Pending'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleStatusChange(o.orderToken, e.target.value)}
                          className="bg-surface-elevated border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-brand-primary-500"
                        >
                          <option value="Placed">Placed</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Ready">Ready</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {o.paymentStatus === 'Verification Pending' ? (
                          <button
                            onClick={() => setSelectedOrderForVerification(o)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-[11px] transition-all shadow-sm"
                          >
                            Verify TrxID
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-500">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Verification Modal */}
      {selectedOrderForVerification ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-surface-card border border-surface-elevated w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <span>Verify Customer Payment</span>
            </h3>

            <div className="bg-surface-elevated p-3.5 rounded-2xl border border-zinc-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Order Ref:</span>
                <strong className="text-white font-mono">{selectedOrderForVerification.orderRef}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Customer Phone:</span>
                <strong className="text-white font-mono">{selectedOrderForVerification.customer?.phone}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Gateway:</span>
                <strong className="text-brand-primary-400">{selectedOrderForVerification.paymentMethod}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Customer Submitted TrxID:</span>
                <strong className="text-amber-300 font-mono text-sm px-2 py-0.5 rounded bg-zinc-900 border border-amber-500/30">
                  {selectedOrderForVerification.trxId || 'N/A'}
                </strong>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-1 text-sm font-bold">
                <span className="text-zinc-300">Amount Due:</span>
                <span className="text-brand-primary-400 font-mono">৳ {selectedOrderForVerification.totalAmount}</span>
              </div>
            </div>

            {actionError ? (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
                {actionError}
              </div>
            ) : null}

            {/* Rejection Reason or Note */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300 block">
                Verification Notes or Rejection Reason:
              </label>
              <input
                type="text"
                value={verificationNotes || rejectionReason}
                onChange={(e) => {
                  setVerificationNotes(e.target.value);
                  setRejectionReason(e.target.value);
                }}
                placeholder="e.g. bKash merchant statement verified or invalid TrxID"
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleVerify}
                disabled={isActionLoading}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs transition-all flex items-center justify-center gap-1.5"
              >
                {isActionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                <span>Confirm Payment (Paid)</span>
              </button>

              <button
                onClick={handleReject}
                disabled={isActionLoading}
                className="py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>

              <button
                onClick={() => setSelectedOrderForVerification(null)}
                className="py-2.5 px-3 rounded-xl bg-surface-elevated text-zinc-400 font-bold text-xs hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Edit Product Modal for Owner */}
      {editingItem ? (
        <EditProductModal
          item={editingItem}
          isOpen={Boolean(editingItem)}
          onClose={() => setEditingItem(null)}
          onSuccess={handleItemUpdated}
        />
      ) : null}
    </div>
  );
}
