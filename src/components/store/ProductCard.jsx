'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartContext';
import { formatPrice } from '@/lib/constants';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!product.isAvailable) return;
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const categoryName = product.categoryId?.name || '';

  return (
    <article className={`card ${styles.card}`}>
      <Link href={`/menu/${product._id}`} className={styles.thumbWrap}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className={styles.thumbImg}
            loading="lazy"
          />
        ) : (
          <div className={styles.thumbPlaceholder}>🍰</div>
        )}
        {categoryName && (
          <span className={`badge badge-pink ${styles.catBadge}`}>
            {categoryName}
          </span>
        )}
        {!product.isAvailable && (
          <span className={`badge badge-danger ${styles.soldOutBadge}`}>
            خلص دلوقتي
          </span>
        )}
      </Link>

      <div className={styles.body}>
        <Link href={`/menu/${product._id}`} className={styles.titleLink}>
          <h3 className={styles.title}>{product.name}</h3>
        </Link>
        <p className={styles.desc}>
          {product.description || 'حلوى طازجة محضرة يومياً في مطبخ حلويانو.'}
        </p>

        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.isAvailable}
            className={`btn ${added ? 'btn-primary' : 'btn-secondary'} ${styles.addBtn}`}
          >
            {!product.isAvailable
              ? 'غير متاح'
              : added
                ? 'تمت الإضافة ✓'
                : '+ أضف للسلة'}
          </button>
        </div>
      </div>
    </article>
  );
}
