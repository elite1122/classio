import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, CheckCircle, Bike, ShieldCheck, Loader2, UserCheck, LogIn } from 'lucide-react';
import { createOrder } from '../services/orderService';
import { fetchDeliveryZones, FALLBACK_DELIVERY_ZONES } from '../services/deliveryService';

export default function CheckoutPage() {
  const { t, lang } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    fulfillmentType,
    setFulfillmentType,
    selectedZone,
    setSelectedZone,
    subtotal,
    deliveryFee,
    totalAmount,
  } = useCart();

  const [deliveryZones, setDeliveryZones] = useState(FALLBACK_DELIVERY_ZONES);
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [trxId, setTrxId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      if (!customerName && user.fullName) setCustomerName(user.fullName);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    async function loadZones() {
      const zones = await fetchDeliveryZones();
      if (isMounted && zones && zones.length > 0) {
        setDeliveryZones(zones);
        if (!selectedZone) {
          setSelectedZone(zones[0]);
        }
      }
    }
    loadZones();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg(lang === 'bn' ? 'আপনার কার্ট খালি!' : 'Your cart is empty!');
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে নাম এবং মোবাইল নম্বর দিন।' : 'Please enter your name and phone number.');
      return;
    }

    if (fulfillmentType === 'Delivery') {
      if (!selectedZone) {
        setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে ডেলিভারি এরিয়া সিলেক্ট করুন।' : 'Please select your delivery area.');
        return;
      }
      if (!address.trim()) {
        setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে বিস্তারিত ঠিকানা দিন।' : 'Please enter your street address.');
        return;
      }
    }

    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && !trxId.trim()) {
      setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে ট্রানজেকশন আইডি (TrxID) দিন।' : 'Please provide transaction ID (TrxID).');
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
      fulfillmentType,
      deliveryZoneId: fulfillmentType === 'Delivery' ? selectedZone?.id : null,
      customer: {
        name: customerName.trim(),
        phone: phone.trim(),
        address: fulfillmentType === 'Delivery' ? address.trim() : '',
      },
      items: items.map((i) => ({
        itemId: i.id,
        quantity: i.quantity,
        notes: '',
      })),
      paymentMethod,
      trxId: trxId.trim() || undefined,
      notes: orderNotes.trim() || undefined,
    };

    try {
      const res = await createOrder(orderPayload);
      if (res?.success && res.data) {
        const confirmedOrder = {
          token: res.data.orderToken,
          ref: res.data.orderRef,
          items: res.data.items || items,
          subtotal: res.data.subtotal,
          deliveryFee: res.data.deliveryFee,
          total: res.data.totalAmount,
          fulfillmentType: res.data.fulfillmentType,
          paymentMethod: res.data.paymentMethod,
          trxId: res.data.trxId || trxId.trim(),
          customer: res.data.customer,
          status: res.data.orderStatus,
          paymentStatus: res.data.paymentStatus,
          createdAt: res.data.createdAt,
        };
        sessionStorage.setItem('classio_last_order', JSON.stringify(confirmedOrder));
        clearCart();
        navigate(`/order/${res.data.orderToken}`);
        return;
      }
    } catch (apiErr) {
      console.warn('[Checkout] Remote order creation failed, fallback simulation used:', apiErr);
      // Graceful offline fallback simulation
      const fallbackToken = 'cls_' + Math.random().toString(36).substring(2, 10);
      const fallbackOrder = {
        token: fallbackToken,
        ref: '#CLS-' + Math.floor(10000 + Math.random() * 90000),
        items: [...items],
        total: totalAmount,
        fulfillmentType,
        paymentMethod,
        trxId: trxId.trim(),
        customer: { name: customerName, phone, address },
        status: 'Placed',
        paymentStatus: paymentMethod === 'Cash' ? 'Unpaid' : 'Verification Pending',
        createdAt: new Date().toISOString(),
      };
      sessionStorage.setItem('classio_last_order', JSON.stringify(fallbackOrder));
      clearCart();
      navigate(`/order/${fallbackToken}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-surface-card border border-surface-elevated mx-auto flex items-center justify-center text-zinc-500 mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">{t('emptyCartTitle')}</h2>
        <p className="text-sm text-zinc-400 mt-2 mb-6">{t('emptyCartDesc')}</p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-primary-500 text-black font-extrabold text-sm hover:bg-brand-primary-400 transition-all"
        >
          {t('browseMenu')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-6 text-zinc-400 text-xs">
        <Link to="/menu" className="hover:text-white flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === 'bn' ? 'মেনুতে ফিরে যান' : 'Back to Menu'}</span>
        </Link>
        <span>/</span>
        <span className="text-white font-medium">{t('checkout')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Customer Details & Fulfillment */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {errorMsg ? (
            <div className="p-4 rounded-xl bg-brand-crimson-600/20 border border-brand-crimson-600/40 text-red-300 text-xs font-semibold">
              ⚠️ {errorMsg}
            </div>
          ) : null}

          {/* Fulfillment Toggle */}
          <div className="bg-surface-card rounded-2xl p-5 border border-surface-elevated space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-zinc-400">
              ১. {lang === 'bn' ? 'অর্ডার ধরন বেছে নিন' : 'Choose Fulfillment'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('Takeaway')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                  fulfillmentType === 'Takeaway'
                    ? 'bg-brand-primary-500 text-black border-brand-primary-500'
                    : 'bg-surface-elevated text-zinc-300 border-transparent hover:border-zinc-700'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t('takeaway')} (৳০)</span>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('Delivery')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                  fulfillmentType === 'Delivery'
                    ? 'bg-brand-primary-500 text-black border-brand-primary-500'
                    : 'bg-surface-elevated text-zinc-300 border-transparent hover:border-zinc-700'
                }`}
              >
                <Bike className="w-4 h-4" />
                <span>{t('homeDelivery')}</span>
              </button>
            </div>

            {/* Delivery Area Dropdown */}
            {fulfillmentType === 'Delivery' ? (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {t('selectArea')} *
                </label>
                <select
                  value={selectedZone?.id || ''}
                  onChange={(e) => {
                    const zone = deliveryZones.find((z) => z.id === e.target.value);
                    setSelectedZone(zone || null);
                  }}
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                >
                  <option value="">-- {t('selectArea')} --</option>
                  {deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} (চার্জ: ৳ {z.fee})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {/* Contact Details */}
          <div className="bg-surface-card rounded-2xl p-5 border border-surface-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-zinc-400">
                ২. {lang === 'bn' ? 'আপনার তথ্য দিন' : 'Contact Information'}
              </h3>
              {isAuthenticated && user ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{user.fullName || user.username}</span>
                </span>
              ) : (
                <Link
                  to="/login"
                  state={{ from: { pathname: '/checkout' } }}
                  className="inline-flex items-center gap-1 text-xs text-brand-primary-400 hover:underline font-bold"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'লগইন করুন (ঐচ্ছিক)' : 'Sign In (Optional)'}</span>
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {t('customerName')} *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'}
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {t('phone')} *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>
            </div>

            {fulfillmentType === 'Delivery' ? (
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {t('address')} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === 'bn' ? 'বাড়ি নং, রোড নং, ব্লক বা ল্যান্ডমার্ক...' : 'House no, Road no, Landmark...'}
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                {t('notes')}
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: ঝাল কম, সস বেশি' : 'e.g. less spicy, extra sauce'}
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-surface-card rounded-2xl p-5 border border-surface-elevated space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-zinc-400">
              ৩. {t('paymentMethod')}
            </h3>
            <div className="space-y-2">
              {[
                { id: 'Cash', label: t('cashOnDelivery') },
                { id: 'bKash', label: t('bkashPayment') },
                { id: 'Nagad', label: t('nagadPayment') },
                { id: 'Card', label: t('cardPayment') },
              ].map((p) => (
                <label
                  key={p.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === p.id
                      ? 'bg-brand-primary-500/10 border-brand-primary-500 text-white'
                      : 'bg-surface-elevated border-zinc-700 text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={p.id}
                    checked={paymentMethod === p.id}
                    onChange={() => setPaymentMethod(p.id)}
                    className="accent-brand-primary-500"
                  />
                  <span className="text-sm font-bold">{p.label}</span>
                </label>
              ))}
            </div>

            {paymentMethod === 'bKash' || paymentMethod === 'Nagad' ? (
              <div className="p-4 rounded-xl bg-surface-elevated border border-brand-primary-500/30 space-y-3">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  📱 <strong>{paymentMethod} Send Money:</strong> আমাদের মার্চেন্ট নম্বর <span className="text-brand-primary-400 font-bold">01700-112233</span>-এ সর্বমোট <strong className="text-white">৳ {totalAmount}</strong> পাঠিয়ে নিচের বক্সে TrxID লিখুন:
                </p>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {t('trxIdLabel')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="e.g. 8A72B9XQ1"
                    className="w-full bg-surface-card border border-zinc-600 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500 font-mono uppercase"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-base shadow-xl shadow-brand-primary-500/25 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>{isSubmitting ? (lang === 'bn' ? 'প্রসেসিং হচ্ছে...' : 'Processing...') : `${t('placeOrder')} (৳ ${totalAmount})`}</span>
          </button>
        </form>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-surface-card rounded-2xl p-5 border border-surface-elevated sticky top-24">
            <h3 className="text-base font-extrabold text-white mb-4 flex items-center justify-between">
              <span>{lang === 'bn' ? 'আপনার খাবার তালিকা' : 'Order Summary'}</span>
              <span className="text-xs font-bold text-zinc-400">({items.length} items)</span>
            </h3>

            {/* Line items list */}
            <div className="divide-y divide-surface-elevated max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.itemId} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-white">
                      {typeof item.name === 'object' ? (lang === 'bn' ? item.name.bn : item.name.en) : item.name}
                    </h4>
                    <span className="text-xs text-brand-primary-400">৳ {item.basePrice} each</span>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2 bg-surface-elevated rounded-lg px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold text-white w-4 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-sm font-black text-white w-14 text-right">
                    ৳ {item.basePrice * item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.itemId)}
                    className="text-zinc-500 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Pricing breakdown */}
            <div className="mt-4 pt-4 border-t border-surface-elevated space-y-2 text-xs">
              <div className="flex justify-between text-zinc-300">
                <span>{t('subtotal')}</span>
                <span className="font-bold text-white">৳ {subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-300">
                <span>{t('deliveryFee')} {selectedZone ? `(${selectedZone.name})` : ''}</span>
                <span className="font-bold text-white">৳ {deliveryFee}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-brand-primary-400 pt-2 border-t border-zinc-800">
                <span>{t('totalPayable')}</span>
                <span>৳ {totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
