'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartContext';
import { formatPrice } from '@/lib/constants';
import { PastryIcon } from '@/components/common/Icons';
import Tilt3DCard from '@/components/common/Tilt3DCard';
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
    <Tilt3DCard className={styles.caseCard} maxTilt={4} scale={1.01}>
      <Link href={`/menu/${product._id}`} className={styles.mediaBox}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className={styles.mediaImg}
            loading="lazy"
          />
        ) : (
          <div className={styles.mediaFallback}>
            <PastryIcon size={40} />
          </div>
        )}
        <div className={styles.mediaFade} aria-hidden="true" />
        {!product.isAvailable && (
          <span className={`badge badge-danger ${styles.soldOutBadge}`}>
            نفدت الكمية
          </span>
        )}
      </Link>

      <div className={styles.captionZone}>
        {categoryName && (
          <span className={styles.copperCategory}>{categoryName}</span>
        )}
        <Link href={`/menu/${product._id}`} className={styles.titleLink}>
          <h3 className={styles.title}>{product.name}</h3>
        </Link>
        <p className={styles.desc}>
          {product.description || 'حلوى فاخرة محضرة يومياً بعناية فائقة في دار حلويانو.'}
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
                ? 'تمت الإضافة'
                : 'إضافة للسلة'}
          </button>
        </div>
      </div>
    </Tilt3DCard>
  );
}
