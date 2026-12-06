'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/components/store/CartContext';
import { DEFAULT_STORE_SETTINGS, buildPromotionalOffers } from '@/lib/offers';
import ProductCard from '@/components/store/ProductCard';
import OffersMarquee from '@/components/store/OffersMarquee';
import styles from './menu.module.css';

export default function MenuClient({
  initialCategories,
  initialProducts,
  initialSettings = null,
}) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const offerParam = searchParams.get('offer') || '';

  const {
    totalCount,
    discountPct,
    discountLabel,
    freeGift,
    freeGiftWrap,
    settings: cartSettings,
  } = useCart();

  const effectiveSettings = useMemo(
    () => ({ ...DEFAULT_STORE_SETTINGS, ...(initialSettings || cartSettings || {}) }),
    [initialSettings, cartSettings]
  );

  const targetedOffer = useMemo(() => {
    if (!offerParam || effectiveSettings.offersEnabled === false) return null;
    const allOffers = buildPromotionalOffers(effectiveSettings, initialProducts);
    return allOffers.find((o) => o.id === offerParam) || null;
  }, [offerParam, effectiveSettings, initialProducts]);

  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (offerParam) setBannerDismissed(false);
  }, [offerParam]);

  const nextMilestone = useMemo(() => {
    if (effectiveSettings.offersEnabled === false) return null;
    const tiers = [
      { minQty: Number(effectiveSettings.tier1MinQty), pct: Number(effectiveSettings.tier1DiscountPct) },
      { minQty: Number(effectiveSettings.tier2MinQty), pct: Number(effectiveSettings.tier2DiscountPct) },
      { minQty: Number(effectiveSettings.tier3MinQty), pct: Number(effectiveSettings.tier3DiscountPct) },
    ]
      .filter((t) => t.minQty > 0 && t.pct > 0)
      .sort((a, b) => a.minQty - b.minQty);

    return tiers.find((t) => totalCount < t.minQty) || null;
  }, [effectiveSettings, totalCount]);

  const showOfferBanner =
    !bannerDismissed &&
    effectiveSettings.offersEnabled !== false &&
    (Boolean(targetedOffer) || totalCount > 0);

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // الفلترة محلياً على البيانات المحمّلة مسبقاً تعطي استجابة فورية (0ms) بدون طلبات API متكررة
  const products = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const hasMin = minPrice !== '' && !Number.isNaN(Number(minPrice));
    const hasMax = maxPrice !== '' && !Number.isNaN(Number(maxPrice));
    const minVal = hasMin ? Math.max(0, Number(minPrice)) : null;
    const maxVal = hasMax ? Math.max(0, Number(maxPrice)) : null;

    let matchedCategoryId = null;
    if (selectedCategory && selectedCategory !== 'all') {
      const cat = initialCategories.find(
        (c) => c.slug === selectedCategory || String(c._id) === selectedCategory
      );
      if (!cat) return [];
      matchedCategoryId = String(cat._id);
    }

    return initialProducts.filter((item) => {
      if (matchedCategoryId) {
        const itemCatId = String(item.categoryId?._id || item.categoryId || '');
        if (itemCatId !== matchedCategoryId) return false;
      }

      if (q) {
        const name = (item.name || '').toLowerCase();
        const desc = (item.description || '').toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }

      if (minVal !== null && item.price < minVal) return false;
      if (maxVal !== null && item.price > maxVal) return false;

      return true;
    });
  }, [initialCategories, initialProducts, selectedCategory, searchQuery, minPrice, maxPrice]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <div className={styles.pageWrap}>
      <div className={`container ${styles.pageTop}`}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>قائمة الحلويات الفاخرة</h1>
            <p className={styles.subtitle}>
              تصفح أصناف الدار وابحث حسب القسم أو الفئة السعرية
            </p>
          </div>
        </div>

        <div className={`card ${styles.filterBox}`}>
        <div className={styles.filterInputs}>
          <div className="field-group" style={{ flex: 2 }}>
            <label htmlFor="menu-search" className="field-label">
              البحث بالاسم
            </label>
            <input
              id="menu-search"
              type="search"
              className="field-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="field-group" style={{ flex: 1 }}>
            <label htmlFor="min-price" className="field-label">
              الحد الأدنى للسعر (ج.م)
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              className="field-input"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div className="field-group" style={{ flex: 1 }}>
            <label htmlFor="max-price" className="field-label">
              الحد الأقصى للسعر (ج.م)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              className="field-input"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.categoryPills}>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`${styles.pill} ${selectedCategory === 'all' ? styles.activePill : ''}`}
          >
            جميع الأقسام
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
      </div>

      {effectiveSettings.offersEnabled !== false && (
        <section className={styles.offersBand} aria-label="عروض وباقات الدار">
          <div className="container">
            <div className={styles.offersBandHead}>
              <h2 className={styles.offersBandTitle}>عروض وباقات الدار</h2>
              <span className={styles.offersBandHint}>
                اضغط على أي عرض لمعاينة مكوناته وطلب الباقة مباشرة
              </span>
            </div>
          </div>
          <OffersMarquee settings={effectiveSettings} products={initialProducts} />
        </section>
      )}

      <div className={`container ${styles.pageBottom}`}>
        {showOfferBanner && (
        <div className={styles.offerBanner} role="status" aria-live="polite">
          <div className={styles.offerBannerMain}>
            <span className={styles.offerBannerBadge}>
              {targetedOffer ? targetedOffer.badge || 'عرض مفعّل' : 'عروض السلة'}
            </span>
            <div className={styles.offerBannerText}>
              {targetedOffer ? (
                <>
                  <strong>{targetedOffer.title}</strong>
                  {' — '}
                  {totalCount >= (Number(targetedOffer.targetQty) || 3) ? (
                    <span className={styles.offerBannerSuccess}>
                      تم استيفاء عدد القطع ({totalCount}/{Number(targetedOffer.targetQty) || 3}) والخصم جاهز في السلة!
                    </span>
                  ) : (
                    <span>
                      في سلتك حالياً {totalCount} من {Number(targetedOffer.targetQty) || 3} قطع — أضف{' '}
                      {(Number(targetedOffer.targetQty) || 3) - totalCount} لتفعيل العرض.
                    </span>
                  )}
                </>
              ) : (
                <>
                  {discountPct > 0 ? (
                    <span className={styles.offerBannerSuccess}>
                      ✓ مفعّل الآن: {discountLabel}
                      {freeGift ? ` + ${freeGift}` : ''}
                      {freeGiftWrap ? ' + تغليف فاخر مجاني' : ''}
                    </span>
                  ) : (
                    <span>في سلتك {totalCount} قطعة</span>
                  )}
                  {nextMilestone && (
                    <span>
                      {' • '}أضف {nextMilestone.minQty - totalCount} قطع إضافية للوصول إلى خصم{' '}
                      {nextMilestone.pct}%
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className={styles.offerBannerActions}>
            {totalCount > 0 && (
              <Link href="/cart" className={`btn btn-primary ${styles.offerCartBtn}`}>
                مراجعة السلة ({totalCount}) ←
              </Link>
            )}
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className={styles.offerDismissBtn}
              aria-label="إخفاء شريط العرض"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {products.length === 0 ? (
        <div className={`card ${styles.stateBox}`}>
          <p>لا توجد أصناف مطابقة لخيارات البحث الحالية.</p>
          <button type="button" onClick={resetFilters} className="btn btn-secondary">
            إعادة تعيين الفلاتر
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
    </div>
  );
}
