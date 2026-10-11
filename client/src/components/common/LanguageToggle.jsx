import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe } from 'lucide-react';

export default function LanguageToggle() {
  const { lang, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      type="button"
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-surface-card hover:bg-surface-elevated text-white border border-surface-elevated transition-colors"
      title={lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
      aria-label="Toggle Language"
    >
      <Globe className="w-3.5 h-3.5 text-brand-primary-500" />
      <span className={lang === 'bn' ? 'text-brand-primary-500' : 'text-zinc-400'}>বাং</span>
      <span className="text-zinc-600">/</span>
      <span className={lang === 'en' ? 'text-brand-primary-500' : 'text-zinc-400'}>EN</span>
    </button>
  );
}
