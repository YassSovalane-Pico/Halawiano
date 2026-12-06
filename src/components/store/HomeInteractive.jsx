'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/common/LanguageContext';
import styles from '@/app/page.module.css';

export function HomeOpeningCopy() {
  const { t } = useLanguage();
  return (
    <>
      <h1 className={`serif-display ${styles.openingHeadline}`} data-animate>
        {t.home.headlinePre}
        <span className="serif-italic">{t.home.headlineItalic}</span>
      </h1>
      <p className={styles.openingSupport} data-animate>
        {t.home.support}
      </p>
    </>
  );
}

export function HomeProofStrip({ categories = [] }) {
  const { t, locCategory, isRtl } = useLanguage();
  if (!categories.length) return null;

  return (
    <div className={styles.openingProofStrip}>
      <span className={styles.proofLabel}>{t.home.proofLabel}</span>
      <div className={styles.heroCategoryRail}>
        {categories.map((cat) => (
          <Link
            key={cat._id}
            href={`/menu?category=${encodeURIComponent(cat.slug)}`}
            className={styles.heroCatPill}
          >
            <span className={styles.heroCatDot} aria-hidden="true" />
            <span>{locCategory(cat).name}</span>
            <span className={styles.heroCatArrow} aria-hidden="true">
              {isRtl ? '←' : '→'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function HomeShowcaseLead() {
  const { t } = useLanguage();
  return (
    <div className={styles.chapterLead}>
      <h2 className={`serif-display ${styles.chapterHeading}`} data-animate>
        {t.home.showcaseHeadingPre}
        <span className="serif-italic">{t.home.showcaseHeadingItalic}</span>
        {t.home.showcaseHeadingPost}
      </h2>
      <p className={styles.chapterSupport} data-animate>
        {t.home.showcaseSupport}
      </p>
    </div>
  );
}

export function HomeOffersLead() {
  const { t } = useLanguage();
  return (
    <div className={styles.chapterLead}>
      <h2 className={`serif-display ${styles.sectionHeading}`} data-animate>
        {t.home.offersHeadingPre}
        <span className="serif-italic">{t.home.offersHeadingItalic}</span>
        {t.home.offersHeadingPost}
      </h2>
      <p className={styles.chapterSupport} data-animate>
        {t.home.offersSupport}
      </p>
    </div>
  );
}

export function HomeWarmCopy() {
  const { t } = useLanguage();
  return (
    <>
      <h2 className={`serif-display ${styles.closingHeading}`}>
        {t.home.closingPre}
        <span className="serif-italic">{t.home.closingItalic}</span>
      </h2>
      <p className={styles.warmSupport}>{t.home.warmSupport}</p>
    </>
  );
}

/**
 * حقل البحث المدمج في الافتتاحية السينمائية
 */
export function OpeningSearchShell() {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/menu?q=${encodeURIComponent(trimmed)}` : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.openingShell}>
      <label htmlFor="hero-search" className={styles.srOnly}>
        {t.home.searchLabel}
      </label>
      <input
        id="hero-search"
        type="search"
        className={styles.openingInput}
        placeholder={t.home.searchPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className={`btn btn-primary ${styles.openingBtn}`}>
        {t.home.searchBtn}
      </button>
    </form>
  );
}

/**
 * حاوية التحويل الدائرية في القسم الختامي الدافئ
 */
export function WarmConversionPill() {
  const router = useRouter();
  const { t } = useLanguage();
  const [phone, setPhone] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = phone.trim();
    router.push(trimmed ? '/register' : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.emailPill}>
      <label htmlFor="warm-phone" className={styles.srOnly}>
        {t.home.phonePlaceholder}
      </label>
      <input
        id="warm-phone"
        type="tel"
        className={styles.pillInput}
        placeholder={t.home.phonePlaceholder}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" className={`btn btn-pill ${styles.pillAction}`}>
        {t.home.startNow}
      </button>
    </form>
  );
}
