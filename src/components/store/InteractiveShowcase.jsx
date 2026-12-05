'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import ProductCard from './ProductCard';
import styles from '@/app/page.module.css';

/**
 * شريط وعرض الأقسام التفاعلي في الصفحة الرئيسية
 * يسمح بالتنقل بين الأقسام مع تحريك GSAP سلس عند تبديل المنتجات
 */
export default function InteractiveShowcase({ categories = [], products = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const gridRef = useRef(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const p of products) {
      const slug = p.categoryId?.slug;
      if (slug) {
        counts.set(slug, (counts.get(slug) || 0) + 1);
      }
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products.slice(0, 6);
    return products.filter((p) => p.categoryId?.slug === activeCategory);
  }, [activeCategory, products]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll('[data-showcase-card]');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <div id="showcase">
      {/* شريط الأقسام التفاعلي */}
      <div className={styles.interactiveTabs} role="tablist" aria-label="تصفية حسب القسم">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          className={`${styles.tabCard} ${activeCategory === 'all' ? styles.tabCardActive : ''}`}
        >
          <span className={styles.tabTitle}>المختارات المميزة</span>
          <span className={styles.tabCount}>{Math.min(products.length, 6)}</span>
        </button>

        {categories.map((cat) => {
          const count = categoryCounts.get(cat.slug) || 0;
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat._id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.slug)}
              className={`${styles.tabCard} ${isActive ? styles.tabCardActive : ''}`}
            >
              <span className={styles.tabTitle}>{cat.name}</span>
              <span className={styles.tabCount}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* شبكة خزائن العرض الليلية */}
      {filteredProducts.length === 0 ? (
        <div className="display-case" style={{ padding: 48, textAlign: 'center' }}>
          <div className="masked-rim" aria-hidden="true" />
          <p style={{ color: 'var(--color-body)' }}>
            لا توجد أصناف متاحة ضمن هذا القسم في الوقت الحالي.
          </p>
        </div>
      ) : (
        <div ref={gridRef} className={styles.capabilityGrid}>
          {filteredProducts.map((item) => (
            <div key={item._id} data-showcase-card>
              <ProductCard product={item} />
            </div>
          ))}
        </div>
      )}

      <div className={styles.centerActionWrap}>
        <Link
          href={
            activeCategory === 'all'
              ? '/menu'
              : `/menu?category=${encodeURIComponent(activeCategory)}`
          }
          className="btn btn-outline"
        >
          {activeCategory === 'all'
            ? 'استعراض القائمة الكاملة ←'
            : 'عرض جميع أصناف هذا القسم ←'}
        </Link>
      </div>
    </div>
  );
}
