import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchMenuItems, FALLBACK_MENU_ITEMS } from '../services/menuService';
import { submitPosOrder } from '../services/posService';
import EditProductModal from '../components/common/EditProductModal';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle,
  X,
  CreditCard,
  Banknote,
  Smartphone,
  Store,
  User,
  ShoppingBag,
  Bike,
  UtensilsCrossed,
  Loader2,
  Coins,
  Edit3,
} from 'lucide-react';

const TABLES = [
  'T-01', 'T-02', 'T-03', 'T-04',
  'T-05', 'T-06', 'T-07', 'T-08',
  'T-09', 'T-10', 'T-11', 'T-12'
];

export default function PosPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [menuItems, setMenuItems] = useState(FALLBACK_MENU_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // POS Order State
  const [saleType, setSaleType] = useState('Dine-in');
  const [selectedTable, setSelectedTable] = useState('T-01');
  const [customerName, setCustomerName] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paidAmount, setPaidAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });

  // Receipt Modal State
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastCompletedOrder, setLastCompletedOrder] = useState(null);

  // Edit Product Modal State (for Cashier & Owner)
  const [editingItem, setEditingItem] = useState(null);

  const handleItemUpdated = (updated) => {
    setMenuItems((prev) =>
      prev.map((i) => (i.id === updated.id ? { ...i, ...updated } : i))
    );
    setCartItems((prev) =>
      prev.map((i) =>
        i.id === updated.id
          ? {
              ...i,
              name: updated.name,
              basePrice: updated.basePrice,
              subtotal: updated.basePrice * i.quantity
            }
          : i
      )
    );
  };

  useEffect(() => {
    async function loadMenu() {
      const data = await fetchMenuItems();
      if (data && data.length > 0) setMenuItems(data);
    }
    loadMenu();
  }, []);

  // Filter menu (only active available items)
  const filteredItems = menuItems
    .filter((item) => item.isAvailable !== false)
    .filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const name = lang === 'bn' ? (item.name?.bn || item.name) : (item.name?.en || item.name);
      const matchesSearch = name ? name.toLowerCase().includes(searchQuery.toLowerCase()) : true;
      return matchesCat && matchesSearch;
    });

  // Cart operations
  const handleAddItem = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const handleUpdateQty = (itemId, delta) => {
    setCartItems((prev) =>
      prev
        .map((p) => (p.id === itemId ? { ...p, quantity: p.quantity + delta } : p))
        .filter((p) => p.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId) => {
    setCartItems((prev) => prev.filter((p) => p.id !== itemId));
  };

  const clearPosCart = () => {
    setCartItems([]);
    setDiscountPercent(0);
    setPaidAmount('');
    setCustomerName('');
    setStatusMessage({ text: '', type: '' });
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.basePrice * curr.quantity, 0);
  const discountAmount = Math.round((subtotal * Math.min(100, Math.max(0, discountPercent))) / 100);
  const totalAmount = Math.max(0, subtotal - discountAmount);
  const numericPaid = parseFloat(paidAmount) || totalAmount;
  const changeAmount = Math.max(0, numericPaid - totalAmount);

  const isCashier = user?.role === 'Cashier';
  const maxDiscountAllowed = isCashier ? 5 : 100;

  // Submit order
  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      setStatusMessage({ text: 'Please add at least one item.', type: 'error' });
      return;
    }

    if (discountPercent > maxDiscountAllowed) {
      setStatusMessage({
        text: `Discount cannot exceed ${maxDiscountAllowed}% for Cashier role.`,
        type: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage({ text: '', type: '' });

    const posPayload = {
      saleType,
      tableNumber: saleType === 'Dine-in' ? selectedTable : undefined,
      customerName: customerName.trim() || undefined,
      items: cartItems.map((i) => ({ itemId: i.id, quantity: i.quantity })),
      discountPercent: Number(discountPercent) || 0,
      paymentMethod,
      paidAmount: numericPaid,
    };

    try {
      const res = await submitPosOrder(posPayload);
      if (res?.success && res.data) {
        setLastCompletedOrder(res.data);
        setShowReceiptModal(true);
        clearPosCart();
      }
    } catch (err) {
      setStatusMessage({
        text: err?.message || 'Failed to submit POS order.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-2 sm:px-4 py-4 space-y-4">
      {/* Top POS Status Bar */}
      <div className="bg-surface-card rounded-2xl p-4 border border-surface-elevated flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/30 flex items-center justify-center font-black">
            POS
          </div>
          <div>
            <h1 className="text-lg font-black text-white">Classio POS Terminal</h1>
            <p className="text-xs text-zinc-400">
              Cashier: <strong className="text-white">{user?.fullName || 'Active Staff'}</strong> ({user?.role})
            </p>
          </div>
        </div>

        {/* Sale Type Tabs */}
        <div className="flex items-center gap-2 bg-surface-elevated p-1.5 rounded-xl border border-zinc-800">
          {[
            { id: 'Dine-in', label: 'Dine-in (ডাইন-ইন)', icon: UtensilsCrossed },
            { id: 'Takeaway', label: 'Takeaway (পার্সেল)', icon: ShoppingBag },
            { id: 'Delivery', label: 'Delivery (ডেলিভারি)', icon: Bike },
          ].map((st) => {
            const Icon = st.icon;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSaleType(st.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  saleType === st.id
                    ? 'bg-brand-primary-500 text-black shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-elevated hover:bg-surface-card text-zinc-300 hover:text-brand-primary-400 text-xs font-bold border border-zinc-800 transition-all"
            title="Admin Dashboard"
          >
            <span>Admin</span>
          </Link>
          <Link
            to="/kitchen"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-elevated hover:bg-surface-card text-zinc-300 hover:text-orange-400 text-xs font-bold border border-zinc-800 transition-all"
            title="Kitchen KDS"
          >
            <span>Kitchen</span>
          </Link>
          <Link
            to="/pos/closing"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-emerald-500 hover:text-black text-emerald-400 text-xs font-bold border border-emerald-500/20 transition-all shadow-sm"
          >
            <Coins className="w-4 h-4" />
            <span>{lang === 'bn' ? 'শিফট ক্লোজিং' : 'Shift Closing'}</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Left Catalog / Right Bill */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Section (Catalog & Tables) - 7 cols */}
        <div className="lg:col-span-7 space-y-4">
          {/* Table Picker if Dine-in */}
          {saleType === 'Dine-in' ? (
            <div className="bg-surface-card rounded-2xl p-4 border border-surface-elevated space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                {lang === 'bn' ? 'টেবিল নির্বাচন করুন:' : 'Select Dine-in Table:'}
              </span>
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                {TABLES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTable(t)}
                    className={`py-2 text-center rounded-xl text-xs font-black transition-all border ${
                      selectedTable === t
                        ? 'bg-brand-primary-500 text-black border-brand-primary-500 shadow-md'
                        : 'bg-surface-elevated text-zinc-300 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Menu Search and Categories */}
          <div className="bg-surface-card rounded-2xl p-4 border border-surface-elevated space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'bn' ? 'খাবার খুঁজুন...' : 'Search items...'}
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              {/* Category Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'soups', label: 'Soups' },
                  { id: 'burgers', label: 'Burgers' },
                  { id: 'pasta', label: 'Pasta' },
                  { id: 'chicken', label: 'Chicken' },
                  { id: 'beverages', label: 'Drinks' },
                ]
                  .filter((c) => c.id === 'all' || menuItems.some((item) => item.category === c.id && item.isAvailable !== false))
                  .map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
                      selectedCategory === c.id
                        ? 'bg-brand-primary-500 text-black border-brand-primary-500'
                        : 'bg-surface-elevated text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Food Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[580px] overflow-y-auto pr-1">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-elevated border border-zinc-800 hover:border-brand-primary-500/70 p-3 rounded-xl text-left transition-all group flex flex-col justify-between relative shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => handleAddItem(item)}
                    className="flex-1 text-left active:scale-95 transition-transform flex items-start gap-2.5"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="w-11 h-11 rounded-lg object-cover flex-shrink-0 border border-zinc-700/60"
                      />
                    ) : null}
                    <div className="pr-6 flex-1 min-w-0">
                      <h3 className="text-xs font-bold text-white group-hover:text-brand-primary-400 line-clamp-1">
                        {lang === 'bn' ? (item.name?.bn || item.name) : (item.name?.en || item.name)}
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-mono block mt-0.5">
                        {item.itemCode || 'CLS'}
                      </span>
                    </div>
                  </button>

                  {/* Quick Edit button for Cashier & Owner */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingItem(item);
                    }}
                    title={lang === 'bn' ? 'পণ্যের নাম ও মূল্য সম্পাদনা করুন' : 'Edit Product Name & Price'}
                    className="absolute top-2.5 right-2.5 p-1 rounded-lg text-zinc-500 hover:text-brand-primary-400 hover:bg-surface-card border border-transparent hover:border-zinc-700 transition-all"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/80">
                    <span className="text-xs font-black text-brand-primary-400">
                      ৳ {item.basePrice}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddItem(item)}
                      className="w-6 h-6 rounded-lg bg-surface-card text-zinc-300 group-hover:bg-brand-primary-500 group-hover:text-black flex items-center justify-center transition-colors active:scale-90"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section (Order Cart & Billing) - 5 cols */}
        <div className="lg:col-span-5 bg-surface-card rounded-2xl p-5 border border-surface-elevated flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-surface-elevated pb-3">
              <div>
                <h2 className="text-sm font-black text-white flex items-center gap-2">
                  <span>Current Bill</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-brand-primary-500/10 text-brand-primary-400 font-bold">
                    {saleType} {saleType === 'Dine-in' ? `(${selectedTable})` : ''}
                  </span>
                </h2>
              </div>
              {cartItems.length > 0 ? (
                <button
                  onClick={clearPosCart}
                  type="button"
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              ) : null}
            </div>

            {/* Customer Name Input */}
            <div className="pt-3">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name / Note (optional)"
                className="w-full bg-surface-elevated border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>

            {/* Cart Items List */}
            <div className="max-h-[260px] overflow-y-auto space-y-2 mt-3 pr-1">
              {cartItems.length === 0 ? (
                <div className="text-center py-12 text-zinc-600 text-xs">
                  No items added to current order. Tap dishes on the left to add.
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-surface-elevated border border-zinc-800 text-xs"
                  >
                    <div className="flex-1 pr-2">
                      <span className="font-bold text-white block">
                        {lang === 'bn' ? (item.name?.bn || item.name) : (item.name?.en || item.name)}
                      </span>
                      <span className="text-[11px] text-zinc-400 font-mono">
                        ৳ {item.basePrice} x {item.quantity} = ৳ {item.basePrice * item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleUpdateQty(item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-surface-card hover:bg-zinc-700 text-zinc-300 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-black text-white">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQty(item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-surface-card hover:bg-zinc-700 text-zinc-300 flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-6 h-6 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center ml-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bill Calculation & Payment */}
          <div className="border-t border-surface-elevated pt-3 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal (সাবটোটাল):</span>
                <span className="font-mono text-white">৳ {subtotal}</span>
              </div>

              {/* Discount Input */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Discount % (ডিসকাউন্ট):</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max={maxDiscountAllowed}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-14 bg-surface-elevated border border-zinc-700 rounded-lg px-2 py-0.5 text-right font-mono text-xs text-white focus:outline-none focus:border-brand-primary-500"
                  />
                  <span className="text-zinc-500 text-xs">%</span>
                  <span className="font-mono text-rose-400 text-xs ml-1">- ৳ {discountAmount}</span>
                </div>
              </div>
              {isCashier && (
                <p className="text-[10px] text-zinc-500 text-right">
                  Cashier max discount limit: 5% (অতিরিক্ত ছাড় দিতে Owner অনুমতি প্রয়োজন)
                </p>
              )}

              <div className="flex justify-between text-sm font-black text-white pt-1 border-t border-zinc-800">
                <span>Total Amount (সর্বমোট বিল):</span>
                <span className="text-brand-primary-400 font-mono text-base">৳ {totalAmount}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                Payment Method (পরিশোধ মাধ্যম):
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'Cash', label: 'Cash', icon: Banknote },
                  { id: 'bKash', label: 'bKash', icon: Smartphone },
                  { id: 'Nagad', label: 'Nagad', icon: Smartphone },
                  { id: 'Card', label: 'Card', icon: CreditCard },
                ].map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        paymentMethod === pm.id
                          ? 'bg-brand-primary-500 text-black border-brand-primary-500 shadow-sm'
                          : 'bg-surface-elevated text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{pm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cash Tendered & Change */}
            {paymentMethod === 'Cash' ? (
              <div className="grid grid-cols-2 gap-2 bg-surface-elevated p-2.5 rounded-xl border border-zinc-800 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-0.5">Tendered (গৃহীত ক্যাশ):</label>
                  <input
                    type="number"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder={`৳ ${totalAmount}`}
                    className="w-full bg-surface-card border border-zinc-700 rounded-lg px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-brand-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-0.5">Change (ফেরত):</label>
                  <div className="font-mono font-black text-emerald-400 text-sm pt-1">
                    ৳ {changeAmount}
                  </div>
                </div>
              </div>
            ) : null}

            {statusMessage.text ? (
              <div
                className={`p-2.5 rounded-xl text-xs font-semibold ${
                  statusMessage.type === 'error'
                    ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                    : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                }`}
              >
                {statusMessage.text}
              </div>
            ) : null}

            {/* Confirm & Settle Order Button */}
            <button
              onClick={handleCheckout}
              disabled={isSubmitting || cartItems.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary-500/20 disabled:opacity-40"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirm Order & Print Bill (৳ {totalAmount})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Printable Receipt Preview Modal */}
      {showReceiptModal && lastCompletedOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white text-black w-full max-w-sm rounded-2xl p-6 space-y-4 shadow-2xl relative font-mono text-xs">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Header */}
            <div className="text-center space-y-1 border-b border-dashed border-zinc-400 pb-3">
              <h2 className="text-base font-black uppercase tracking-wider">CLASSIO RESTAURANT</h2>
              <p className="text-[10px] text-zinc-600">Daffodil Smart City, Ashulia, Savar, Dhaka</p>
              <p className="text-[10px] text-zinc-600">Hotline: 01636777551 • classiodiu@gmail.com</p>
              <div className="text-[11px] font-bold pt-1">
                Ref: {lastCompletedOrder.orderRef}
              </div>
              <div className="text-[10px] text-zinc-500">
                {new Date(lastCompletedOrder.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })}
              </div>
            </div>

            {/* Order Details */}
            <div className="space-y-1 text-[11px] border-b border-dashed border-zinc-400 pb-2">
              <div className="flex justify-between">
                <span>Type:</span>
                <strong>{lastCompletedOrder.saleType}</strong>
              </div>
              {lastCompletedOrder.tableNumber ? (
                <div className="flex justify-between">
                  <span>Table:</span>
                  <strong>{lastCompletedOrder.tableNumber}</strong>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>{lastCompletedOrder.cashier?.name || 'Cashier'}</span>
              </div>
            </div>

            {/* Items Table */}
            <div className="border-b border-dashed border-zinc-400 pb-3 space-y-1.5">
              <div className="flex justify-between font-bold border-b border-zinc-300 pb-1">
                <span>Item</span>
                <span>Qty x Rate</span>
                <span>Amount</span>
              </div>
              {lastCompletedOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between text-[11px]">
                  <span className="truncate max-w-[130px]">{it.name?.en || it.name?.bn || 'Item'}</span>
                  <span>{it.quantity} x {it.unitPrice}</span>
                  <span>৳ {it.subtotal}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 pt-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>৳ {lastCompletedOrder.subtotal}</span>
              </div>
              {lastCompletedOrder.discountAmount > 0 ? (
                <div className="flex justify-between text-rose-600">
                  <span>Discount ({lastCompletedOrder.discountPercent}%):</span>
                  <span>- ৳ {lastCompletedOrder.discountAmount}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-sm font-black pt-1 border-t border-zinc-400">
                <span>Total Payable:</span>
                <span>৳ {lastCompletedOrder.totalAmount}</span>
              </div>
              <div className="flex justify-between text-[10px] text-zinc-600 pt-1">
                <span>Paid via {lastCompletedOrder.paymentMethod}:</span>
                <span>৳ {lastCompletedOrder.paidAmount || lastCompletedOrder.totalAmount}</span>
              </div>
              {lastCompletedOrder.changeAmount > 0 ? (
                <div className="flex justify-between text-[10px] text-zinc-600">
                  <span>Change:</span>
                  <span>৳ {lastCompletedOrder.changeAmount}</span>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="text-center text-[10px] text-zinc-500 pt-3 border-t border-dashed border-zinc-400">
              Thank you for dining with Classio!
              <br />
              Please visit again.
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl bg-black text-white font-bold flex items-center justify-center gap-1.5 text-xs hover:bg-zinc-800"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Bill</span>
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="py-2 px-4 rounded-xl bg-zinc-200 text-black font-bold text-xs hover:bg-zinc-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Quick Edit Product Modal for Cashier & Owner */}
      <EditProductModal
        item={editingItem}
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        onSuccess={handleItemUpdated}
      />
    </div>
  );
}
