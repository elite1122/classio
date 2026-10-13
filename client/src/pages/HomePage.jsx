import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import {
  Utensils, ArrowRight, Sparkles, Bike, ShoppingBag, Flame,
  ChevronLeft, ChevronRight, Star, Clock, MapPin, Award,
  Heart, Zap, Shield, Users, GraduationCap, CheckCircle2,
  Soup, UtensilsCrossed, Package, ChefHat, Phone
} from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'burger',
    imageUrl: '/images/dishes/classio-burger.webp',
    badge: { bn: 'সিগনেচার আইটেম', en: 'Signature Item' },
    title: { bn: 'ক্লাসিও গুরমেট বার্গার', en: 'Classio Gourmet Burger' },
    subtitle: { bn: 'জুসি চিকেন প্যাটি, গলানো চেডার চিজ ও সিগনেচার সস', en: 'Crispy chicken fillet, melted cheddar & signature sauce — flavour in every bite.' },
    price: 280,
  },
  {
    id: 'shawarma',
    imageUrl: '/images/dishes/classio-chicken-shawarma.webp',
    badge: { bn: 'বেস্ট সেলার', en: 'Best Seller' },
    title: { bn: 'চিকেন শাওয়ার্মা', en: 'Chicken Shawarma' },
    subtitle: { bn: 'গ্রিলড চিকেন, ক্রিস্পি সবজি এবং ক্রিমি গার্লিক সস — ড্যাফোডিলের ফেভারিট র‍্যাপ!', en: 'Chargrilled chicken, crisp veggies & creamy garlic sauce — Daffodil Smart City\'s favourite wrap.' },
    price: 220,
  },
  {
    id: 'thai-soup',
    imageUrl: '/images/dishes/classio-thai-soup.webp',
    badge: { bn: 'স্পেশাল রেসিপি', en: 'Special Recipe' },
    title: { bn: 'স্পেশাল থাই স্যুপ', en: 'Special Thai Soup' },
    subtitle: { bn: 'প্রন ও চিকেনের অ্যারোমাটিক থাই স্যুপ', en: 'Aromatic prawn & chicken Thai soup — rich, comforting, and utterly addictive.' },
    price: 220,
  },
  {
    id: 'baked-pasta',
    imageUrl: '/images/dishes/classio-baked-pasta.webp',
    badge: { bn: 'শেফ স্পেশাল', en: "Chef's Special" },
    title: { bn: 'ওভেন বেকড পাস্তা', en: 'Oven Baked Pasta' },
    subtitle: { bn: 'মোজারেলা চিজে ভরা ক্রিমি বেকড পাস্তা', en: 'Creamy pasta loaded with mozzarella, baked to golden perfection.' },
    price: 320,
  },
  {
    id: 'sizzling',
    imageUrl: '/images/dishes/classio-chicken-sizzling.webp',
    badge: { bn: 'পপুলার চয়েস', en: 'Popular Choice' },
    title: { bn: 'চিকেন সিজলিং', en: 'Chicken Sizzling' },
    subtitle: { bn: 'গরম প্লেটে সাজানো টেন্ডার চিকেন', en: 'Tender spiced chicken on a sizzling cast-iron plate — drama meets flavour.' },
    price: 380,
  },
  {
    id: 'tehari',
    imageUrl: '/images/dishes/classio-chicken-tehari.webp',
    badge: { bn: 'ক্লাসিক ফেভারিট', en: 'Classic Favourite' },
    title: { bn: 'চিকেন তেহারি', en: 'Chicken Tehari' },
    subtitle: { bn: 'সুগন্ধি চালে ঐতিহ্যবাহী মশলায় রান্না ক্লাসিও তেহারি', en: 'Heritage-spiced chicken tehari with fragrant Bangladeshi rice — a timeless classic.' },
    price: 280,
  },
];

