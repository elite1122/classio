import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import {
  Plus, Check, ShoppingBag, Search, Loader2, UtensilsCrossed,
  SlidersHorizontal, X, Soup, Flame, Utensils, Coffee, Sparkles
} from 'lucide-react';
import { fetchMenuItems, FALLBACK_MENU_ITEMS } from '../services/menuService';

export default function MenuPage() {
  const { t, lang } = useLanguage();
  const { addItem, totalItemsCount, totalAmount } = useCart();
  const [menuItems, setMenuItems] = useState(FALLBACK_MENU_ITEMS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      const data = await fetchMenuItems(selectedCategory);
      if (isMounted && data) setMenuItems(data);
      if (isMounted) setIsLoading(false);
    }
    loadData();
    return () => { isMounted = false; };
  }, [selectedCategory]);

  const allCategoryDefinitions = [
    { id: 'all',       label: t('allCategories'), icon: UtensilsCrossed },
    { id: 'soups',     label: t('soups'),          icon: Soup },
    { id: 'chicken',   label: t('chicken'),        icon: Flame },
    { id: 'burgers',   label: t('burgers'),        icon: UtensilsCrossed },
    { id: 'pasta',     label: t('pasta'),           icon: Utensils },
    { id: 'beverages', label: t('beverages'),      icon: Coffee },
  ];

  const categories = allCategoryDefinitions.filter(
    (c) => c.id === 'all' || menuItems.some((item) => item.category === c.id && item.isAvailable !== false)
  );

  const filteredItems = menuItems
    .filter((item) => item.isAvailable !== false)
    .filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const itemName = lang === 'bn' ? (item.name?.bn || item.name) : (item.name?.en || item.name);
      const matchesSearch = itemName ? itemName.toLowerCase().includes(searchQuery.toLowerCase()) : true;
      return matchesCategory && matchesSearch;
    });

  const handleAdd = (item) => {
    addItem(item, 1);
    setJustAddedId(item.id);
    setTimeout(() => setJustAddedId(null), 1400);
  };

  return (
    <div className="min-h-screen bg-surface-pitch">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-b from-zinc-900 to-surface-pitch border-b border-surface-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <span className="text-xs font-bold text-brand-primary-500 uppercase tracking-widest">
                {lang === 'bn' ? 'আমাদের মেনু' : 'Our Menu'}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1 flex items-center gap-3">
                <span>{t('menu')}</span>
                {!isLoading && (
                  <span className="text-sm px-2.5 py-1 rounded-full bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20 font-bold">
                    {filteredItems.length} {lang === 'bn' ? 'আইটেম' : 'Items'}
                  </span>
                )}
              </h1>
              <p className="text-sm text-zinc-400 mt-1.5">
                {lang === 'bn' ? 'তাজা উপাদান দিয়ে ক্লাসিও কিচেনে তৈরি সুস্বাদু খাবার।' : 'Freshly prepared dishes crafted with our secret recipes.'}
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'bn' ? 'খাবার খুঁজুন...' : 'Search dishes...'}
                className="w-full bg-surface-card border border-surface-elevated rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-brand-primary-500 transition-colors"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const CatIcon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-brand-primary-500 text-black shadow-lg shadow-brand-primary-500/20'
                      : 'bg-surface-card text-zinc-400 hover:text-white hover:bg-surface-elevated border border-surface-elevated'
                  }`}
                >
                  {CatIcon && <CatIcon className={`w-3.5 h-3.5 ${selectedCategory === cat.id ? 'text-black' : 'text-brand-primary-400'}`} />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Food Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          /* Skeleton Loading */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-surface-card rounded-2xl overflow-hidden border border-surface-elevated animate-pulse">
                <div className="aspect-square bg-surface-elevated" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-surface-elevated rounded-lg w-3/4" />
                  <div className="h-3 bg-surface-elevated rounded-lg w-full" />
                  <div className="h-3 bg-surface-elevated rounded-lg w-2/3" />
                  <div className="h-9 bg-surface-elevated rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-24">
            <UtensilsCrossed className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400 font-semibold">
              {lang === 'bn' ? 'কোনো খাবার পাওয়া যায়নি।' : 'No items found.'}
            </p>
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="mt-4 text-xs text-brand-primary-400 hover:underline font-bold">
                {lang === 'bn' ? 'সার্চ ক্লিয়ার করুন' : 'Clear search'}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => {
              const added = justAddedId === item.id;
              return (
                <div
                  key={item.id}
                  className="group bg-surface-card rounded-2xl overflow-hidden border border-surface-elevated hover:border-brand-primary-500/50 transition-all flex flex-col shadow-md hover:shadow-brand-primary-500/10 hover:shadow-xl"
                >
                  {/* Image */}
                  <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={lang === 'bn' ? item.name?.bn : item.name?.en}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-700">
                        <UtensilsCrossed className="w-10 h-10" />
                      </div>
                    )}
                    {/* Overlay gradient on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Matha Nosto badge */}
                    {item.isMathaNosto && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black bg-brand-crimson-600 text-white shadow-md flex items-center gap-1.5 backdrop-blur-sm">
                        <Sparkles className="w-3 h-3 text-brand-primary-300" />
                        <span>{t('mathaNosto')}</span>
                      </span>
                    )}

                    {/* Price pill on hover */}
                    <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                      <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-sm text-brand-primary-400 font-extrabold text-sm">
                        ৳ {item.basePrice}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3 className="text-sm font-bold text-white group-hover:text-brand-primary-400 transition-colors line-clamp-1">
                          {lang === 'bn' ? item.name.bn : item.name.en}
                        </h3>
                        <span className="text-sm font-extrabold text-brand-primary-400 whitespace-nowrap">
                          ৳ {item.basePrice}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                        {lang === 'bn' ? item.description?.bn : item.description?.en}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-surface-elevated">
                      <button
                        onClick={() => handleAdd(item)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                          added
                            ? 'bg-emerald-500 text-black scale-95'
                            : 'bg-brand-primary-500/10 hover:bg-brand-primary-500 hover:text-black text-brand-primary-400 border border-brand-primary-500/25 hover:border-transparent'
                        }`}
                      >
                        {added ? (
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
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Sticky Cart Bar */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
          <Link
            to="/checkout"
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-brand-primary-500 text-black font-extrabold text-sm shadow-2xl shadow-brand-primary-500/50 active:scale-95 transition-all"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <span>{totalItemsCount} {lang === 'bn' ? 'টি খাবার' : 'items'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-black">৳ {totalAmount}</span>
              <span className="opacity-80">— {t('viewCart')} →</span>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
