'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LANG,
  LANG_STORAGE_KEY,
  UI_DICT,
  formatLocalizedDate,
  formatLocalizedPrice,
  getLocalizedBenefitLabel,
  getLocalizedCategory,
  getLocalizedOffer,
  getLocalizedProduct,
  ORDER_STATUS_EN,
} from '@/lib/i18n';
import { ORDER_STATUS_MAP } from '@/lib/constants';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'en' || stored === 'ar') {
        setLangState(stored);
      }
    } catch {
      // تجاهل أخطاء localStorage
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    const clean = nextLang === 'en' ? 'en' : 'ar';
    setLangState(clean);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, clean);
      document.cookie = `${LANG_STORAGE_KEY}=${clean}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  const value = useMemo(() => {
    const dict = UI_DICT[lang] || UI_DICT.ar;
    return {
      lang,
      isRtl: lang !== 'en',
      setLang,
      t: dict,
      fmtPrice: (amt) => formatLocalizedPrice(amt, lang),
      fmtDate: (d) => formatLocalizedDate(d, lang),
      locCategory: (c) => getLocalizedCategory(c, lang),
      locProduct: (p) => getLocalizedProduct(p, lang),
      locOffer: (o) => getLocalizedOffer(o, lang),
      locBenefit: (lbl) => getLocalizedBenefitLabel(lbl, lang),
      locStatusLabel: (key) =>
        lang === 'en'
          ? ORDER_STATUS_EN[key] || key
          : ORDER_STATUS_MAP[key]?.label || key,
    };
  }, [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