const FEATURED_ITEMS = [
  { id: 'thai-soup', name: { bn: 'থাই স্যুপ', en: 'Thai Soup' }, price: 220, tag: { bn: 'স্পেশাল', en: 'Special' }, imageUrl: '/images/dishes/classio-thai-soup.webp', desc: { bn: 'স্পেশাল প্রন ও চিকেন অ্যারোমাটিক থাই স্যুপ', en: 'Rich prawn & chicken aromatic soup' } },
  { id: 'classio-burger', name: { bn: 'ক্লাসিও বার্গার', en: 'Classio Burger' }, price: 280, tag: { bn: 'সিগনেচার', en: 'Signature' }, imageUrl: '/images/dishes/classio-burger.webp', desc: { bn: 'জুসি প্যাটি, গলানো চিজ ও সিগনেচার স্পাইস সস', en: 'Juicy gourmet patty with melted cheese & sauce' } },
  { id: 'chicken-fry', name: { bn: 'ক্রিস্পি চিকেন ফ্রাই (২ পিস)', en: 'Crispy Chicken Fry (2 pcs)' }, price: 190, tag: { bn: 'পপুলার', en: 'Popular' }, imageUrl: '/images/dishes/classio-chicken-fry.webp', desc: { bn: 'গোল্ডেন ক্রাঞ্চি কোটিং ও রসালো চিকেন', en: 'Golden crunchy crust with tender spiced chicken' } },
  { id: 'baked-pasta', name: { bn: 'বেকড পাস্তা', en: 'Oven Baked Pasta' }, price: 320, tag: { bn: 'শেফ স্পেশাল', en: "Chef's Special" }, imageUrl: '/images/dishes/classio-baked-pasta.webp', desc: { bn: 'ওভেন বেকড ক্রিমি চিজ পাস্তা', en: 'Oven-baked creamy pasta loaded with mozzarella' } },
];

