'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/store/CartContext';
import { formatPrice } from '@/lib/constants';
import { PastryIcon } from '@/components/common/Icons';
import styles from './productDetail.module.css';

export default function ProductDetailClient({ product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!product.isAvailable) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className={`container ${styles.page}`}>
      <Link href="/menu" className={styles.backLink}>
        → العودة إلى قائمة الحلويات
      </Link>

      <div className={`card ${styles.detailCard}`}>
        <div className={styles.imageBox}>
          {product.image ? (
            <img src={product.image} alt={product.name} className={styles.image} />
          ) : (
            <div className={styles.placeholder}>
              <PastryIcon size={72} />
            </div>
          )}
        </div>

        <div className={styles.infoBox}>
          <div className={styles.badges}>
            {product.categoryId?.name && (
              <span className="badge badge-pink">{product.categoryId.name}</span>
            )}
            <span className={`badge ${product.isAvailable ? 'badge-success' : 'badge-danger'}`}>
              {product.isAvailable ? 'متاح للطلب' : 'نفدت الكمية'}
            </span>
          </div>

          <h1 className={styles.title}>{product.name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <p className={styles.desc}>
            {product.description || 'حلوى فاخرة محضرة يومياً بأجود المكونات في دار حلويانو.'}
          </p>

          <div className={styles.controls}>
            <div className={styles.qtyBox}>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className={styles.qtyBtn}
                aria-label="تقليل الكمية"
              >
                -
              </button>
              <span className={styles.qtyValue}>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className={styles.qtyBtn}
                aria-label="زيادة الكمية"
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
                ? 'غير متاح حالياً'
                : added
                  ? 'تمت الإضافة إلى السلة'
                  : `إضافة إلى السلة (${formatPrice(product.price * qty)})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
