import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageToggle from './LanguageToggle';
import {
  ShoppingBag,
  BarChart3,
  Boxes,
  ShoppingCart,
  Building2,
  Coins,
  Store,
  ChefHat,
  Home,
  LogOut,
  ShieldCheck,
  User,
  ChevronRight,
  ScanLine
} from 'lucide-react';

export default function AdminHeader({ title, subtitle, action }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { lang, t } = useLanguage();

  const navTabs = [
    {
      to: '/admin',
      exact: true,
      label: { bn: 'অর্ডার ও কিউ', en: 'Orders & Queue' },
      icon: ShoppingBag,
    },
    {
      to: '/admin/reports',
      exact: false,
      label: { bn: 'রিপোর্ট ও বিশ্লেষণ', en: 'Reports & P&L' },
      icon: BarChart3,
    },
    {
      to: '/admin/inventory',
      exact: false,
      label: { bn: 'ইনভেন্টরি ও রেসিপি', en: 'Inventory & BOM' },
      icon: Boxes,
    },
    {
      to: '/admin/bazar',
      exact: false,
      label: { bn: 'বাজার ও খরচ', en: 'Bazar Purchases' },
      icon: ShoppingCart,
    },
    {
      to: '/admin/suppliers',
      exact: false,
      label: { bn: 'সাপ্লায়ার লেজার', en: 'Suppliers' },
      icon: Building2,
    },
    {
      to: '/pos/closing',
      exact: false,
      label: { bn: 'দৈনিক ক্লোজিং', en: 'Daily Closing' },
      icon: Coins,
    },
    {
      to: '/admin/daily-sheets',
      exact: false,
      label: { bn: 'দৈনিক শিট ও OCR', en: 'Daily Sheets OCR' },
      icon: ScanLine,
    },
  ];

  const isTabActive = (tab) => {
    if (tab.exact) {
      return location.pathname === tab.to;
    }
    return location.pathname.startsWith(tab.to);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-surface-pitch/95 backdrop-blur-xl border-b border-surface-card sticky top-0 z-40">
      {/* Top utility row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between border-b border-surface-card/60 text-xs">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-brand-primary-500/40 group-hover:border-brand-primary-500 transition-colors shadow-sm">
              <img src="/logo.jpeg" alt="Classio" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="font-black text-white text-sm tracking-tight block group-hover:text-brand-primary-400 transition-colors">
                Classio <span className="text-brand-primary-500 font-extrabold text-xs">Admin</span>
              </span>
            </div>
          </Link>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-surface-card text-zinc-400 text-[10px] font-semibold border border-surface-elevated">
            Daffodil Smart City Branch
          </span>
        </div>

        {/* Action stations & user controls */}
        <div className="flex items-center gap-2">
          {/* Quick links to terminals */}
          <Link
            to="/pos"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-brand-primary-400 border border-surface-elevated text-[11px] font-bold transition-all"
            title="Open POS Terminal"
          >
            <Store className="w-3.5 h-3.5 text-brand-primary-500" />
            <span>POS</span>
          </Link>

          <Link
            to="/kitchen"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-brand-primary-400 border border-surface-elevated text-[11px] font-bold transition-all"
            title="Open Kitchen Display System"
          >
            <ChefHat className="w-3.5 h-3.5 text-orange-400" />
            <span>Kitchen</span>
          </Link>

          <Link
            to="/"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-card hover:bg-surface-elevated text-zinc-400 hover:text-white border border-surface-elevated text-[11px] font-semibold transition-all"
            title="Open Public Website"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Customer Site</span>
          </Link>

          <div className="h-4 w-px bg-surface-elevated hidden sm:block mx-1" />

          {/* Language Toggle */}
          <LanguageToggle />

          {/* User badge */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-1">
              <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="capitalize">{user?.role || 'Staff'}</span>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-bold transition-all"
                title="Log out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login?portal=staff"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-primary-500 hover:bg-brand-primary-400 text-black text-[11px] font-extrabold transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main navigation tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none" aria-label="Admin Navigation Tabs">
          {navTabs.map((tab) => {
            const active = isTabActive(tab);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-brand-primary-500 text-black shadow-md shadow-brand-primary-500/20 font-extrabold'
                    : 'text-zinc-400 hover:text-white hover:bg-surface-card'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-black' : 'text-zinc-500'}`} />
                <span>{lang === 'bn' ? tab.label.bn : tab.label.en}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Page header title & action row (if provided) */}
      {(title || action) && (
        <div className="bg-surface-subtle/50 border-t border-surface-card py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              {title && (
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <span>{title}</span>
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>
              )}
            </div>
            {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
          </div>
        </div>
      )}
    </header>
  );
}
