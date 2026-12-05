'use client';

import Link from 'next/link';
import { useCart } from '@/components/store/CartContext';
import { formatPrice } from '@/lib/constants';
import styles from './cart.module.css';

export default function CartPage() {
  const {
    items,
    isReady,
    totalCount,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!isReady) {
    return (
      <div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>
        جاري تحميل السلة...
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>سلة المشتريات 🛒</h1>
        {items.length > 0 && (
          <button type="button" onClick={clearCart} className="btn btn-outline">
            تفريغ السلة
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={`card ${styles.emptyCard}`}>
          <div className={styles.emptyIcon}>🧁</div>
          <h2>سلتك فاضية دلوقتي</h2>
          <p>تصفح المنيو واختار حلوياتك المفضلة من حلويانو</p>
          <Link href="/menu" className="btn btn-primary">
            تصفح المنيو
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          <div className={styles.itemsList}>
            {items.map((item) => (
              <div key={item.productId} className={`card ${styles.itemRow}`}>
                <div className={styles.itemThumb}>
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span>🍰</span>
                  )}
                </div>

                <div className={styles.itemInfo}>
                  <Link href={`/menu/${item.productId}`} className={styles.itemName}>
                    {item.name}
                  </Link>
                  <span className={styles.itemPrice}>
                    {formatPrice(item.price)} للقطعة
                  </span>
                </div>

                <div className={styles.itemControls}>
                  <div className={styles.qtyBox}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="إنقاص الكمية"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label="زيادة الكمية"
                    >
                      +
                    </button>
                  </div>

                  <strong className={styles.lineTotal}>
                    {formatPrice(item.price * item.quantity)}
                  </strong>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className={styles.removeBtn}
                    aria-label="حذف المنتج"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className={`card ${styles.summaryCard}`}>
            <h2 className={styles.summaryTitle}>ملخص الطلب</h2>
            <div className={styles.summaryRow}>
              <span>عدد القطع</span>
              <strong>{totalCount}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>طريقة الدفع</span>
              <span className="badge badge-pink">عند الاستلام</span>
            </div>
            <div className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.grandTotal}`}>
              <span>الإجمالي</span>
              <strong>{formatPrice(totalAmount)}</strong>
            </div>
            <Link href="/checkout" className={`btn btn-primary ${styles.checkoutBtn}`}>
              إتمام الطلب
            </Link>
            <Link href="/menu" className="btn btn-outline" style={{ width: '100%' }}>
              إضافة حلويات أخرى
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
