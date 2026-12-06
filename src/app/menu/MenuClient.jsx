'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/components/store/CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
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
  const { lang, t, locCategory, locProduct, locOffer, locBenefit, isRtl } = useLanguage();

  const effectiveSettings = useMemo(
    () => ({ ...DEFAULT_STORE_SETTINGS, ...(initialSettings || cartSettings || {}) }),
    [initialSettings, cartSettings]
  );

  const targetedOffer = useMemo(() => {
    if (!offerParam || effectiveSettings.offersEnabled === false) return null;
    const allOffers = buildPromotionalOffers(effectiveSettings, initialProducts);
    const found = allOffers.find((o) => o.id === offerParam);
    return found ? locOffer(found) : null;
  }, [offerParam, effectiveSettings, initialProducts, locOffer]);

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
      .filter((tr) => tr.minQty > 0 && tr.pct > 0)
      .sort((a, b) => a.minQty - b.minQty);

    return tiers.find((tr) => totalCount < tr.minQty) || null;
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

  // الفلترة محلياً على الأسماء العربية والإنجليزية تعطي استجابة فورية (0ms)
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
        const nameAr = (item.name || '').toLowerCase();
        const descAr = (item.description || '').toLowerCase();
        const lp = locProduct(item);
        const nameLoc = (lp.name || '').toLowerCase();
        const descLoc = (lp.description || '').toLowerCase();
        if (
          !nameAr.includes(q) &&
          !descAr.includes(q) &&
          !nameLoc.includes(q) &&
          !descLoc.includes(q)
        ) {
          return false;
        }
      }

      if (minVal !== null && item.price < minVal) return false;
      if (maxVal !== null && item.price > maxVal) return false;

      return true;
    });
  }, [initialCategories, initialProducts, selectedCategory, searchQuery, minPrice, maxPrice, locProduct]);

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
            <h1 className={styles.title}>{t.menu.title}</h1>
            <p className={styles.subtitle}>{t.menu.subtitle}</p>
          </div>
        </div>

        <div className={`card ${styles.filterBox}`}>
          <div className={styles.filterInputs}>
            <div className="field-group" style={{ flex: 2 }}>
              <label htmlFor="menu-search" className="field-label">
                {t.menu.searchByName}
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
                {t.menu.minPrice}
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
                {t.menu.maxPrice}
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
              {t.menu.allCategories}
            </button>
            {initialCategories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`${styles.pill} ${selectedCategory === cat.slug ? styles.activePill : ''}`}
              >
                {locCategory(cat).name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {effectiveSettings.offersEnabled !== false && (
        <section className={styles.offersBand} aria-label={t.menu.offersTitle}>
          <div className="container">
            <div className={styles.offersBandHead}>
              <h2 className={styles.offersBandTitle}>{t.menu.offersTitle}</h2>
              <span className={styles.offersBandHint}>{t.menu.offersHint}</span>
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
                {targetedOffer ? targetedOffer.badge || t.menu.activeOfferTag : t.menu.cartOffersTag}
              </span>
              <div className={styles.offerBannerText}>
                {targetedOffer ? (
                  <>
                    <strong>{targetedOffer.title}</strong>
                    {' — '}
                    {totalCount >= (Number(targetedOffer.targetQty) || 3) ? (
                      <span className={styles.offerBannerSuccess}>
                        {lang === 'en'
                          ? `Target reached (${totalCount}/${Number(targetedOffer.targetQty) || 3}) — discount ready in your cart!`
                          : `تم استيفاء عدد القطع (${totalCount}/${Number(targetedOffer.targetQty) || 3}) والخصم جاهز في السلة!`}
                      </span>
                    ) : (
                      <span>
                        {lang === 'en'
                          ? `${totalCount} of ${Number(targetedOffer.targetQty) || 3} items in cart — add ${(Number(targetedOffer.targetQty) || 3) - totalCount} more to unlock.`
                          : `في سلتك حالياً ${totalCount} من ${Number(targetedOffer.targetQty) || 3} قطع — أضف ${(Number(targetedOffer.targetQty) || 3) - totalCount} لتفعيل العرض.`}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    {discountPct > 0 ? (
                      <span className={styles.offerBannerSuccess}>
                        ✓ {lang === 'en' ? 'Active:' : 'مفعّل الآن:'} {locBenefit(discountLabel)}
                        {freeGift ? ` + ${locBenefit(freeGift)}` : ''}
                        {freeGiftWrap
                          ? lang === 'en'
                            ? ' + Free Luxury Gift Wrap'
                            : ' + تغليف فاخر مجاني'
                          : ''}
                      </span>
                    ) : (
                      <span>
                        {lang === 'en'
                          ? `${totalCount} item(s) in your cart`
                          : `في سلتك ${totalCount} قطعة`}
                      </span>
                    )}
                    {nextMilestone && (
                      <span>
                        {' • '}
                        {lang === 'en'
                          ? `Add ${nextMilestone.minQty - totalCount} more to unlock ${nextMilestone.pct}% off`
                          : `أضف ${nextMilestone.minQty - totalCount} قطع إضافية للوصول إلى خصم ${nextMilestone.pct}%`}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className={styles.offerBannerActions}>
              {totalCount > 0 && (
                <Link href="/cart" className={`btn btn-primary ${styles.offerCartBtn}`}>
                  {t.menu.reviewCart} ({totalCount}) {isRtl ? '←' : '→'}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                className={styles.offerDismissBtn}
                aria-label={t.offers.closeLabel}
              >
                ×
              </button>
            </div>
          </div>
        )}

        {products.length === 0 ? (
          <div className={`card ${styles.stateBox}`}>
            <p>{t.menu.noResults}</p>
            <button type="button" onClick={resetFilters} className="btn btn-secondary">
              {t.menu.resetFilters}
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
