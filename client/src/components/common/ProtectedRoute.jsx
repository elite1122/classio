import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldAlert, ArrowLeft, Home, Store, ShieldCheck } from 'lucide-react';

/**
 * Role-Based Access Control ProtectedRoute Component
 *
 * @param {Array<string>} allowedRoles - Roles allowed to access the route (e.g. ['Owner', 'Cashier'])
 * @param {boolean} requireCustomerAuth - If true, requires customer or staff login
 * @param {React.ReactNode} children - Target component
 */
export default function ProtectedRoute({ children, allowedRoles = [], requireCustomerAuth = false }) {
  const { user, isAuthenticated } = useAuth();
  const { lang } = useLanguage();
  const location = useLocation();

  // 1. Not Authenticated
  if (!isAuthenticated || !user) {
    const isStaffRoute = location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/pos') ||
      location.pathname.startsWith('/kitchen');

    const redirectPortal = isStaffRoute ? 'staff' : 'customer';

    return (
      <Navigate
        to={`/login?portal=${redirectPortal}`}
        state={{ from: location }}
        replace
      />
    );
  }

  // 2. Owner has universal access to all routes
  if (user.role === 'Owner') {
    return children;
  }

  // 3. Customer-specific check (for checkout)
  if (requireCustomerAuth) {
    // Any authenticated user (Customer, Cashier, Owner) can checkout
    return children;
  }

  // 4. Role Authorization check
  const isAuthorized = allowedRoles.length === 0 || allowedRoles.includes(user.role);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-surface-pitch text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface-card border border-rose-500/30 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-rose-500/10 blur-3xl pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center mb-5 ring-4 ring-rose-500/10">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <span className="text-xs font-bold text-rose-400 uppercase tracking-widest block mb-1">
            {lang === 'bn' ? 'অ্যাক্সেস সংরক্ষিত' : 'Restricted Access'}
          </span>
          <h2 className="text-2xl font-black text-white mb-3">
            {lang === 'bn' ? 'অনুমতি নেই (Access Denied)' : 'Unauthorized Area'}
          </h2>

          <p className="text-xs text-zinc-400 leading-relaxed mb-6">
            {lang === 'bn'
              ? `আপনার বর্তমান ভূমিকা '${user.role || 'User'}'। এই পেজটি শুধুমাত্র অনুমোদিত স্টাফদের জন্য সংরক্ষিত।`
              : `Your current role is '${user.role || 'User'}'. This section is restricted to authorized personnel.`}
          </p>

          <div className="p-3 bg-surface-elevated rounded-xl border border-zinc-800 text-xs text-zinc-400 mb-6 flex items-center justify-between">
            <span>{lang === 'bn' ? 'প্রয়োজনীয় রোল:' : 'Required Role:'}</span>
            <span className="font-bold text-white font-mono">{allowedRoles.join(', ')}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {user.role === 'Cashier' && (
              <Link
                to="/pos"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-xs transition-all"
              >
                <Store className="w-4 h-4" />
                <span>{lang === 'bn' ? 'পিওএস টার্মিনালে যান' : 'Go to POS'}</span>
              </Link>
            )}

            {user.role === 'Kitchen' && (
              <Link
                to="/kitchen"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition-all"
              >
                <span>{lang === 'bn' ? 'কিচেন স্ক্রিনে যান' : 'Go to Kitchen KDS'}</span>
              </Link>
            )}

            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-surface-elevated hover:bg-surface-card border border-zinc-700 text-zinc-300 hover:text-white font-bold text-xs transition-all"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'bn' ? 'হোমপেজ' : 'Home'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
