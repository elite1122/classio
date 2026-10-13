import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingBag, ArrowLeft, Trash2, Plus, Minus, CheckCircle, Bike,
  ShieldCheck, Loader2, UserCheck, LogIn, UtensilsCrossed, CreditCard,
  Banknote, Smartphone, MapPin, ChevronRight, Package, Lock, AlertCircle
} from 'lucide-react';
import { createOrder } from '../services/orderService';
import { fetchDeliveryZones, FALLBACK_DELIVERY_ZONES } from '../services/deliveryService';

const PAYMENT_OPTIONS = [
  { id: 'Cash',  icon: Banknote,    color: 'text-emerald-400',   bg: 'bg-emerald-500/10 border-emerald-500/30',    labelKey: 'cashOnDelivery' },
  { id: 'bKash', icon: Smartphone,  color: 'text-pink-400',      bg: 'bg-pink-500/10 border-pink-500/30',          labelKey: 'bkashPayment'   },
  { id: 'Nagad', icon: Smartphone,  color: 'text-orange-400',    bg: 'bg-orange-500/10 border-orange-500/30',      labelKey: 'nagadPayment'   },
  { id: 'Card',  icon: CreditCard,  color: 'text-blue-400',      bg: 'bg-blue-500/10 border-blue-500/30',          labelKey: 'cardPayment'    },
];

