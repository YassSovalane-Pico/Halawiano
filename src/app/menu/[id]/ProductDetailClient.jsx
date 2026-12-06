'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/store/CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
import ProductCard from '@/components/store/ProductCard';
import { PastryIcon } from '@/components/common/Icons';
import styles from './productDetail.module.css';

export default function ProductDetailClient({ product, relatedProducts = [] }) {
  const { addItem } = useCart();
  const { t, locProduct, fmtPrice } = useLanguage();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!product.isAvailable) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const localized = locProduct(product);

  return (
    <div className={`container ${styles.page}`}>
      <Link href="/menu" className={styles.backLink}>
        {t.product.backToMenu}
      </Link>

      <div className={`card ${styles.detailCard}`}>
        <div className={styles.imageBox}>
          {product.image ? (
            <img src={product.image} alt={localized.name} className={styles.image} />
          ) : (
            <div className={styles.placeholder}>
              <PastryIcon size={72} />
            </div>
          )}
        </div>

        <div className={styles.infoBox}>
          <div className={styles.badges}>
            {localized.categoryName && (
              <span className="badge badge-pink">{localized.categoryName}</span>
            )}
            <span className={`badge ${product.isAvailable ? 'badge-success' : 'badge-danger'}`}>
              {product.isAvailable ? t.product.availableBadge : t.product.soldOut}
            </span>
          </div>

          <h1 className={styles.title}>{localized.name}</h1>
          <p className={styles.price}>{fmtPrice(product.price)}</p>
          <p className={styles.desc}>{localized.description}</p>

          <div className={styles.controls}>
            <div className={styles.qtyBox}>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className={styles.qtyBtn}
                aria-label="−"
              >
                -
              </button>
              <span className={styles.qtyValue}>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className={styles.qtyBtn}
                aria-label="+"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!product.isAvailable}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {!product.isAvailable
                ? t.product.unavailableNow
                : added
                  ? t.product.addedToCart
                  : `${t.product.addWithTotal} (${fmtPrice(product.price * qty)})`}
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className={styles.relatedSection}>
          <div className={styles.relatedHeader}>
            <h2 className={`serif-display ${styles.relatedTitle}`}>
              {t.product.relatedTitle}
            </h2>
            <Link
              href={
                product.categoryId?.slug
                  ? `/menu?category=${encodeURIComponent(product.categoryId.slug)}`
                  : '/menu'
              }
              className={styles.relatedLink}
            >
              {t.product.showMore}
            </Link>
          </div>
          <div className={styles.relatedGrid}>
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
