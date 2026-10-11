import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { Utensils, ArrowRight, Sparkles, Bike, ShoppingBag, Flame } from 'lucide-react';

export default function HomePage() {
  const { t, lang } = useLanguage();
  const { fulfillmentType, setFulfillmentType } = useCart();

  const featuredItems = [
    {
      id: 'thai-soup',
      name: { bn: 'থাই স্যুপ', en: 'Thai Soup' },
      price: 220,
      tag: 'Matha Nosto 🤯',
      imageUrl: '/images/dishes/classio-thai-soup.webp',
      desc: { bn: 'স্পেশাল প্রন ও চিকেন অ্যারোমাটিক থাই স্যুপ', en: 'Rich culinary prawn & chicken aromatic soup' }
    },
    {
      id: 'classio-burger',
      name: { bn: 'ক্লাসিও বার্গার', en: 'Classio Burger' },
      price: 280,
      tag: 'Matha Nosto 🤯',
      imageUrl: '/images/dishes/classio-burger.webp',
      desc: { bn: 'জুসি প্যাটি, গলানো চিজ ও সিগনেচার স্পাইস সস', en: 'Juicy gourmet patty with melted cheese & sauce' }
    },
    {
      id: 'chicken-fry',
      name: { bn: 'ক্রিস্পি চিকেন ফ্রাই (২ পিস)', en: 'Crispy Chicken Fry (2 pcs)' },
      price: 190,
      tag: 'Popular',
      imageUrl: '/images/dishes/classio-chicken-fry.webp',
      desc: { bn: 'গোল্ডেন ক্রাঞ্চি কোটিং ও রসালো চিকেন', en: 'Golden crunchy crust with tender spiced chicken' }
    },
    {
      id: 'baked-pasta',
      name: { bn: 'বেকড পাস্তা', en: 'Oven Baked Pasta' },
      price: 320,
      tag: 'Chef Special',
      imageUrl: '/images/dishes/classio-baked-pasta.webp',
      desc: { bn: 'ওভেন বেকড ক্রিমি চিজ পাস্তা', en: 'Oven-baked creamy pasta loaded with mozzarella' }
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24 border-b border-surface-card">
        <div className="absolute inset-0 bg-radial from-brand-primary-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-400 text-xs font-semibold mb-6 animate-pulse">
            <Flame className="w-4 h-4 text-brand-crimson-600" />
            <span>{lang === 'bn' ? 'মিরপুরের গরম গরম সেরা খাবার!' : 'Hot & Fresh Cuisine in Mirpur!'}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-none">
            {lang === 'bn' ? (
              <>স্বাদের নতুন অভিজ্ঞতা — <span className="text-brand-primary-500">ক্লাসিও রেস্টুরেন্ট</span></>
            ) : (
              <>Taste the Extraordinary — <span className="text-brand-primary-500">Classio Restaurant</span></>
            )}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto">
            {lang === 'bn'
              ? 'থাই স্যুপ, ক্রিস্পি চিকেন, জুসি বার্গার ও পাস্তা — অর্ডার করুন চোখের পলকে।'
              : 'Authentic Thai Soups, Crispy Chicken, Gourmet Burgers & Pastas — Prepared fresh and delivered fast.'}
          </p>

          {/* Fulfillment Mode Selector */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-surface-card border border-surface-elevated max-w-md mx-auto">
            <button
              onClick={() => setFulfillmentType('Takeaway')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                fulfillmentType === 'Takeaway'
                  ? 'bg-brand-primary-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t('takeaway')}</span>
            </button>
            <button
              onClick={() => setFulfillmentType('Delivery')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                fulfillmentType === 'Delivery'
                  ? 'bg-brand-primary-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>{t('homeDelivery')}</span>
            </button>
          </div>

          {/* Primary CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/menu"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-base shadow-xl shadow-brand-primary-500/25 transition-transform active:scale-95"
            >
              <span>{t('browseMenu')}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/checkout"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-surface-card hover:bg-surface-elevated text-white border border-surface-elevated font-semibold text-base transition-colors"
            >
              <span>{t('checkout')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Items Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-brand-primary-500" />
              <span>{lang === 'bn' ? 'জনপ্রিয় সিগনেচার ডিশেস' : 'Popular Signature Dishes'}</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              {lang === 'bn' ? 'আমাদের কিচেনের সেরা আইটেমগুলো একবার হলেও টেস্ট করে দেখুন!' : 'Discover customer favorites from our kitchen!'}
            </p>
          </div>
          <Link
            to="/menu"
            className="text-xs sm:text-sm font-bold text-brand-primary-500 hover:text-brand-primary-400 flex items-center gap-1"
          >
            <span>{lang === 'bn' ? 'সব মেনু দেখুন' : 'View Full Menu'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-surface-card rounded-2xl overflow-hidden border border-surface-elevated hover:border-brand-primary-500/50 transition-all flex flex-col justify-between shadow-lg"
            >
              {/* Dish Photo */}
              <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={lang === 'bn' ? item.name.bn : item.name.en}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : null}
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[11px] font-bold bg-black/60 backdrop-blur-md text-brand-crimson-400 border border-brand-crimson-600/30">
                  {item.tag}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h3 className="text-base font-bold text-white group-hover:text-brand-primary-400 transition-colors line-clamp-1">
                      {lang === 'bn' ? item.name.bn : item.name.en}
                    </h3>
                    <span className="text-base font-black text-brand-primary-400 whitespace-nowrap">
                      ৳ {item.price}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                    {lang === 'bn' ? item.desc.bn : item.desc.en}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-elevated">
                  <Link
                    to="/menu"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-brand-primary-500 hover:text-black text-xs font-bold transition-all text-white"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>{t('addToCart')}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
