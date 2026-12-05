'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/app/page.module.css';

/**
 * حقل البحث المدمج في الافتتاحية السينمائية (400×48px + زر أبيض بحواف 6px)
 */
export function OpeningSearchShell() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/menu?q=${encodeURIComponent(trimmed)}` : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.openingShell}>
      <label htmlFor="hero-search" className={styles.srOnly}>
        ابحث في قائمة الحلويات
      </label>
      <input
        id="hero-search"
        type="search"
        className={styles.openingInput}
        placeholder="ابحث في القائمة"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className={`btn btn-primary ${styles.openingBtn}`}>
        استعراض
      </button>
    </form>
  );
}

/**
 * حاوية التحويل الدائرية في القسم الختامي الدافئ (520×60px Pill + زر أبيض 48px)
 */
export function WarmConversionPill() {
  const router = useRouter();
  const [phone, setPhone] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = phone.trim();
    router.push(trimmed ? `/register` : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.emailPill}>
      <label htmlFor="warm-phone" className={styles.srOnly}>
        ابدأ طلبك عبر حساب حلويانو
      </label>
      <input
        id="warm-phone"
        type="tel"
        className={styles.pillInput}
        placeholder="رقم الهاتف"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" className={`btn btn-pill ${styles.pillAction}`}>
        ابدأ الآن
      </button>
    </form>
  );
}

