'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/store/ProductCard';
import styles from './menu.module.css';

export default function MenuClient({ initialCategories, initialProducts }) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (searchQuery.trim()) params.set('q', searchQuery.trim());
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedCategory, searchQuery, minPrice, maxPrice]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>منيو حلويانو 🍰</h1>
          <p className={styles.subtitle}>
            ابحث عن حلوتك المفضلة أو صفّي حسب القسم والسعر
          </p>
        </div>
      </div>

      {/* شريط البحث والفلترة */}
      <div className={`card ${styles.filterBox}`}>
        <div className={styles.filterInputs}>
          <div className="field-group" style={{ flex: 2 }}>
            <label htmlFor="menu-search" className="field-label">
              ابحث بالاسم
            </label>
            <input
              id="menu-search"
              type="search"
              className="field-input"
              placeholder="مثال: تورتة، كنافة، دوناتس..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="field-group" style={{ flex: 1 }}>
            <label htmlFor="min-price" className="field-label">
              أقل سعر (ج.م)
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              className="field-input"
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div className="field-group" style={{ flex: 1 }}>
            <label htmlFor="max-price" className="field-label">
              أعلى سعر (ج.م)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              className="field-input"
              placeholder="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        {/* أزرار الأقسام */}
        <div className={styles.categoryPills}>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`${styles.pill} ${selectedCategory === 'all' ? styles.activePill : ''}`}
          >
            الكل
          </button>
          {initialCategories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`${styles.pill} ${selectedCategory === cat.slug ? styles.activePill : ''}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* النتائج */}
      {loading ? (
        <div className={styles.stateBox}>جاري تحميل الحلويات...</div>
      ) : products.length === 0 ? (
        <div className={`card ${styles.stateBox}`}>
          <p>مفيش حلويات مطابقة لبحثك حالياً 🍓</p>
          <button type="button" onClick={resetFilters} className="btn btn-secondary">
            إعادة ضبط الفلاتر
          </button>
        </div>
      ) : (
        <div className={styles.productsGrid}>
          {products.map((item) => (
            <ProductCard key={item._id} product={item} />
          ))}
        </div>
      )}
    </div>
  );
}
