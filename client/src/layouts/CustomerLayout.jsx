import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import LanguageToggle from '../components/common/LanguageToggle';
import {
  ShoppingBag,
  Clock,
  MapPin,
  Phone,
  User,
  LogOut,
  ChevronDown,
  Store,
  ChefHat,
  ShieldCheck
} from 'lucide-react';

export default function CustomerLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, lang } = useLanguage();
  const { totalItemsCount } = useCart();
  const location = useLocation();
  const [isStaffMenuOpen, setIsStaffMenuOpen] = useState(false);

  return (
    <div className={`min-h-screen flex flex-col bg-surface-pitch text-white ${lang === 'bn' ? 'font-bengali' : 'font-sans'}`}>
      {/* Top Brand Notification Bar */}
      <div className="bg-gradient-to-r from-brand-crimson-600 via-brand-primary-600 to-brand-primary-500 text-black text-xs font-bold py-1.5 px-4 text-center tracking-wide">
        <span>🔥 {lang === 'bn' ? 'মিরপুরের অথেনটিক ফুড স্পট — দ্রুত টেকঅ্যাওয়ে ও হোম ডেলিভারি!' : 'Authentic Food Destination in Mirpur — Fast Takeaway & Home Delivery!'}</span>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-surface-pitch/95 backdrop-blur-md border-b border-surface-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-brand-primary-500 shadow-md group-hover:scale-105 transition-transform">
              <img
                src="/logo.jpeg"
                alt="Classio Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-1">
                Classio <span className="text-brand-primary-500 text-xs px-1.5 py-0.5 rounded bg-brand-primary-500/10 border border-brand-primary-500/20">RESTAURANT</span>
              </span>
              <p className="text-[10px] text-zinc-400 -mt-1 hidden sm:block">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`hover:text-brand-primary-400 transition-colors ${location.pathname === '/' ? 'text-brand-primary-500 font-bold' : 'text-zinc-300'}`}
            >
              {t('home')}
            </Link>
            <Link
              to="/menu"
              className={`hover:text-brand-primary-400 transition-colors ${location.pathname === '/menu' ? 'text-brand-primary-500 font-bold' : 'text-zinc-300'}`}
            >
              {t('menu')}
            </Link>

            {/* Staff Portals Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsStaffMenuOpen((prev) => !prev)}
                onBlur={() => setTimeout(() => setIsStaffMenuOpen(false), 200)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-surface-card hover:bg-surface-elevated text-zinc-300 border border-surface-elevated font-semibold transition-all"
              >
                <span>{lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portals'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {isStaffMenuOpen ? (
                <div className="absolute right-0 mt-2 w-48 bg-surface-card border border-surface-elevated rounded-xl shadow-2xl p-1.5 z-50 space-y-1">
                  <Link
                    to="/pos"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400"
                  >
                    <Store className="w-3.5 h-3.5 text-brand-primary-500" />
                    <span>POS Terminal</span>
                  </Link>
                  <Link
                    to="/kitchen"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400"
                  >
                    <ChefHat className="w-3.5 h-3.5 text-amber-500" />
                    <span>Kitchen Display</span>
                  </Link>
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Admin Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/reports"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400"
                  >
                    <span>Reports & Closing</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </nav>

          {/* Action Area: Language Switcher + Login/Register + Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />

            {/* Auth Button: Login / Register or Profile */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  title="My Account"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-surface-card hover:bg-surface-elevated border border-brand-primary-500/40 text-xs sm:text-sm font-bold text-brand-primary-400 transition-all"
                >
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-primary-400" />
                  <span className="max-w-[70px] sm:max-w-[100px] truncate">{user.fullName || user.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title={t('logout')}
                  className="p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-surface-card border border-surface-card hover:border-surface-elevated transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-200 hover:text-white font-bold text-xs sm:text-sm border border-surface-elevated transition-all shadow-sm"
              >
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-primary-400" />
                <span>{t('loginRegister')}</span>
              </Link>
            )}

            {/* Cart Button */}
            <Link
              to="/checkout"
              className="relative inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 active:scale-95 text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-brand-primary-500/20 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {totalItemsCount > 0 ? (
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-black bg-black text-white rounded-full min-w-5">
                  {totalItemsCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Body */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-surface-subtle border-t border-surface-card py-10 mt-16 text-zinc-400 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl font-bold text-white">Classio Restaurant</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              {lang === 'bn'
                ? 'ক্লাসিও রেস্টুরেন্টে পাবেন গরম গরম থাই স্যুপ, ক্রিস্পি চিকেন ফ্রাই, বার্গার এবং স্পেশাল চাউমিন।'
                : 'Enjoy mouth-watering Thai Soup, Crispy Chicken Fry, Gourmet Burgers, and Chef Specials at Classio.'}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-semibold text-white mb-2">{lang === 'bn' ? 'যোগাযোগ ও লোকেশন' : 'Location & Contact'}</h4>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-primary-500 shrink-0" />
              <span>Mirpur, Dhaka, Bangladesh</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-primary-500 shrink-0" />
              <span>01700-000000 / 01800-000000</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-primary-500 shrink-0" />
              <span>{lang === 'bn' ? 'প্রতিদিন: সকাল ১১টা - রাত ১১টা' : 'Daily: 11:00 AM - 11:00 PM'}</span>
            </div>
          </div>

          <div className="text-xs space-y-2">
            <h4 className="text-sm font-semibold text-white mb-2">{lang === 'bn' ? 'কুইক লিংক ও স্টাফ' : 'Quick Links & Staff'}</h4>
            <div className="flex flex-wrap gap-2">
              <Link to="/login" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                {lang === 'bn' ? 'লগইন / একাউন্ট' : 'Login / Account'}
              </Link>
              <Link to="/register" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                {lang === 'bn' ? 'নতুন রেজিস্ট্রেশন' : 'Register'}
              </Link>
              <Link to="/pos" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                POS
              </Link>
              <Link to="/kitchen" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                Kitchen
              </Link>
              <Link to="/admin" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                Admin
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-4 border-t border-surface-card/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-400">
          <p>© {new Date().getFullYear()} Classio Restaurant Management System. {t('rightsReserved')}</p>
          <p className="mt-1 sm:mt-0">Powered by React + Vite + Tailwind + Native MongoDB</p>
        </div>
      </footer>
    </div>
  );
}
