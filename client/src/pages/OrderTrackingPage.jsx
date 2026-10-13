import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  CheckCircle2, Clock, ChefHat, Bike, ShieldCheck, ArrowRight,
  Loader2, Package, MapPin, CreditCard, Phone, User, ReceiptText
} from 'lucide-react';
import { trackOrder } from '../services/orderService';

const STATUS_STEPS = [
  { key: 'Placed',     titleKey: 'statusPlaced',    desc: { bn: 'অর্ডার রেকর্ড হয়েছে',  en: 'Order received'      }, icon: Package  },
  { key: 'Confirmed',  titleKey: 'statusConfirmed',  desc: { bn: 'কিচেনে পাঠানো হয়েছে', en: 'Sent to kitchen'     }, icon: ChefHat  },
  { key: 'Preparing',  titleKey: 'statusPrep',       desc: { bn: 'রান্না হচ্ছে',         en: 'Being prepared'     }, icon: ChefHat  },
  { key: 'Ready',      titleKey: 'statusReady',      desc: { bn: 'রেডি / ডেসপ্যাচ',     en: 'Ready / Dispatched' }, icon: Bike     },
];
const STATUS_ORDER = { Placed: 1, Confirmed: 2, Preparing: 3, Ready: 4, Completed: 4 };

export default function OrderTrackingPage() {
  const { token } = useParams();
  const { t, lang } = useLanguage();
  const [order, setOrder] = useState(null);
  const [isFetchingRemote, setIsFetchingRemote] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadOrder() {
      try {
        const saved = sessionStorage.getItem('classio_last_order');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.token === token) setOrder(parsed);
        }
      } catch (e) { /* ignore */ }

      if (token) {
        setIsFetchingRemote(true);
        try {
          const res = await trackOrder(token);
          if (isMounted && res?.success && res.data) {
            setOrder((prev) => ({
              ...prev, ...res.data,
              ref: res.data.orderRef, status: res.data.orderStatus, total: res.data.totalAmount,
            }));
          }
        } catch (err) {
          console.warn('[OrderTracking] Remote unavailable:', err?.message);
        } finally {
          if (isMounted) setIsFetchingRemote(false);
        }
      }
    }
    loadOrder();
    return () => { isMounted = false; };
  }, [token]);

  const activeLevel = STATUS_ORDER[order?.status || 'Placed'] || 1;

  const paymentStatusColor = (s) => {
    if (!s) return 'text-zinc-400';
    if (s === 'Paid') return 'text-emerald-400';
    if (s === 'Unpaid') return 'text-rose-400';
    return 'text-yellow-400';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6 pb-24">

      {/* Success Card */}
      <div className="bg-surface-card rounded-3xl p-7 sm:p-10 border border-surface-elevated text-center relative overflow-hidden">
        {/* BG decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="w-18 h-18 w-[72px] h-[72px] rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center mb-5 ring-4 ring-emerald-500/10">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">
            {t('orderSuccessTitle')}
          </h1>
          <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-5">
            {lang === 'bn'
              ? 'আপনার অর্ডারটি নিরাপদে রেকর্ড হয়েছে। নিচে অর্ডারের বিস্তারিত ও লাইভ স্ট্যাটাস দেখুন।'
              : 'Your order is securely recorded. Track preparation and delivery status below.'}
          </p>

          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-surface-elevated text-sm font-mono text-zinc-300 border border-zinc-700">
            <ReceiptText className="w-4 h-4 text-brand-primary-400" />
            <span className="text-zinc-400">{t('orderRef')}:</span>
            <strong className="text-brand-primary-400">{order?.ref || '#CLS-89214'}</strong>
          </div>
        </div>
      </div>

      {/* Progress Timeline */}
      <div className="bg-surface-card rounded-3xl p-6 sm:p-8 border border-surface-elevated">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-white">
            {lang === 'bn' ? 'অর্ডার প্রগ্রেস' : 'Order Progress'}
          </h3>
          {isFetchingRemote && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{lang === 'bn' ? 'আপডেট হচ্ছে...' : 'Refreshing...'}</span>
            </div>
          )}
        </div>

        {/* Desktop: horizontal stepper */}
        <div className="hidden sm:flex items-start gap-0">
          {STATUS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = (idx + 1) <= activeLevel;
            const isCurrent = (idx + 1) === activeLevel;
            return (
              <React.Fragment key={step.key}>
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    active
                      ? isCurrent
                        ? 'bg-brand-primary-500 border-brand-primary-500 text-black scale-110 shadow-lg shadow-brand-primary-500/40'
                        : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-surface-elevated border-zinc-700 text-zinc-600'
                  }`}>
                    {active && !isCurrent ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <p className={`text-xs font-bold mt-2 text-center ${active ? 'text-white' : 'text-zinc-600'}`}>
                    {t(step.titleKey)}
                  </p>
                  <p className="text-[10px] text-zinc-500 text-center mt-0.5">
                    {lang === 'bn' ? step.desc.bn : step.desc.en}
                  </p>
                </div>
                {idx < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mt-5 mx-1 rounded-full transition-all ${
                    (idx + 1) < activeLevel ? 'bg-emerald-500' : 'bg-surface-elevated'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile: vertical stepper */}
        <div className="sm:hidden space-y-4">
          {STATUS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = (idx + 1) <= activeLevel;
            const isCurrent = (idx + 1) === activeLevel;
            return (
              <div key={step.key} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shrink-0 ${
                    active
                      ? isCurrent ? 'bg-brand-primary-500 border-brand-primary-500 text-black' : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-surface-elevated border-zinc-700 text-zinc-600'
                  }`}>
                    {active && !isCurrent ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  {idx < STATUS_STEPS.length - 1 && (
                    <div className={`w-0.5 h-6 mt-1 ${(idx + 1) < activeLevel ? 'bg-emerald-500' : 'bg-surface-elevated'}`} />
                  )}
                </div>
                <div className="pt-1.5">
                  <p className={`text-sm font-bold ${active ? 'text-white' : 'text-zinc-600'}`}>{t(step.titleKey)}</p>
                  <p className="text-xs text-zinc-500">{lang === 'bn' ? step.desc.bn : step.desc.en}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details Card */}
      {order && (
        <div className="bg-surface-card rounded-3xl p-6 sm:p-8 border border-surface-elevated space-y-5">
          <h3 className="text-base font-bold text-white">{lang === 'bn' ? 'অর্ডার বিবরণ' : 'Order Details'}</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Customer */}
            {order.customer?.name && (
              <div className="flex items-start gap-3 p-3.5 bg-surface-elevated rounded-xl">
                <User className="w-4 h-4 text-brand-primary-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-zinc-400 font-semibold">{lang === 'bn' ? 'নাম' : 'Name'}</p>
                  <p className="text-white font-bold mt-0.5">{order.customer.name}</p>
                </div>
              </div>
            )}
            {order.customer?.phone && (
              <div className="flex items-start gap-3 p-3.5 bg-surface-elevated rounded-xl">
                <Phone className="w-4 h-4 text-brand-primary-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-zinc-400 font-semibold">{lang === 'bn' ? 'মোবাইল' : 'Phone'}</p>
                  <p className="text-white font-bold mt-0.5">{order.customer.phone}</p>
                </div>
              </div>
            )}
            {/* Payment */}
            <div className="flex items-start gap-3 p-3.5 bg-surface-elevated rounded-xl">
              <CreditCard className="w-4 h-4 text-brand-primary-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400 font-semibold">{t('paymentMethod')}</p>
                <p className="text-white font-bold mt-0.5">{order.paymentMethod || 'Cash'}</p>
                <p className={`font-bold mt-0.5 ${paymentStatusColor(order.paymentStatus)}`}>
                  {order.paymentStatus || 'Pending'}
                </p>
              </div>
            </div>
            {/* Delivery type */}
            <div className="flex items-start gap-3 p-3.5 bg-surface-elevated rounded-xl">
              <MapPin className="w-4 h-4 text-brand-primary-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400 font-semibold">{lang === 'bn' ? 'ফুলফিলমেন্ট' : 'Fulfillment'}</p>
                <p className="text-white font-bold mt-0.5">{order.fulfillmentType || 'Takeaway'}</p>
                {order.customer?.address && <p className="text-zinc-400 mt-0.5">{order.customer.address}</p>}
              </div>
            </div>
          </div>

          {/* Total */}
          {order.total && (
            <div className="flex items-center justify-between p-4 bg-brand-primary-500/10 border border-brand-primary-500/20 rounded-xl">
              <span className="text-sm font-bold text-zinc-300">{t('totalPayable')}</span>
              <span className="text-lg font-black text-brand-primary-400">৳ {order.total}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <Link to="/menu"
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all shadow-lg shadow-brand-primary-500/25 active:scale-95">
          <span>{lang === 'bn' ? 'আরও অর্ডার করুন' : 'Order More Food'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-white border border-surface-elevated font-semibold text-sm transition-colors">
          {lang === 'bn' ? 'হোমপেজে ফিরুন' : 'Back to Home'}
        </Link>
      </div>
    </div>
  );
}
