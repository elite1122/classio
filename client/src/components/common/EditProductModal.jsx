import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { updateMenuItem } from '../../services/menuService';
import {
  X,
  Edit3,
  DollarSign,
  Tag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Minus
} from 'lucide-react';

export default function EditProductModal({ item, isOpen, onClose, onSuccess }) {
  const { lang } = useLanguage();

  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (item) {
      setNameEn(item.name?.en || item.name || '');
      setNameBn(item.name?.bn || item.name || '');
      setBasePrice(item.basePrice || 0);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleAdjustPrice = (delta) => {
    const current = Number(basePrice) || 0;
    const next = Math.max(0, current + delta);
    setBasePrice(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!nameEn.trim() && !nameBn.trim()) {
      setErrorMsg(lang === 'bn' ? 'পণ্যের নাম পূরণ করুন।' : 'Product name is required.');
      return;
    }

    const priceNum = Number(basePrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setErrorMsg(lang === 'bn' ? 'সঠিক মূল্য দিন (কমপক্ষে ০ টাকা)।' : 'Please provide a valid non-negative price.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: {
          en: nameEn.trim() || nameBn.trim(),
          bn: nameBn.trim() || nameEn.trim()
        },
        basePrice: priceNum
      };

      const res = await updateMenuItem(item.id, payload);
      if (res?.success && res.data) {
        setSuccessMsg(
          lang === 'bn'
            ? 'পণ্যের নাম ও মূল্য সফলভাবে আপডেট করা হয়েছে!'
            : 'Product name & price updated successfully!'
        );
        setTimeout(() => {
          if (onSuccess) onSuccess(res.data);
          onClose();
        }, 700);
      } else {
        setErrorMsg(res?.message || 'Failed to update product.');
      }
    } catch (err) {
      setErrorMsg(err?.message || (lang === 'bn' ? 'আপডেট ব্যর্থ হয়েছে। সার্ভার সংযোগ চেক করুন।' : 'Update failed.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-surface-card rounded-3xl border border-surface-elevated shadow-2xl overflow-hidden space-y-5 p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-elevated pb-3">
          <div className="flex items-center gap-2.5">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt=""
                className="w-10 h-10 rounded-xl object-cover border border-zinc-700/60"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-brand-primary-500/10 border border-brand-primary-500/20 text-brand-primary-400 flex items-center justify-center">
                <Edit3 className="w-5 h-5" />
              </div>
            )}
            <div>
              <h2 className="text-base font-black text-white">
                {lang === 'bn' ? 'পণ্য সম্পাদনা (মূল্য ও নাম)' : 'Edit Product (Price & Name)'}
              </h2>
              <span className="text-[11px] text-zinc-400 font-mono">
                {item.itemCode || item.id} • {item.category}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg ? (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {successMsg ? (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* English Name */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              {lang === 'bn' ? 'ইংরেজি নাম (English Name)' : 'Name in English'}
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Thai Soup"
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500"
              />
            </div>
          </div>

          {/* Bengali Name */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              {lang === 'bn' ? 'বাংলা নাম (Bengali Name)' : 'Name in Bengali'}
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder="যেমন: থাই স্যুপ"
                className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-brand-primary-500 font-bengali"
              />
            </div>
          </div>

          {/* Price & Fast adjustments */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              {lang === 'bn' ? 'বর্তমান মূল্য (টাকা ৳)' : 'Base Price (BDT ৳)'}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="text-zinc-400 font-bold text-sm absolute left-3.5 top-1/2 -translate-y-1/2">
                  ৳
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full bg-surface-elevated border border-zinc-700 rounded-xl pl-8 pr-3 py-2 text-base font-black text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              {/* Quick increment / decrement buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleAdjustPrice(-10)}
                  className="p-2 rounded-xl bg-surface-elevated hover:bg-zinc-700 text-zinc-300 border border-zinc-700 text-xs font-bold transition-all"
                  title="-10 BDT"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustPrice(10)}
                  className="p-2 rounded-xl bg-surface-elevated hover:bg-zinc-700 text-zinc-300 border border-zinc-700 text-xs font-bold transition-all"
                  title="+10 BDT"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustPrice(50)}
                  className="px-2.5 py-2 rounded-xl bg-surface-elevated hover:bg-zinc-700 text-brand-primary-400 border border-zinc-700 text-xs font-extrabold transition-all"
                  title="+50 BDT"
                >
                  +50
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-surface-elevated">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-surface-elevated hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-all border border-zinc-700"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black text-xs font-extrabold shadow-lg shadow-brand-primary-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...'}</span>
                </>
              ) : (
                <span>{lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
