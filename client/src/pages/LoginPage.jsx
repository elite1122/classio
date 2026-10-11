import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { loginStaff } from '../services/authService';
import { Lock, User, ShieldCheck, ChefHat, Store, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('cashier');
  const [password, setPassword] = useState('Classio@2026');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname || '/pos';

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await loginStaff(username, password);
      if (res?.success && res.data) {
        login(res.data.user, res.data.token);
        if (res.data.user.role === 'Kitchen') {
          navigate('/kitchen');
        } else if (res.data.user.role === 'Owner') {
          navigate('/admin');
        } else {
          navigate(from);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid username or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickRole = (roleUser) => {
    setUsername(roleUser);
    setPassword('Classio@2026');
    setErrorMsg('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-card rounded-3xl p-8 border border-surface-elevated shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-400 mx-auto flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {lang === 'bn' ? 'স্টাফ পোর্টাল লগইন' : 'Staff Portal Login'}
          </h1>
          <p className="text-xs text-zinc-400">
            {lang === 'bn'
              ? 'ক্লাসিও রেস্তোরাঁ ম্যানেজমেন্ট ও পিওএস সিস্টেমে প্রবেশ করুন'
              : 'Sign in to access POS terminal and Admin dashboard'}
          </p>
        </div>

        {/* Quick Demo Role Selector */}
        <div className="p-3 rounded-2xl bg-surface-elevated border border-surface-elevated space-y-2">
          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
            {lang === 'bn' ? 'দ্রুত রোল নির্বাচন (ডেমো):' : 'Quick Demo Role:'}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cashier', label: 'Cashier', icon: Store },
              { id: 'owner', label: 'Owner', icon: ShieldCheck },
              { id: 'kitchen', label: 'Kitchen', icon: ChefHat },
            ].map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleQuickRole(r.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                    username === r.id
                      ? 'bg-brand-primary-500 text-black border-brand-primary-500 shadow-sm'
                      : 'bg-surface-card text-zinc-300 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg ? (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
            {errorMsg}
          </div>
        ) : null}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {lang === 'bn' ? 'ইউজারনেম' : 'Username'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. cashier or owner"
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary-500/20 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{lang === 'bn' ? 'যাচাই করা হচ্ছে...' : 'Signing in...'}</span>
              </>
            ) : (
              <>
                <span>{lang === 'bn' ? 'লগইন করুন' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
