import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { CheckCircle2, Clock, ChefHat, Bike, ShieldCheck, ArrowRight } from 'lucide-react';

export default function OrderTrackingPage() {
  const { token } = useParams();
  const { t, lang } = useLanguage();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Load from sessionStorage if placed in this session, or mock for tracking
    try {
      const saved = sessionStorage.getItem('classio_last_order');
      if (saved) {
        setOrder(JSON.parse(saved));
      } else {
        setOrder({
          token,
          ref: '#CLS-89214',
          total: 830,
          status: 'Confirmed',
          paymentStatus: 'Paid',
          fulfillmentType: 'Delivery',
          createdAt: new Date().toISOString()
        });
      }
    } catch {
      // fallback
    }
  }, [token]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      {/* Success banner */}
      <div className="bg-surface-card rounded-3xl p-6 sm:p-8 border border-surface-elevated text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white">
          {t('orderSuccessTitle')}
        </h1>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-elevated text-xs font-mono text-zinc-300 border border-zinc-700">
          <span>{t('orderRef')}:</span>
          <strong className="text-brand-primary-400 text-sm">{order?.ref || '#CLS-89214'}</strong>
        </div>

        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          {lang === 'bn'
            ? 'আপনার অর্ডারটি নিরাপদে রেকর্ড করা হয়েছে। নিচের স্ট্যাটাস টাইমলাইন থেকে লাইভ অগ্রগতি দেখুন।'
            : 'Your order is recorded securely. Track preparation and delivery status below.'}
        </p>
      </div>

      {/* Progress Timeline */}
      <div className="bg-surface-card rounded-3xl p-6 sm:p-8 border border-surface-elevated space-y-6">
        <h3 className="text-base font-bold text-white">
          {lang === 'bn' ? 'অর্ডার অগ্রগতি স্ট্যাটাস' : 'Fulfillment Status'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { step: '1', title: t('statusPlaced'), desc: 'Received', icon: Clock, active: true },
            { step: '2', title: t('statusConfirmed'), desc: 'Kitchen Queued', icon: ChefHat, active: true },
            { step: '3', title: t('statusPrep'), desc: 'Cooking', icon: ChefHat, active: false },
            { step: '4', title: t('statusReady'), desc: 'Ready / Dispatched', icon: Bike, active: false },
          ].map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all ${
                  s.active
                    ? 'bg-brand-primary-500/10 border-brand-primary-500 text-white'
                    : 'bg-surface-elevated border-zinc-800 text-zinc-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-zinc-400">Step {s.step}</span>
                  <Icon className={`w-4 h-4 ${s.active ? 'text-brand-primary-400' : 'text-zinc-600'}`} />
                </div>
                <h4 className="text-xs font-extrabold">{s.title}</h4>
                <p className="text-[10px] text-zinc-400 mt-0.5">{s.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-surface-elevated border border-surface-elevated flex items-center justify-between text-xs">
          <span className="text-zinc-400">{t('paymentMethod')}:</span>
          <span className="font-bold text-brand-primary-400">
            {order?.paymentMethod || 'Cash'} — {order?.paymentStatus || 'Verification Pending'}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-center gap-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-card hover:bg-surface-elevated text-white border border-surface-elevated text-xs font-bold transition-all"
        >
          <span>{lang === 'bn' ? 'আরও খাবার অর্ডার করুন' : 'Order More Food'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
