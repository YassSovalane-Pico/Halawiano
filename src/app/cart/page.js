'use client';

import Link from 'next/link';
import { useCart } from '@/components/store/CartContext';
import { formatPrice } from '@/lib/constants';
import { CartIcon, PastryIcon } from '@/components/common/Icons';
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
        جاري تحميل سلة المشتريات...
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>سلة المشتريات</h1>
        {items.length > 0 && (
          <button type="button" onClick={clearCart} className="btn btn-outline">
            إفراغ السلة
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={`card ${styles.emptyCard}`}>
          <div className={styles.emptyIcon}>
            <CartIcon size={54} />
          </div>
          <h2>سلة المشتريات فارغة حالياً</h2>
          <p>يمكنكم استعراض قائمة الحلويات واختيار أصنافكم المفضلة</p>
          <Link href="/menu" className="btn btn-primary">
            استعراض القائمة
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
                    <PastryIcon size={28} />
                  )}
                </div>

                <div className={styles.itemInfo}>
                  <Link href={`/menu/${item.productId}`} className={styles.itemName}>
                    {item.name}
                  </Link>
                  <span className={styles.itemPrice}>
                    {formatPrice(item.price)} للوحدة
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
                    aria-label="حذف الصنف"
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
              <span>إجمالي القطع</span>
              <strong>{totalCount}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>آلية السداد</span>
              <span className="badge badge-pink">نقداً عند الاستلام</span>
            </div>
            <div className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.grandTotal}`}>
              <span>الإجمالي النهائي</span>
              <strong>{formatPrice(totalAmount)}</strong>
            </div>
            <Link href="/checkout" className={`btn btn-primary ${styles.checkoutBtn}`}>
              المتابعة لتأكيد الطلب
            </Link>
            <Link href="/menu" className="btn btn-outline" style={{ width: '100%' }}>
              إضافة أصناف أخرى
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