const WHY_CLASSIO = [
  { icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', title: { bn: 'তাজা উপাদান', en: 'Fresh Ingredients' }, desc: { bn: 'প্রতিদিন বাজার থেকে বাছাই করা তাজা উপাদান দিয়ে রান্না করা হয়।', en: 'Hand-picked fresh ingredients sourced daily for every dish.' } },
  { icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', title: { bn: 'দ্রুত ডেলিভারি', en: 'Fast Delivery' }, desc: { bn: 'ড্যাফোডিল স্মার্ট সিটি ও আশুলিয়া এলাকায় দ্রুততম ডেলিভারি সার্ভিস — গরম খাবার দরজায়।', en: 'Fastest delivery across Daffodil Smart City & Ashulia — hot food right at your door.' } },
  { icon: Award, color: 'text-brand-primary-400', bg: 'bg-brand-primary-500/10 border-brand-primary-500/20', title: { bn: 'সিক্রেট রেসিপি', en: 'Secret Recipes' }, desc: { bn: 'ক্লাসিওর নিজস্ব সিক্রেট মশলা ও রেসিপি — একটু অন্য রকম স্বাদ।', en: 'Our signature spice blends make every bite unique.' } },
  { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', title: { bn: 'স্বাস্থ্যকর পরিবেশ', en: 'Hygienic Kitchen' }, desc: { bn: 'সর্বোচ্চ পরিষ্কার-পরিচ্ছন্নতা বজায় রেখে প্রতিটি খাবার তৈরি করা হয়।', en: 'Strictly maintained hygiene — your safety is our priority.' } },
];

function HeroCarousel({ lang }) {
  const [current, setCurrent] = useState(0);
  const [locked, setLocked] = useState(false);

  const goTo = useCallback((index) => {
    if (locked) return;
    setLocked(true);
    setCurrent(index);
    setTimeout(() => setLocked(false), 700);
  }, [locked]);

  const next = useCallback(() => goTo((current + 1) % HERO_SLIDES.length), [current, goTo]);
  const prev = useCallback(() => goTo((current - 1 + HERO_SLIDES.length) % HERO_SLIDES.length), [current, goTo]);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  const slide = HERO_SLIDES[current];

  return (
    <div className="relative w-full overflow-hidden bg-black" style={{ minHeight: '540px' }}>
      <div className="absolute inset-0">
        <img
          key={slide.id}
          src={slide.imageUrl}
          alt=""
          className="w-full h-full object-cover transition-opacity duration-700"
          style={{ filter: 'brightness(0.45) saturate(1.3)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-10 py-16 md:py-28">
        <div className="flex-1 text-left max-w-2xl">
          <span className="inline-block mb-4 px-3 py-1.5 rounded-full text-xs font-bold bg-brand-primary-500/20 border border-brand-primary-500/40 text-brand-primary-400 tracking-wider uppercase">
            {lang === 'bn' ? slide.badge.bn : slide.badge.en}
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-4 drop-shadow-2xl">
            {lang === 'bn' ? slide.title.bn : slide.title.en}
          </h1>
          <p className="text-zinc-300 text-base sm:text-lg leading-relaxed mb-6 max-w-lg">
            {lang === 'bn' ? slide.subtitle.bn : slide.subtitle.en}
          </p>
          <div className="flex items-center gap-4 mb-8">
            <span className="text-3xl font-black text-brand-primary-400">৳ {slide.price}</span>
            <span className="text-zinc-400 text-sm">{lang === 'bn' ? 'থেকে শুরু' : 'starting from'}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/menu" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm shadow-xl shadow-brand-primary-500/30 transition-all active:scale-95">
              <Utensils className="w-4 h-4" />
              <span>{lang === 'bn' ? 'অর্ডার করুন' : 'Order Now'}</span>
            </Link>
            <Link to="/menu" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 backdrop-blur-sm transition-all">
              <span>{lang === 'bn' ? 'মেনু দেখুন' : 'Explore Menu'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="flex-shrink-0 hidden lg:block">
          <div className="w-72 xl:w-80 aspect-square rounded-3xl overflow-hidden border-2 border-brand-primary-500/30 shadow-2xl shadow-brand-primary-500/20">
            <img key={`card-${slide.id}`} src={slide.imageUrl} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <button onClick={prev} aria-label="Previous" className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm border border-white/10 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button onClick={next} aria-label="Next" className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm border border-white/10 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95">
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((s, i) => (
          <button key={s.id} onClick={() => goTo(i)} aria-label={`Slide ${i + 1}`}
            className={`transition-all rounded-full ${i === current ? 'w-6 h-2.5 bg-brand-primary-500' : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/60'}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { t, lang } = useLanguage();
  const { fulfillmentType, setFulfillmentType } = useCart();

  return (
    <div>
      {/* HERO */}
      <section aria-label="Hero Banner">
        <HeroCarousel lang={lang} />
        <div className="bg-surface-subtle border-b border-surface-card py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-zinc-400 font-medium">
              {lang === 'bn' ? 'কীভাবে পেতে চান?' : 'How would you like to receive it?'}
            </p>
            <div className="inline-flex p-1.5 rounded-2xl bg-surface-card border border-surface-elevated">
              <button onClick={() => setFulfillmentType('Takeaway')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${fulfillmentType === 'Takeaway' ? 'bg-brand-primary-500 text-black shadow-md' : 'text-zinc-400 hover:text-white'}`}>
                <ShoppingBag className="w-4 h-4" /><span>{t('takeaway')}</span>
              </button>
              <button onClick={() => setFulfillmentType('Delivery')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${fulfillmentType === 'Delivery' ? 'bg-brand-primary-500 text-black shadow-md' : 'text-zinc-400 hover:text-white'}`}>
                <Bike className="w-4 h-4" /><span>{t('homeDelivery')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CLASSIO */}
      <section className="bg-surface-pitch py-12 border-b border-surface-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {WHY_CLASSIO.map(({ icon: Icon, color, bg, title, desc }) => (
              <div key={title.en} className={`rounded-2xl border p-5 flex flex-col gap-3 transition-transform hover:scale-[1.02] ${bg}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-black/30 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{lang === 'bn' ? title.bn : title.en}</p>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{lang === 'bn' ? desc.bn : desc.en}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED DISHES */}
      <section className="bg-surface-pitch py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-brand-primary-500 uppercase tracking-widest">{lang === 'bn' ? 'সিগনেচার কালেকশন' : 'Signature Collection'}</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2 mt-1">
                <Sparkles className="w-6 h-6 text-brand-primary-500" />
                <span>{lang === 'bn' ? 'জনপ্রিয় ডিশেস' : 'Popular Dishes'}</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">{lang === 'bn' ? 'আমাদের কিচেনের সেরা আইটেমগুলো' : 'Hand-picked customer favourites from our kitchen.'}</p>
            </div>
            <Link to="/menu" className="hidden sm:flex text-sm font-bold text-brand-primary-500 hover:text-brand-primary-400 items-center gap-1 transition-colors">
              <span>{lang === 'bn' ? 'সব মেনু দেখুন' : 'View Full Menu'}</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_ITEMS.map((item) => (
              <div key={item.id} className="group bg-surface-card rounded-2xl overflow-hidden border border-surface-elevated hover:border-brand-primary-500/60 transition-all flex flex-col shadow-lg hover:shadow-xl hover:shadow-brand-primary-500/10">
                <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated">
                  <img src={item.imageUrl} alt={lang === 'bn' ? item.name.bn : item.name.en} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-black/60 backdrop-blur-md text-brand-primary-400 border border-brand-primary-500/30">
                    {lang === 'bn' ? item.tag.bn : item.tag.en}
                  </span>
                  <button className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="text-sm font-bold text-white group-hover:text-brand-primary-400 transition-colors line-clamp-1">{lang === 'bn' ? item.name.bn : item.name.en}</h3>
                      <span className="text-sm font-extrabold text-brand-primary-400 whitespace-nowrap">৳ {item.price}</span>
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-2">{lang === 'bn' ? item.desc.bn : item.desc.en}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-surface-elevated">
                    <Link to="/menu" className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-primary-500/10 hover:bg-brand-primary-500 hover:text-black text-brand-primary-400 text-xs font-bold transition-all border border-brand-primary-500/20 hover:border-transparent">
                      <Utensils className="w-3.5 h-3.5" /><span>{t('addToCart')}</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link to="/menu" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-card border border-surface-elevated text-white font-bold text-sm hover:bg-surface-elevated transition-colors">
              <span>{lang === 'bn' ? 'সব মেনু দেখুন' : 'View Full Menu'}</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-surface-subtle border-t border-b border-surface-card py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl overflow-hidden" style={{ aspectRatio: '4/5' }}>
                  <img src="/images/dishes/classio-meat-box.webp" alt="Meat Box" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col gap-3 pt-8">
                  <div className="rounded-2xl overflow-hidden aspect-square">
                    <img src="/images/dishes/classio-chicken-sizzling.webp" alt="Chicken Sizzling" className="w-full h-full object-cover" />
                  </div>
                  <div className="rounded-2xl overflow-hidden aspect-square">
                    <img src="/images/dishes/classio-wonton.webp" alt="Wonton" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 lg:bottom-4 lg:-right-6 bg-brand-primary-500 text-black rounded-2xl p-4 shadow-2xl shadow-brand-primary-500/40">
                <div className="text-3xl font-black">৳</div>
                <div className="text-sm font-extrabold">Best Price</div>
                <div className="text-xs font-semibold opacity-80">Guaranteed</div>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-brand-primary-500 uppercase tracking-widest">{lang === 'bn' ? 'আমাদের গল্প ও পরিচিতি' : 'Our Story & Heritage'}</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-5 leading-tight">
                {lang === 'bn' ? <>ড্যাফোডিল স্মার্ট সিটির সেরা ফুড ডেস্টিনেশন — <span className="text-brand-primary-500">ক্লাসিও</span></> : <>Daffodil Smart City's Premier Food Experience — <span className="text-brand-primary-500">Classio</span></>}
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                {lang === 'bn' ? 'ক্লাসিও রেস্টুরেন্ট ড্যাফোডিল স্মার্ট সিটি (DIU), আশুলিয়া, সাভারে অবস্থিত একটি আধুনিক ও রুচিশীল ফুড ডেস্টিনেশন। শিক্ষার্থীদের তারুণ্যের উচ্ছ্বাস, শিক্ষকদের সান্নিধ্য এবং ক্যাম্পাসের প্রতিটি আড্ডাকে মুখরিত করতে আমরা নিয়ে এসেছি সেরা স্বাদের খাবার।' : "Classio Restaurant is a premium food destination located in the heart of Daffodil Smart City (DIU), Ashulia, Savar, Dhaka. Crafting memorable culinary moments for university students, faculty, and food enthusiasts across campus and residential neighborhoods."}
              </p>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                {lang === 'bn' ? 'আমাদের কিচেনে বজায় রাখা হয় শতভাগ হাইজিন ও ফ্রেশ উপাদান। জুসি সিগনেচার বার্গার, অ্যারোমাটিক থাই স্যুপ, ওভেন বেকড পাস্তা, মচমচে চিকেন ফ্রাই কিংবা অথেনটিক দম তেহারি — প্রতিটি পদ তৈরি হয় ভালোবাসায় ও নিজস্ব স্পেশাল রেসিপিতে। ক্যাম্পাস হোস্টেল, হল কিংবা যেকোনো ঠিকানায় আমরা নিশ্চিত করি দ্রুততম ডেলিভারি।' : 'We maintain strict kitchen hygiene and zero compromise on ingredient freshness. From loaded gourmet burgers, steaming Thai soup, and cheesy baked pasta to chargrilled shawarma and heritage tehari — every bite delivers unmatched comfort and rich flavour.'}
              </p>

              {/* Highlights tag strip */}
              <div className="flex flex-wrap gap-2 mb-7">
                {[
                  { icon: GraduationCap, label: { bn: 'ড্যাফোডিল ক্যাম্পাস ফ্রেন্ডলি', en: 'Daffodil Campus Friendly' } },
                  { icon: CheckCircle2,  label: { bn: 'শতভাগ হালাল ও তাজা উপাদান', en: '100% Halal & Fresh' } },
                  { icon: Zap,           label: { bn: 'হল ও হোস্টেলে দ্রুত ডেলিভারি', en: 'Fast Hall & Dorm Delivery' } },
                  { icon: Sparkles,      label: { bn: 'স্বাস্থ্যকর ও পরিচ্ছন্ন কিচেন', en: 'Ultra-Hygienic Kitchen' } },
                ].map(({ icon: TagIcon, label }) => (
                  <span key={label.en} className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-surface-card border border-surface-elevated text-zinc-300">
                    <TagIcon className="w-3.5 h-3.5 text-brand-primary-400" />
                    <span>{lang === 'bn' ? label.bn : label.en}</span>
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { value: '17+', label: { bn: 'সিগনেচার ডিশ', en: 'Signature Dishes' }, icon: Utensils },
                  { value: '5000+', label: { bn: 'সন্তুষ্ট কাস্টমার', en: 'Happy Diners' }, icon: Users },
                  { value: '4.9 / 5', label: { bn: 'ক্যাম্পাস রেটিং', en: 'Campus Rating' }, icon: Star },
                ].map(({ value, label, icon: Icon }) => (
                  <div key={label.en} className="text-center bg-surface-card rounded-xl p-4 border border-surface-elevated">
                    <Icon className="w-4 h-4 text-brand-primary-500 mx-auto mb-1" />
                    <div className="text-xl font-extrabold text-white">{value}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{lang === 'bn' ? label.bn : label.en}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/menu" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all shadow-lg shadow-brand-primary-500/25 active:scale-95">
                  <span>{lang === 'bn' ? 'মেনু দেখুন' : 'Explore Menu'}</span><ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-card hover:bg-surface-elevated border border-surface-elevated text-white font-semibold text-sm transition-colors">
                  <MapPin className="w-4 h-4 text-brand-primary-500" />
                  <span>{lang === 'bn' ? 'লোকেশন ও যোগাযোগ' : 'Location & Contact'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-surface-pitch py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold text-brand-primary-500 uppercase tracking-widest">{lang === 'bn' ? 'মেনু ক্যাটাগরি' : 'Menu Categories'}</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">{lang === 'bn' ? 'যা খেতে চান বেছে নিন' : 'Browse by Category'}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: Soup,            label: { bn: 'স্যুপ', en: 'Soups' },         img: '/images/dishes/classio-thai-soup.webp' },
              { icon: Flame,           label: { bn: 'চিকেন', en: 'Chicken' },       img: '/images/dishes/classio-chicken-fry.webp' },
              { icon: UtensilsCrossed, label: { bn: 'বার্গার', en: 'Burgers' },     img: '/images/dishes/classio-burger.webp' },
              { icon: Utensils,        label: { bn: 'পাস্তা', en: 'Pasta' },         img: '/images/dishes/classio-baked-pasta.webp' },
              { icon: Package,         label: { bn: 'শাওয়ার্মা', en: 'Shawarma' }, img: '/images/dishes/classio-chicken-shawarma.webp' },
              { icon: ChefHat,         label: { bn: 'তেহারি', en: 'Tehari' },       img: '/images/dishes/classio-chicken-tehari.webp' },
            ].map(({ icon: CatIcon, label, img }) => (
              <Link key={label.en} to="/menu" className="group relative rounded-2xl overflow-hidden border border-surface-elevated hover:border-brand-primary-500/60 transition-all flex flex-col items-center justify-end p-4 text-center" style={{ aspectRatio: '1/1' }}>
                <img src={img} alt={label.en} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <CatIcon className="relative w-6 h-6 text-brand-primary-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="relative text-xs font-bold text-white mt-1 group-hover:text-brand-primary-400 transition-colors">{lang === 'bn' ? label.bn : label.en}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section id="contact" className="bg-gradient-to-r from-black via-zinc-900 to-black border-t border-surface-card py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-brand-primary-500/10 via-brand-primary-600/5 to-brand-crimson-600/10 border border-brand-primary-500/20 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute -top-12 -left-12 w-40 h-40 rounded-full bg-brand-primary-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full bg-brand-crimson-600/20 blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary-500/10 border border-brand-primary-500/30 text-brand-primary-400 text-xs font-bold mb-5">
                <Flame className="w-4 h-4 text-brand-crimson-500" />{lang === 'bn' ? 'এখনই অর্ডার করুন' : 'Order Right Now'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                {lang === 'bn' ? <>ক্ষুধা লাগলে দেরি না করে — <span className="text-brand-primary-500">এখনই অর্ডার!</span></> : <>Hungry? Don't wait — <span className="text-brand-primary-500">Order Now!</span></>}
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base mb-8 max-w-lg mx-auto">
                {lang === 'bn' ? 'ড্যাফোডিল স্মার্ট সিটি, আশুলিয়া ও সাভারের যেকোনো ঠিকানায় দ্রুত ডেলিভারি অথবা টেকঅ্যাওয়ে।' : 'Fast delivery anywhere across Daffodil Smart City & Ashulia, or pick up from our restaurant — your choice.'}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <Link to="/menu" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-base shadow-xl shadow-brand-primary-500/30 transition-all active:scale-95">
                  <Utensils className="w-5 h-5" /><span>{lang === 'bn' ? 'মেনু থেকে বেছে নিন' : 'Browse the Menu'}</span>
                </Link>
                <Link to="/checkout" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-semibold text-base transition-all">
                  <ShoppingBag className="w-5 h-5" /><span>{t('checkout')}</span>
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-primary-500" />
                  <span>Daffodil Smart City, Ashulia, Savar, Dhaka</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-primary-500" />
                  <span>{lang === 'bn' ? 'প্রতিদিন সকাল ১১টা - রাত ১১টা' : 'Daily: 11:00 AM – 11:00 PM'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-primary-500 shrink-0" />
                  <a href="tel:01636777551" className="hover:text-brand-primary-400 transition-colors">01636777551</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