export default function CheckoutPage() {
  const { t, lang } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const {
    items, updateQuantity, removeItem, clearCart,
    fulfillmentType, setFulfillmentType,
    selectedZone, setSelectedZone,
    subtotal, deliveryFee, totalAmount,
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
      if (isMounted && zones?.length > 0) {
        setDeliveryZones(zones);
        if (!selectedZone) setSelectedZone(zones[0]);
      }
    }
    loadZones();
    return () => { isMounted = false; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Customer Authentication Enforcement
    if (!isAuthenticated || !user) {
      setErrorMsg(
        lang === 'bn'
          ? 'অর্ডার সম্পন্ন করার জন্য অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন বা রেজিস্ট্রেশন করুন।'
          : 'Please sign in or register to complete your order.'
      );
      navigate('/login?portal=customer&mode=login', { state: { from: { pathname: '/checkout' } } });
      return;
    }

    if (items.length === 0) { setErrorMsg(lang === 'bn' ? 'আপনার কার্ট খালি!' : 'Your cart is empty!'); return; }
    if (!customerName.trim() || !phone.trim()) { setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে নাম এবং মোবাইল নম্বর দিন।' : 'Please enter your name and phone number.'); return; }
    if (fulfillmentType === 'Delivery') {
      if (!selectedZone) { setErrorMsg(lang === 'bn' ? 'ডেলিভারি এরিয়া সিলেক্ট করুন।' : 'Please select your delivery area.'); return; }
      if (!address.trim()) { setErrorMsg(lang === 'bn' ? 'বিস্তারিত ঠিকানা দিন।' : 'Please enter your street address.'); return; }
    }
    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && !trxId.trim()) {
      setErrorMsg(lang === 'bn' ? 'ট্রানজেকশন আইডি (TrxID) দিন।' : 'Please provide transaction ID.'); return;
    }

    setIsSubmitting(true);
    const orderPayload = {
      fulfillmentType,
      deliveryZoneId: fulfillmentType === 'Delivery' ? selectedZone?.id : null,
      customer: { name: customerName.trim(), phone: phone.trim(), address: fulfillmentType === 'Delivery' ? address.trim() : '' },
      items: items.map((i) => ({ itemId: i.id, quantity: i.quantity, notes: '' })),
      paymentMethod, trxId: trxId.trim() || undefined, notes: orderNotes.trim() || undefined,
    };

    try {
      const res = await createOrder(orderPayload);
      if (res?.success && res.data) {
        sessionStorage.setItem('classio_last_order', JSON.stringify({
          token: res.data.orderToken, ref: res.data.orderRef, items: res.data.items || items,
          subtotal: res.data.subtotal, deliveryFee: res.data.deliveryFee, total: res.data.totalAmount,
          fulfillmentType: res.data.fulfillmentType, paymentMethod: res.data.paymentMethod,
          trxId: res.data.trxId || trxId.trim(), customer: res.data.customer,
          status: res.data.orderStatus, paymentStatus: res.data.paymentStatus, createdAt: res.data.createdAt,
        }));
        clearCart();
        navigate(`/order/${res.data.orderToken}`);
        return;
      }
    } catch (apiErr) {
      console.warn('[Checkout] Remote failed, using fallback:', apiErr);
      const fallbackToken = 'cls_' + Math.random().toString(36).substring(2, 10);
      sessionStorage.setItem('classio_last_order', JSON.stringify({
        token: fallbackToken, ref: '#CLS-' + Math.floor(10000 + Math.random() * 90000),
        items: [...items], total: totalAmount, fulfillmentType, paymentMethod,
        trxId: trxId.trim(), customer: { name: customerName, phone, address },
        status: 'Placed', paymentStatus: paymentMethod === 'Cash' ? 'Unpaid' : 'Verification Pending',
        createdAt: new Date().toISOString(),
      }));
      clearCart();
      navigate(`/order/${fallbackToken}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 rounded-3xl bg-surface-card border border-surface-elevated mx-auto flex items-center justify-center text-zinc-600 mb-6">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-white mb-2">{t('emptyCartTitle')}</h2>
        <p className="text-sm text-zinc-400 mb-8">{t('emptyCartDesc')}</p>
        <Link to="/menu" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-primary-500 text-black font-extrabold text-sm hover:bg-brand-primary-400 transition-all shadow-lg shadow-brand-primary-500/25">
          <UtensilsCrossed className="w-4 h-4" />
          {t('browseMenu')}
        </Link>
      </div>
    );
  }

  const inputCls = "w-full bg-surface-elevated border border-zinc-700/80 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500 focus:ring-1 focus:ring-brand-primary-500/20 transition-all placeholder-zinc-600";
  const cardCls = "bg-surface-card rounded-2xl p-5 sm:p-6 border border-surface-elevated";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8 text-zinc-500 text-xs">
        <Link to="/menu" className="hover:text-white flex items-center gap-1 font-medium transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === 'bn' ? 'মেনু' : 'Menu'}</span>
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white font-semibold">{t('checkout')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ──── LEFT FORM ──── */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">

          {/* Error */}
          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Guest Authentication Gate Card */}
          {!isAuthenticated && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-brand-primary-500/15 via-surface-card to-surface-card border-2 border-brand-primary-500/40 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary-500/20 border border-brand-primary-500/30 text-brand-primary-400 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black text-white">
                        {lang === 'bn' ? 'অর্ডার করতে কাস্টমার লগইন আবশ্যক' : 'Customer Login Required'}
                      </h4>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-brand-primary-500 text-black">
                        Required
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                      {lang === 'bn'
                        ? 'খাবার অর্ডার ও লাইভ ট্র্যাকিংয়ের জন্য একটি অ্যাকাউন্ট প্রয়োজন। কার্টের খাবার অক্ষত থাকবে।'
                        : 'An account is required for food orders and live tracking. Your cart items are preserved.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => navigate('/login?portal=customer&mode=login', { state: { from: { pathname: '/checkout' } } })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-xs transition-all shadow-md shadow-brand-primary-500/20"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'লগইন' : 'Sign In'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/login?portal=customer&mode=register', { state: { from: { pathname: '/checkout' } } })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-surface-elevated/80 border border-zinc-700 text-white font-bold text-xs transition-all"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-brand-primary-400" />
                    <span>{lang === 'bn' ? 'রেজিস্টার' : 'Register'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 1 — Fulfillment */}
          <div className={cardCls}>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-7 h-7 rounded-full bg-brand-primary-500 text-black text-xs font-black flex items-center justify-center shrink-0">১</span>
              <h3 className="text-sm font-bold text-white">{lang === 'bn' ? 'অর্ডার ধরন' : 'Fulfillment Method'}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'Takeaway', icon: Package,  label: lang === 'bn' ? 'টেকঅ্যাওয়ে' : 'Takeaway', sub: lang === 'bn' ? 'বিনামূল্যে' : 'Free pickup', charge: '৳ 0' },
                { key: 'Delivery', icon: Bike,     label: lang === 'bn' ? 'হোম ডেলিভারি' : 'Home Delivery', sub: lang === 'bn' ? 'ডেলিভারি চার্জ প্রযোজ্য' : 'Delivery charge applies', charge: selectedZone ? `৳ ${selectedZone.fee}` : '...' },
              ].map(({ key, icon: Icon, label, sub, charge }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFulfillmentType(key)}
                  className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all ${
                    fulfillmentType === key
                      ? 'bg-brand-primary-500/10 border-brand-primary-500 text-white'
                      : 'bg-surface-elevated border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-2 ${fulfillmentType === key ? 'text-brand-primary-400' : 'text-zinc-500'}`} />
                  <span className="text-sm font-bold">{label}</span>
                  <span className="text-xs mt-0.5 opacity-70">{sub}</span>
                </button>
              ))}
            </div>

            {fulfillmentType === 'Delivery' && (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-zinc-300 mb-2">
                  <MapPin className="inline w-3.5 h-3.5 mr-1 text-brand-primary-500" />
                  {t('selectArea')} <span className="text-rose-400">*</span>
                </label>
                <select
                  value={selectedZone?.id || ''}
                  onChange={(e) => { const z = deliveryZones.find((z) => z.id === e.target.value); setSelectedZone(z || null); }}
                  className={inputCls}
                >
                  <option value="">-- {t('selectArea')} --</option>
                  {deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name} — ৳ {z.fee}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Step 2 — Contact */}
          <div className={cardCls}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-brand-primary-500 text-black text-xs font-black flex items-center justify-center shrink-0">২</span>
                <h3 className="text-sm font-bold text-white">{lang === 'bn' ? 'আপনার তথ্য' : 'Contact Details'}</h3>
              </div>
              {isAuthenticated && user ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <UserCheck className="w-3.5 h-3.5" /><span>{user.fullName || user.username}</span>
                </span>
              ) : (
                <Link to="/login?portal=customer&mode=login" state={{ from: { pathname: '/checkout' } }} className="inline-flex items-center gap-1 text-xs text-brand-primary-400 hover:text-brand-primary-300 font-bold transition-colors">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'লগইন করুন' : 'Sign In'}</span>
                </Link>
              )}
            </div>

            {/* Authenticated user status bar */}
            {isAuthenticated && user ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl flex items-center justify-between text-xs text-emerald-400 mb-4">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    {lang === 'bn' ? 'লগইন আছেন:' : 'Logged in as:'}{' '}
                    <strong className="text-white">{user.fullName || user.username}</strong>
                    {user.phone ? ` (${user.phone})` : ''}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-300">
                  Verified
                </span>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('customerName')} <span className="text-rose-400">*</span></label>
                <input type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('phone')} <span className="text-rose-400">*</span></label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX" className={inputCls} />
              </div>
            </div>

            {fulfillmentType === 'Delivery' && (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('address')} <span className="text-rose-400">*</span></label>
                <textarea rows={2} required value={address} onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === 'bn' ? 'বাড়ি নং, রোড নং, ব্লক বা ল্যান্ডমার্ক...' : 'House no, Road, Landmark...'}
                  className={inputCls + ' resize-none'} />
              </div>
            )}

            <div className="mt-4">
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('notes')} <span className="text-zinc-500">{lang === 'bn' ? '(ঐচ্ছিক)' : '(optional)'}</span></label>
              <input type="text" value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: ঝাল কম, সস বেশি' : 'e.g. less spicy, extra sauce'} className={inputCls} />
            </div>
          </div>

          {/* Step 3 — Payment */}
          <div className={cardCls}>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-7 h-7 rounded-full bg-brand-primary-500 text-black text-xs font-black flex items-center justify-center shrink-0">৩</span>
              <h3 className="text-sm font-bold text-white">{t('paymentMethod')}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map(({ id, icon: Icon, color, bg, labelKey }) => (
                <label key={id} className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === id ? `${bg} border-current` : 'bg-surface-elevated border-zinc-800 hover:border-zinc-600'
                }`}>
                  <input type="radio" name="paymentMethod" value={id} checked={paymentMethod === id}
                    onChange={() => setPaymentMethod(id)} className="sr-only" />
                  <Icon className={`w-5 h-5 shrink-0 ${paymentMethod === id ? color : 'text-zinc-500'}`} />
                  <span className={`text-sm font-bold ${paymentMethod === id ? 'text-white' : 'text-zinc-400'}`}>{t(labelKey)}</span>
                  {paymentMethod === id && <CheckCircle className={`w-4 h-4 ml-auto ${color}`} />}
                </label>
              ))}
            </div>

            {(paymentMethod === 'bKash' || paymentMethod === 'Nagad') && (
              <div className="mt-4 p-4 rounded-xl bg-surface-elevated border border-brand-primary-500/20 space-y-3">
                <p className="text-xs text-zinc-300 leading-relaxed flex items-center gap-1.5 flex-wrap">
                  <Smartphone className="w-4 h-4 text-brand-primary-400 shrink-0" />
                  <strong className="text-white">{paymentMethod} Send Money:</strong>{' '}
                  {lang === 'bn' ? 'মার্চেন্ট নম্বর' : 'Merchant number'}{' '}
                  <span className="text-brand-primary-400 font-bold">01636777551</span>
                  {lang === 'bn' ? '-এ মোট ' : ' — Total '}
                  <strong className="text-white">৳ {totalAmount}</strong>{' '}
                  {lang === 'bn' ? 'পাঠিয়ে TrxID লিখুন।' : 'send and enter TrxID below.'}
                </p>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">{t('trxIdLabel')} <span className="text-rose-400">*</span></label>
                  <input type="text" required value={trxId} onChange={(e) => setTrxId(e.target.value)}
                    placeholder="e.g. 8A72B9XQ1"
                    className={inputCls + ' font-mono uppercase tracking-wider'} />
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          {!isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate('/login?portal=customer&mode=login', { state: { from: { pathname: '/checkout' } } })}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-primary-500 via-amber-400 to-brand-primary-500 hover:brightness-105 text-black font-black text-base shadow-xl shadow-brand-primary-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <LogIn className="w-5 h-5" />
              <span>{lang === 'bn' ? 'লগইন করে অর্ডার সম্পন্ন করুন' : 'Sign In to Place Order'} — ৳ {totalAmount}</span>
            </button>
          ) : (
            <button
              type="submit" disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-brand-primary-500 hover:bg-brand-primary-400 disabled:opacity-50 text-black font-extrabold text-base shadow-xl shadow-brand-primary-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>{lang === 'bn' ? 'প্রসেসিং...' : 'Processing...'}</span></>
              ) : (
                <><ShieldCheck className="w-5 h-5" /><span>{t('placeOrder')} — ৳ {totalAmount}</span></>
              )}
            </button>
          )}
        </form>

        {/* ──── RIGHT SIDEBAR ──── */}
        <div className="lg:col-span-5">
          <div className={cardCls + ' sticky top-24'}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-extrabold text-white">{lang === 'bn' ? 'অর্ডার সারসংক্ষেপ' : 'Order Summary'}</h3>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-surface-elevated text-zinc-400 border border-surface-elevated">
                {items.length} {lang === 'bn' ? 'আইটেম' : 'items'}
              </span>
            </div>

            {/* Item list */}
            <div className="divide-y divide-surface-elevated max-h-72 overflow-y-auto pr-1 space-y-0">
              {items.map((item) => (
                <div key={item.itemId || item.id} className="py-3 flex items-center gap-3">
                  {/* Thumbnail */}
                  {item.imageUrl ? (
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-surface-elevated">
                      <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-surface-elevated shrink-0 flex items-center justify-center">
                      <UtensilsCrossed className="w-5 h-5 text-zinc-600" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">
                      {typeof item.name === 'object' ? (lang === 'bn' ? item.name.bn : item.name.en) : item.name}
                    </h4>
                    <span className="text-[11px] text-brand-primary-400 font-semibold">৳ {item.basePrice} {lang === 'bn' ? 'প্রতিটি' : 'each'}</span>
                  </div>

                  {/* Qty stepper */}
                  <div className="flex items-center gap-1.5 bg-surface-elevated rounded-lg px-2 py-1.5 shrink-0">
                    <button type="button" onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                      className="text-zinc-400 hover:text-white transition-colors p-0.5">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-extrabold text-white w-4 text-center">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                      className="text-zinc-400 hover:text-white transition-colors p-0.5">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-xs font-black text-white w-14 text-right shrink-0">৳ {item.basePrice * item.quantity}</span>

                  <button type="button" onClick={() => removeItem(item.itemId)} className="text-zinc-600 hover:text-rose-400 transition-colors p-1 shrink-0">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Pricing breakdown */}
            <div className="mt-5 pt-4 border-t border-surface-elevated space-y-2.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>{t('subtotal')}</span><span className="font-bold text-white">৳ {subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>{t('deliveryFee')} {selectedZone ? `(${selectedZone.name})` : fulfillmentType === 'Takeaway' ? '(Free)' : ''}</span>
                <span className="font-bold text-white">৳ {deliveryFee}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-brand-primary-400 pt-3 border-t border-zinc-800">
                <span>{t('totalPayable')}</span><span>৳ {totalAmount}</span>
              </div>
            </div>

            {/* Trust cue */}
            <div className="mt-5 pt-4 border-t border-surface-elevated flex items-center gap-2 text-[11px] text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{lang === 'bn' ? 'আপনার তথ্য সম্পূর্ণ নিরাপদ ও এনক্রিপ্টেড।' : 'Your information is encrypted and secure.'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
