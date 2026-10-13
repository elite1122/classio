import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { loginUser, loginStaff, registerCustomer } from '../services/authService';
import {
  Lock,
  User,
  Phone,
  Mail,
  ShieldCheck,
  ChefHat,
  Store,
  ArrowRight,
  Loader2,
  CheckCircle2,
  UserPlus,
  LogIn,
  LogOut,
  Sparkles,
  ShoppingBag,
  Eye,
  EyeOff
} from 'lucide-react';

export default function LoginPage({ initialMode }) {
  const { user, login, logout, isAuthenticated } = useAuth();
  const { lang } = useLanguage();
  const { totalItemsCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Determine portal tab: 'customer' or 'staff'
  const initialPortal = searchParams.get('portal') === 'staff' ? 'staff' : 'customer';
  const [activePortal, setActivePortal] = useState(initialPortal);

  // Determine customer auth sub-mode: 'login' or 'register'
  const modeParam = searchParams.get('mode') || initialMode;
  const [customerMode, setCustomerMode] = useState(modeParam === 'register' ? 'register' : 'login');

  // Customer Form State
  const [custIdentifier, setCustIdentifier] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [showCustPassword, setShowCustPassword] = useState(false);

  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Staff Form State
  const [staffUsername, setStaffUsername] = useState('cashier');
  const [staffPassword, setStaffPassword] = useState('Classio@2026');
  const [showStaffPassword, setShowStaffPassword] = useState(false);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const from = location.state?.from?.pathname || (totalItemsCount > 0 ? '/checkout' : '/menu');

  useEffect(() => {
    if (searchParams.get('mode') === 'register') {
      setActivePortal('customer');
      setCustomerMode('register');
    }
  }, [searchParams]);

  // Handle Customer Login
  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await loginUser(custIdentifier, custPassword);
      if (res?.success && res.data) {
        login(res.data.user, res.data.token);
        setSuccessMsg(lang === 'bn' ? 'সফলভাবে লগইন হয়েছে!' : 'Logged in successfully!');
        setTimeout(() => {
          navigate(from);
        }, 600);
      }
    } catch (err) {
      setErrorMsg(err.message || (lang === 'bn' ? 'লগইন ব্যর্থ হয়েছে। মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid credentials.'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Customer Registration
  const handleCustomerRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const payload = {
        fullName: regFullName,
        phone: regPhone,
        email: regEmail,
        password: regPassword,
      };

      const res = await registerCustomer(payload);
      if (res?.success && res.data) {
        login(res.data.user, res.data.token);
        setSuccessMsg(
          lang === 'bn'
            ? 'অভিনন্দন! আপনার একাউন্ট সফলভাবে খোলা হয়েছে।'
            : 'Account registered successfully!'
        );
        setTimeout(() => {
          navigate(from);
        }, 800);
      }
    } catch (err) {
      setErrorMsg(err.message || (lang === 'bn' ? 'রেজিস্ট্রেশন ব্যর্থ হয়েছে। তথ্যগুলো আবার পরীক্ষা করুন।' : 'Registration failed.'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Staff Login
  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await loginStaff(staffUsername, staffPassword);
      if (res?.success && res.data) {
        login(res.data.user, res.data.token);
        if (res.data.user.role === 'Kitchen') {
          navigate('/kitchen');
        } else if (res.data.user.role === 'Owner') {
          navigate('/admin');
        } else {
          navigate('/pos');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || (lang === 'bn' ? 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid staff credentials.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickRole = (roleUser) => {
    setStaffUsername(roleUser);
    setStaffPassword('Classio@2026');
    setErrorMsg('');
  };

  // If already authenticated
  if (isAuthenticated && user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface-card rounded-3xl p-8 border border-surface-elevated shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">
              {lang === 'bn' ? 'আপনি বর্তমানে লগইন আছেন' : 'You are currently signed in'}
            </h2>
            <p className="text-sm text-brand-primary-400 font-bold mt-1">
              {user.fullName || user.username}
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Role: <span className="text-zinc-200 font-semibold">{user.role}</span> {user.phone ? `• ${user.phone}` : ''}
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {user.role === 'Customer' ? (
              <>
                <Link
                  to="/menu"
                  className="w-full py-3 px-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary-500/20"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'খাবার অর্ডার করুন' : 'Browse Food Menu'}</span>
                </Link>
                {totalItemsCount > 0 ? (
                  <Link
                    to="/checkout"
                    className="w-full py-2.5 px-4 rounded-xl bg-surface-elevated hover:bg-surface-elevated/80 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 border border-zinc-700"
                  >
                    <span>{lang === 'bn' ? 'চেকআউটে যান' : 'Proceed to Checkout'} ({totalItemsCount})</span>
                  </Link>
                ) : null}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/pos"
                  className="py-2.5 px-3 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-bold text-xs text-center"
                >
                  POS Terminal
                </Link>
                <Link
                  to={user.role === 'Kitchen' ? '/kitchen' : '/admin'}
                  className="py-2.5 px-3 rounded-xl bg-surface-elevated text-white hover:border-zinc-500 border border-zinc-700 font-bold text-xs text-center"
                >
                  {user.role === 'Kitchen' ? 'Kitchen KDS' : 'Admin Panel'}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2 mt-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'লগআউট করুন' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-card rounded-3xl p-6 sm:p-8 border border-surface-elevated shadow-2xl space-y-6">
        {/* Main Portal Switcher: Customer vs Staff */}
        <div className="grid grid-cols-2 p-1 bg-surface-pitch rounded-2xl border border-surface-elevated text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setActivePortal('customer');
              setErrorMsg('');
            }}
            className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
              activePortal === 'customer'
                ? 'bg-brand-primary-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{lang === 'bn' ? 'কাস্টমার পোর্টাল' : 'Customer Account'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePortal('staff');
              setErrorMsg('');
            }}
            className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
              activePortal === 'staff'
                ? 'bg-brand-primary-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>{lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portal'}</span>
          </button>
        </div>

        {/* ---------------- CUSTOMER PORTAL ---------------- */}
        {activePortal === 'customer' ? (
          <div className="space-y-6">
            {/* Header info */}
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-400 mx-auto flex items-center justify-center">
                {customerMode === 'login' ? <LogIn className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                {customerMode === 'login'
                  ? (lang === 'bn' ? 'কাস্টমার লগইন' : 'Customer Sign In')
                  : (lang === 'bn' ? 'নতুন একাউন্ট খুলুন' : 'Create Customer Account')}
              </h1>
              <p className="text-xs text-zinc-400">
                {customerMode === 'login'
                  ? (lang === 'bn' ? 'আপনার মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে প্রবেশ করুন' : 'Sign in using your mobile number and password')
                  : (lang === 'bn' ? 'রেজিস্ট্রেশন করে সহজে ফুড অর্ডার ও অর্ডার ট্র্যাক করুন' : 'Register to track orders and save your delivery details')}
              </p>
            </div>

            {/* Cart Reminder if user is ordering */}
            {totalItemsCount > 0 && (
              <div className="p-3 rounded-xl bg-brand-primary-500/10 border border-brand-primary-500/30 flex items-center gap-2.5 text-xs text-brand-primary-400">
                <ShoppingBag className="w-4 h-4 shrink-0 text-brand-primary-400" />
                <span className="leading-tight">
                  {lang === 'bn'
                    ? `আপনার কার্টে ${totalItemsCount}টি খাবার সংরক্ষিত আছে — লগইন করলেই সরাসরি চেকআউটে ফিরে যাবেন!`
                    : `You have ${totalItemsCount} items saved in your cart — you will return to checkout right after sign-in!`}
                </span>
              </div>
            )}

            {/* Mode Switcher: Login vs Register */}
            <div className="flex border-b border-surface-elevated text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setCustomerMode('login');
                  setErrorMsg('');
                  setSearchParams({ mode: 'login' });
                }}
                className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                  customerMode === 'login'
                    ? 'border-brand-primary-500 text-brand-primary-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {lang === 'bn' ? 'লগইন' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomerMode('register');
                  setErrorMsg('');
                  setSearchParams({ mode: 'register' });
                }}
                className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                  customerMode === 'register'
                    ? 'border-brand-primary-500 text-brand-primary-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {lang === 'bn' ? 'নতুন রেজিস্ট্রেশন' : 'Register'}
              </button>
            </div>

            {/* Error & Success Feedback */}
            {errorMsg ? (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
                {errorMsg}
              </div>
            ) : null}

            {successMsg ? (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                {successMsg}
              </div>
            ) : null}

            {/* CUSTOMER LOGIN FORM */}
            {customerMode === 'login' ? (
              <form onSubmit={handleCustomerLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {lang === 'bn' ? 'মোবাইল নম্বর বা ইউজারনেম' : 'Mobile Number or Username'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={custIdentifier}
                      onChange={(e) => setCustIdentifier(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showCustPassword ? 'text' : 'password'}
                      required
                      value={custPassword}
                      onChange={(e) => setCustPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-11 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCustPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors p-1"
                      aria-label={showCustPassword ? 'Hide password' : 'Show password'}
                    >
                      {showCustPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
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

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerMode('register');
                      setErrorMsg('');
                      setSearchParams({ mode: 'register' });
                    }}
                    className="text-xs text-brand-primary-400 hover:underline font-semibold"
                  >
                    {lang === 'bn' ? 'একাউন্ট নেই? নতুন একাউন্ট তৈরি করুন →' : "Don't have an account? Register now →"}
                  </button>
                </div>
              </form>
            ) : (
              /* CUSTOMER REGISTRATION FORM */
              <form onSubmit={handleCustomerRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {lang === 'bn' ? 'আপনার পুরো নাম' : 'Full Name'} <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder={lang === 'bn' ? 'যেমন: মোহাম্মদ তামিম' : 'e.g. John Doe'}
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {lang === 'bn' ? 'মোবাইল নম্বর (১১ ডিজিট)' : 'Phone Number (11-digit BD mobile)'} <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    {lang === 'bn' ? 'অর্ডার আপডেট ও এসএমএস এর জন্য প্রয়োজন' : 'Required for order delivery status'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email Address (Optional)'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {lang === 'bn' ? 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' : 'Password (min. 6 characters)'} <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-11 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors p-1"
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-brand-primary-500/10 border border-brand-primary-500/20 text-brand-primary-300 text-[11px] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-brand-primary-400" />
                  <span>
                    {lang === 'bn'
                      ? 'একাউন্ট খুললে আপনি সহজে অর্ডার ট্র্যাক এবং আগের অর্ডার হিস্ট্রি দেখতে পারবেন।'
                      : 'Create an account to quickly track orders and review order history.'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary-500/20 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{lang === 'bn' ? 'একাউন্ট তৈরি হচ্ছে...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'রেজিস্ট্রেশন সম্পন্ন করুন' : 'Create Account'}</span>
                    </>
                  )}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerMode('login');
                      setErrorMsg('');
                      setSearchParams({ mode: 'login' });
                    }}
                    className="text-xs text-brand-primary-400 hover:underline font-semibold"
                  >
                    {lang === 'bn' ? 'ইতিমধ্যে একাউন্ট আছে? লগইন করুন →' : 'Already have an account? Sign In →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* ---------------- STAFF PORTAL ---------------- */
          <div className="space-y-6">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-400 mx-auto flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                {lang === 'bn' ? 'স্টাফ পোর্টাল লগইন' : 'Staff Portal Login'}
              </h1>
              <p className="text-xs text-zinc-400">
                {lang === 'bn'
                  ? 'ক্লাসিও রেস্তোরাঁ পিওএস, কিচেন এবং অ্যাডমিন ড্যাশবোর্ড'
                  : 'Sign in to access POS terminal, Kitchen KDS, and Admin'}
              </p>
            </div>

            {/* Quick Demo Role Selector */}
            <div className="p-3 rounded-2xl bg-surface-pitch border border-surface-elevated space-y-2">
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
                        staffUsername === r.id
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

            {/* Staff Login Form */}
            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {lang === 'bn' ? 'ইউজারনেম' : 'Username'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={staffUsername}
                    onChange={(e) => setStaffUsername(e.target.value)}
                    placeholder="e.g. cashier or owner"
                    className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showStaffPassword ? 'text' : 'password'}
                    required
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-10 pr-11 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStaffPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors p-1"
                    aria-label={showStaffPassword ? 'Hide password' : 'Show password'}
                  >
                    {showStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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
                    <span>{lang === 'bn' ? 'স্টাফ লগইন' : 'Staff Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
