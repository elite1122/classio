import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { Plus, Check, ShoppingBag, Search } from 'lucide-react';

const MENU_DATA = [
  { id: 'item_1', name: { bn: 'থাই স্যুপ', en: 'Thai Soup' }, category: 'soups', basePrice: 220, isMathaNosto: true, isAvailable: true },
  { id: 'item_2', name: { bn: 'ওয়ানথন', en: 'Wonton' }, category: 'soups', basePrice: 180, isMathaNosto: false, isAvailable: true },
  { id: 'item_3', name: { bn: 'চিকেন ফ্রাই', en: 'Chicken Fry' }, category: 'chicken', basePrice: 190, isMathaNosto: false, isAvailable: true },
  { id: 'item_4', name: { bn: 'ক্লাসিও বার্গার', en: 'Classio Burger' }, category: 'burgers', basePrice: 280, isMathaNosto: true, isAvailable: true },
  { id: 'item_5', name: { bn: 'ক্লাব স্যান্ডউইচ', en: 'Club Sandwich' }, category: 'burgers', basePrice: 240, isMathaNosto: false, isAvailable: true },
  { id: 'item_6', name: { bn: 'সাব স্যান্ডউইচ', en: 'Sub Sandwich' }, category: 'burgers', basePrice: 220, isMathaNosto: false, isAvailable: true },
  { id: 'item_7', name: { bn: 'চিকেন শর্মা', en: 'Chicken Shawarma' }, category: 'chicken', basePrice: 160, isMathaNosto: false, isAvailable: true },
  { id: 'item_8', name: { bn: 'মিট বক্স', en: 'Meat Box' }, category: 'chicken', basePrice: 260, isMathaNosto: true, isAvailable: true },
  { id: 'item_9', name: { bn: 'বেকড পাস্তা', en: 'Baked Pasta' }, category: 'pasta', basePrice: 320, isMathaNosto: false, isAvailable: true },
  { id: 'item_10', name: { bn: 'চিকেন চাউমিন', en: 'Chicken Chow Mein' }, category: 'pasta', basePrice: 260, isMathaNosto: false, isAvailable: true },
  { id: 'item_11', name: { bn: 'চিকেন টেন্ডার্স', en: 'Chicken Tenders' }, category: 'chicken', basePrice: 210, isMathaNosto: false, isAvailable: true },
  { id: 'item_12', name: { bn: 'চিকেন তেহারি', en: 'Chicken Tehari' }, category: 'chicken', basePrice: 250, isMathaNosto: false, isAvailable: true },
  { id: 'item_13', name: { bn: 'চিকেন সিজলিং', en: 'Chicken Sizzling' }, category: 'chicken', basePrice: 340, isMathaNosto: false, isAvailable: true },
  { id: 'item_14', name: { bn: 'বারবিকিউ চিকেন', en: 'BBQ Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true },
  { id: 'item_15', name: { bn: 'মশলা চিকেন', en: 'Masala Chicken' }, category: 'chicken', basePrice: 270, isMathaNosto: false, isAvailable: true },
  { id: 'item_16', name: { bn: 'মেক্সিকান চিকেন', en: 'Mexican Chicken' }, category: 'chicken', basePrice: 290, isMathaNosto: false, isAvailable: true },
  { id: 'item_17', name: { bn: 'চিকেন উইংস', en: 'Chicken Wings' }, category: 'chicken', basePrice: 200, isMathaNosto: false, isAvailable: true },
  { id: 'item_18', name: { bn: 'কোকাকোলা (২৫০ মি.লি.)', en: 'Coca-Cola (250ml)' }, category: 'beverages', basePrice: 40, isMathaNosto: false, isAvailable: true },
  { id: 'item_19', name: { bn: 'মোজো (২৫০ মি.লি.)', en: 'Mojo (250ml)' }, category: 'beverages', basePrice: 30, isMathaNosto: false, isAvailable: true },
  { id: 'item_20', name: { bn: 'ফ্রুটিকা জুস', en: 'Frutika Juice' }, category: 'beverages', basePrice: 45, isMathaNosto: false, isAvailable: true },
  { id: 'item_21', name: { bn: 'মিনারেল ওয়াটার (৫০০ মি.লি.)', en: 'Mineral Water (500ml)' }, category: 'beverages', basePrice: 20, isMathaNosto: false, isAvailable: true },
];

export default function MenuPage() {
  const { t, lang } = useLanguage();
  const { addItem, totalItemsCount, totalAmount } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  const categories = [
    { id: 'all', label: t('allCategories') },
    { id: 'soups', label: t('soups') },
    { id: 'burgers', label: t('burgers') },
    { id: 'pasta', label: t('pasta') },
    { id: 'chicken', label: t('chicken') },
    { id: 'beverages', label: t('beverages') },
  ];

  const filteredItems = MENU_DATA.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const itemName = lang === 'bn' ? item.name.bn : item.name.en;
    const matchesSearch = itemName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (item) => {
    addItem(item, 1);
    setJustAddedId(item.id);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-card pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <span>{t('menu')}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20 font-bold">
              {filteredItems.length} {lang === 'bn' ? 'আইটেম' : 'Items'}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {lang === 'bn' ? 'তাজা উপাদান দিয়ে ক্লাসিও কিচেনে তৈরি সুস্বাদু খাবার।' : 'Freshly prepared dishes with secret recipes.'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'খাবার খুঁজুন...' : 'Search dishes...'}
            className="w-full bg-surface-card border border-surface-elevated rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-brand-primary-500 transition-colors"
          />
        </div>
      </div>

      {/* Horizontal Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-brand-primary-500 text-black shadow-md'
                : 'bg-surface-card text-zinc-400 hover:text-white border border-surface-elevated'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Food Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group bg-surface-card rounded-2xl p-5 border border-surface-elevated hover:border-brand-primary-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-base font-bold text-white group-hover:text-brand-primary-400 transition-colors">
                  {lang === 'bn' ? item.name.bn : item.name.en}
                </h3>
                <span className="text-base font-extrabold text-brand-primary-400 whitespace-nowrap">
                  ৳ {item.basePrice}
                </span>
              </div>

              {item.isMathaNosto ? (
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-brand-crimson-600 text-white mb-2 shadow-sm">
                  {t('mathaNosto')}
                </span>
              ) : null}
            </div>

            <div className="mt-5 pt-3 border-t border-surface-elevated flex items-center justify-between">
              <span className="text-xs text-zinc-500 font-medium">
                {lang === 'bn' ? 'ফ্রেশ রেডি' : 'Prepared fresh'}
              </span>
              <button
                onClick={() => handleAdd(item)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  justAddedId === item.id
                    ? 'bg-emerald-500 text-black'
                    : 'bg-brand-primary-500 hover:bg-brand-primary-400 text-black active:scale-95'
                }`}
              >
                {justAddedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{t('addedToCart')}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('addToCart')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Sticky Floating Cart Bar */}
      {totalItemsCount > 0 ? (
        <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
          <Link
            to="/checkout"
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-brand-primary-500 text-black font-extrabold text-sm shadow-2xl shadow-brand-primary-500/40"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <span>{totalItemsCount} {lang === 'bn' ? 'টি খাবার' : 'items'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>৳ {totalAmount}</span>
              <span>— {t('viewCart')} →</span>
            </div>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
