import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import LanguageToggle from '../components/common/LanguageToggle';
import { ShoppingBag, UtensilsCrossed, Clock, MapPin, Phone } from 'lucide-react';

export default function CustomerLayout() {
  const { t, lang } = useLanguage();
  const { totalItemsCount, totalAmount } = useCart();
  const location = useLocation();

  return (
    <div className={`min-h-screen flex flex-col bg-surface-pitch text-white ${lang === 'bn' ? 'font-bengali' : 'font-sans'}`}>
      {/* Top Brand Notification Bar */}
      <div className="bg-gradient-to-r from-brand-crimson-600 via-brand-primary-600 to-brand-primary-500 text-black text-xs font-bold py-1.5 px-4 text-center tracking-wide">
        <span>🔥 {lang === 'bn' ? 'মিরপুরের অথেনটিক ফুড স্পট — দ্রুত টেকঅ্যাওয়ে ও হোম ডেলিভারি!' : 'Authentic Food Destination in Mirpur — Fast Takeaway & Home Delivery!'}</span>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-surface-pitch/90 backdrop-blur-md border-b border-surface-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-11 h-11 sm:w-13 sm:h-13 rounded-full overflow-hidden border-2 border-brand-primary-500 shadow-md group-hover:scale-105 transition-transform">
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
              className={`hover:text-brand-primary-400 transition-colors ${location.pathname === '/' ? 'text-brand-primary-500' : 'text-zinc-300'}`}
            >
              {t('home')}
            </Link>
            <Link
              to="/menu"
              className={`hover:text-brand-primary-400 transition-colors ${location.pathname === '/menu' ? 'text-brand-primary-500' : 'text-zinc-300'}`}
            >
              {t('menu')}
            </Link>
            <Link
              to="/pos"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              POS
            </Link>
            <Link
              to="/pos/closing"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Closing
            </Link>
            <Link
              to="/kitchen"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Kitchen
            </Link>
            <Link
              to="/admin"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Admin
            </Link>
            <Link
              to="/admin/reports"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Reports
            </Link>
            <Link
              to="/admin/inventory"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Inventory
            </Link>
            <Link
              to="/admin/bazar"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Bazar
            </Link>
            <Link
              to="/admin/suppliers"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Suppliers
            </Link>
            <Link
              to="/login"
              className="text-zinc-400 hover:text-white transition-colors text-xs px-2.5 py-1 rounded-lg bg-surface-card border border-surface-elevated font-semibold"
            >
              Login
            </Link>
          </nav>

          {/* Action Area: Language Switcher + Cart Button */}
          <div className="flex items-center gap-3">
            <LanguageToggle />

            <Link
              to="/checkout"
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 active:scale-95 text-black font-bold text-sm shadow-lg shadow-brand-primary-500/20 transition-all"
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
            <h4 className="text-sm font-semibold text-white mb-2">{lang === 'bn' ? 'স্টাফ এক্সেস' : 'Staff Portals'}</h4>
            <div className="flex flex-wrap gap-2">
              <Link to="/pos" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                POS Terminal
              </Link>
              <Link to="/kitchen/queue" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                Kitchen KDS
              </Link>
              <Link to="/admin" className="px-2.5 py-1 rounded bg-surface-card hover:bg-surface-elevated text-zinc-300">
                Admin Portal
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
