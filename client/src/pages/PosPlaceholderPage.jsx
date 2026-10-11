import React from 'react';
import { Link } from 'react-router-dom';
import { Monitor, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function PosPlaceholderPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-500 mx-auto flex items-center justify-center">
        <Monitor className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-black text-white">POS Counter Terminal</h1>
      <p className="text-sm text-zinc-400 max-w-lg mx-auto">
        This is the foundation route placeholder for the POS module (Phase 6). It will provide fast touch-screen Dine-in, Takeaway, and Delivery order entry, discount controls, and receipt printing.
      </p>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-card border border-surface-elevated text-xs text-zinc-400">
        <ShieldAlert className="w-4 h-4 text-amber-500" />
        <span>Restricted Route: Requires Cashier or Owner session</span>
      </div>
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-white border border-surface-elevated text-xs font-bold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
