import React from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, ArrowLeft, ShieldAlert } from 'lucide-react';

export default function KitchenPlaceholderPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-crimson-600/10 border border-brand-crimson-600/30 text-brand-crimson-600 mx-auto flex items-center justify-center">
        <ChefHat className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-black text-white">Kitchen Display System (KDS)</h1>
      <p className="text-sm text-zinc-400 max-w-lg mx-auto">
        This is the foundation route placeholder for the Kitchen Display System (Phase 7). It will display live confirmed tickets with elapsed timers and daily kitchen output / leftover sheets.
      </p>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-card border border-surface-elevated text-xs text-zinc-400">
        <ShieldAlert className="w-4 h-4 text-amber-500" />
        <span>Restricted Route: Requires Kitchen Chef or Owner session</span>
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
