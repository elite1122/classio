import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import LanguageToggle from '../components/common/LanguageToggle';
import {
  ShoppingBag, Clock, MapPin, Phone, User, LogOut,
  ChevronDown, Store, ChefHat, ShieldCheck, Home, Utensils,
  ArrowRight, Mail, Flame, Lock
} from 'lucide-react';

function FacebookIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

function YoutubeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );
}

export default function CustomerLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, lang } = useLanguage();
  const { totalItemsCount } = useCart();
  const location = useLocation();
  const [isStaffMenuOpen, setIsStaffMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { to: '/',     label: t('home'),  exact: true },
    { to: '/menu', label: t('menu'),  exact: false },
  ];

  const isActive = (to, exact) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className={`min-h-screen flex flex-col bg-surface-pitch text-white ${lang === 'bn' ? 'font-bengali' : 'font-sans'}`}>

      {/* ── Top Promo Bar ── */}
      <div className="bg-gradient-to-r from-brand-crimson-600 via-brand-primary-600 to-brand-primary-500 text-black text-xs font-bold py-2 px-4 text-center tracking-wide flex items-center justify-center gap-1.5">
        <Flame className="w-3.5 h-3.5 fill-black text-black shrink-0" />
        <span>
          {lang === 'bn'
            ? 'ড্যাফোডিল স্মার্ট সিটির অথেনটিক ফুড স্পট — দ্রুত টেকঅ্যাওয়ে ও ডেলিভারি!'
            : 'Authentic Food at Daffodil Smart City — Fast Takeaway & Express Delivery!'}
        </span>
      </div>

      {/* ── Sticky Header ── */}
      <header className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-pitch/98 backdrop-blur-xl shadow-lg shadow-black/30 border-b border-surface-card'
          : 'bg-surface-pitch/95 backdrop-blur-md border-b border-surface-card/50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-brand-primary-500 shadow-md group-hover:scale-105 transition-transform">
              <img src="/logo.jpeg" alt="Classio Logo" className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-1.5">
                Classio
                <span className="text-brand-primary-500 text-[10px] px-1.5 py-0.5 rounded bg-brand-primary-500/10 border border-brand-primary-500/20 tracking-widest font-black">
                  RESTAURANT
                </span>
              </span>
              <p className="text-[10px] text-zinc-500 -mt-0.5 hidden sm:block">{t('tagline')}</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navLinks.map(({ to, label, exact }) => (
              <Link key={to} to={to}
                className={`px-3 py-2 rounded-xl transition-all ${
                  isActive(to, exact)
                    ? 'text-brand-primary-400 font-bold bg-brand-primary-500/10'
                    : 'text-zinc-300 hover:text-white hover:bg-surface-card'
                }`}
              >
                {label}
              </Link>
            ))}
            <a href="/#about"
              className="px-3 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-surface-card transition-all">
              {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About'}
            </a>

            {/* Staff Portals Dropdown - Strictly visible ONLY to Authenticated Staff */}
            {user && ['Owner', 'Cashier', 'Kitchen'].includes(user.role) && (
              <div className="relative ml-2">
                <button
                  type="button"
                  onClick={() => setIsStaffMenuOpen((prev) => !prev)}
                  onBlur={() => setTimeout(() => setIsStaffMenuOpen(false), 200)}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl bg-brand-primary-500/10 hover:bg-brand-primary-500/20 text-brand-primary-400 border border-brand-primary-500/30 font-bold transition-all"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portals'}</span>
                  <span className="text-[10px] px-1 py-0.2 bg-brand-primary-500 text-black font-extrabold rounded">
                    {user.role}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isStaffMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isStaffMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-surface-card border border-surface-elevated rounded-xl shadow-2xl p-1.5 z-50 space-y-0.5">
                    {(user.role === 'Owner' || user.role === 'Cashier') && (
                      <>
                        <Link
                          to="/pos"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400 transition-colors"
                        >
                          <Store className="w-3.5 h-3.5 text-brand-primary-500" />
                          <span>POS Terminal</span>
                        </Link>
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Admin Dashboard</span>
                        </Link>
                      </>
                    )}
                    <Link
                      to="/kitchen"
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-zinc-200 hover:bg-surface-elevated hover:text-brand-primary-400 transition-colors"
                    >
                      <ChefHat className="w-3.5 h-3.5 text-amber-500" />
                      <span>Kitchen Display</span>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />

            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <Link to="/login" title="My Account"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-card hover:bg-surface-elevated border border-brand-primary-500/30 text-xs font-bold text-brand-primary-400 transition-all">
                  <User className="w-3.5 h-3.5 text-brand-primary-400" />
                  <span className="max-w-[80px] truncate">{user.fullName || user.username}</span>
                </Link>
                <button type="button" onClick={logout} title={t('logout')}
                  className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-surface-card border border-transparent hover:border-surface-elevated transition-all">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-200 hover:text-white font-bold text-xs border border-surface-elevated transition-all">
                <User className="w-3.5 h-3.5 text-brand-primary-400" />
                <span>{t('loginRegister')}</span>
              </Link>
            )}

            {/* Cart Button */}
            <Link to="/checkout"
              className="relative inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 active:scale-95 text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-brand-primary-500/20 transition-all">
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {totalItemsCount > 0 && (
                <span className="inline-flex items-center justify-center text-xs font-black bg-black text-white rounded-full min-w-[20px] h-5 px-1">
                  {totalItemsCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Page Body ── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="bg-zinc-950 border-t border-surface-card mt-0">
        {/* Pre-footer CTA strip */}
        <div className="bg-gradient-to-r from-brand-primary-600/20 via-brand-primary-500/10 to-brand-crimson-600/20 border-b border-brand-primary-500/20 py-5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm font-bold text-white flex items-center gap-2">
              <Utensils className="w-4 h-4 text-brand-primary-500 shrink-0" />
              <span>
                {lang === 'bn' ? 'আজই অর্ডার করুন — তাজা, গরম, ও দ্রুত ডেলিভারি!' : 'Order today — Fresh, hot, and fast delivery to your door!'}
              </span>
            </p>
            <Link to="/menu"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all shrink-0 shadow-md">
              <span>{lang === 'bn' ? 'মেনু দেখুন' : 'Browse Menu'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Footer body */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-brand-primary-500/50">
                <img src="/logo.jpeg" alt="Classio" className="w-full h-full object-cover" />
              </div>
              <span className="text-lg font-extrabold text-white">Classio Restaurant</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed mb-5">
              {lang === 'bn'
                ? 'ড্যাফোডিল স্মার্ট সিটির প্রিমিয়াম ফুড ডেস্টিনেশন — থাই স্যুপ, বার্গার, শাওয়ার্মা ও আরও অনেক কিছু।'
                : "Daffodil Smart City's premium food destination — Thai Soup, Burgers, Shawarma, and much more."}
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {[
                { icon: FacebookIcon,  href: '#', label: 'Facebook'  },
                { icon: InstagramIcon, href: '#', label: 'Instagram' },
                { icon: YoutubeIcon,   href: '#', label: 'YouTube'   },
              ].map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} aria-label={label}
                  className="w-8 h-8 rounded-lg bg-surface-card hover:bg-surface-elevated border border-surface-elevated text-zinc-400 hover:text-brand-primary-400 flex items-center justify-center transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">{lang === 'bn' ? 'কুইক লিংক' : 'Quick Links'}</h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              {[
                { to: '/',        label: { bn: 'হোম', en: 'Home' } },
                { to: '/menu',    label: { bn: 'মেনু', en: 'Menu' } },
                { to: '/checkout',label: { bn: 'চেকআউট', en: 'Checkout' } },
                { to: '/login',   label: { bn: 'লগইন / রেজিস্ট্রেশন', en: 'Login / Register' } },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-brand-primary-400 transition-colors font-medium">
                    {lang === 'bn' ? label.bn : label.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services or Staff Portals (Conditional on Staff Role) */}
          <div>
            {user && ['Owner', 'Cashier', 'Kitchen'].includes(user.role) ? (
              <>
                <h4 className="text-sm font-bold text-white mb-4">
                  {lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portals'} ({user.role})
                </h4>
                <ul className="space-y-2.5 text-xs text-zinc-400">
                  {(user.role === 'Owner' || user.role === 'Cashier') && (
                    <>
                      <li>
                        <Link to="/pos" className="flex items-center gap-2 hover:text-brand-primary-400 transition-colors font-medium">
                          <Store className="w-3.5 h-3.5 text-brand-primary-500" /><span>POS Terminal</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/admin" className="flex items-center gap-2 hover:text-brand-primary-400 transition-colors font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /><span>Admin Panel</span>
                        </Link>
                      </li>
                    </>
                  )}
                  <li>
                    <Link to="/kitchen" className="flex items-center gap-2 hover:text-brand-primary-400 transition-colors font-medium">
                      <ChefHat className="w-3.5 h-3.5 text-amber-500" /><span>Kitchen KDS</span>
                    </Link>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <h4 className="text-sm font-bold text-white mb-4">
                  {lang === 'bn' ? 'আমাদের সেবা' : 'Our Services'}
                </h4>
                <ul className="space-y-2 text-xs text-zinc-400">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary-500" />
                    <span>{lang === 'bn' ? 'ডাইন-ইন ও ফ্যামিলি ডাইনিং' : 'Dine-in & Family Dining'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary-500" />
                    <span>{lang === 'bn' ? 'টেকঅ্যাওয়ে ও পার্সেল' : 'Fast Takeaway & Parcel'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary-500" />
                    <span>{lang === 'bn' ? 'ড্যাফোডিল ও আশুলিয়ায় দ্রুত ডেলিভারি' : 'Express Delivery in Daffodil & Ashulia'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary-500" />
                    <span>{lang === 'bn' ? 'ক্যাশ, বিকাশ, নগদ ও কার্ড' : 'Cash, bKash, Nagad & Card'}</span>
                  </li>
                  <li className="pt-2">
                    <Link
                      to="/login?portal=staff"
                      className="text-zinc-500 hover:text-zinc-300 transition-colors text-[11px] inline-flex items-center gap-1.5 border-b border-zinc-800 pb-0.5"
                    >
                      <Lock className="w-3 h-3 text-zinc-500" />
                      <span>{lang === 'bn' ? 'স্টাফ পোর্টাল লগইন' : 'Staff Portal Login'}</span>
                    </Link>
                  </li>
                </ul>
              </>
            )}
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</h4>
            <ul className="space-y-3 text-xs text-zinc-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-primary-500 shrink-0 mt-0.5" />
                <span>Daffodil Smart City, Ashulia, Savar, Dhaka</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-primary-500 shrink-0" />
                <a href="tel:01636777551" className="hover:text-brand-primary-400 transition-colors font-medium">01636777551</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-primary-500 shrink-0" />
                <a href="mailto:classiodiu@gmail.com" className="hover:text-brand-primary-400 transition-colors">classiodiu@gmail.com</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brand-primary-500 shrink-0" />
                <span>{lang === 'bn' ? 'প্রতিদিন: সকাল ১১টা - রাত ১১টা' : 'Daily: 11:00 AM – 11:00 PM'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-surface-card/60 py-5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
            <p>© {new Date().getFullYear()} Classio Restaurant. {t('rightsReserved')}</p>
            <p>Powered by React + Vite + Tailwind + MongoDB</p>
          </div>
        </div>
      </footer>

      {/* ── Mobile Bottom Navigation ── */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-pitch/95 backdrop-blur-xl border-t border-surface-card flex items-center justify-around px-2 py-2 pb-safe">
        {[
          { to: '/',         icon: Home,        label: { bn: 'হোম',  en: 'Home'  } },
          { to: '/menu',     icon: Utensils,    label: { bn: 'মেনু', en: 'Menu'  } },
          { to: '/checkout', icon: ShoppingBag, label: { bn: 'কার্ট', en: 'Cart' }, badge: totalItemsCount },
          { to: '/login',    icon: User,        label: { bn: 'একাউন্ট', en: 'Account' } },
        ].map(({ to, icon: Icon, label, badge }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all relative ${
                active ? 'text-brand-primary-500' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[9px] font-black bg-brand-primary-500 text-black rounded-full flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold">{lang === 'bn' ? label.bn : label.en}</span>
              {active && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brand-primary-500" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
