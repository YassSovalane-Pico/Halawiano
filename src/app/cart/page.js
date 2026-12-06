'use client';

import Link from 'next/link';
import { useCart } from '@/components/store/CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
import { CartIcon, PastryIcon } from '@/components/common/Icons';
import styles from './cart.module.css';

export default function CartPage() {
  const {
    items,
    isReady,
    totalCount,
    subtotalAmount,
    discountAmount,
    discountLabel,
    freeGift,
    freeGiftWrap,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { t, fmtPrice, locProduct, locBenefit } = useLanguage();

  if (!isReady) {
    return (
      <div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>
        {t.cart.loading}
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t.cart.title}</h1>
        {items.length > 0 && (
          <button type="button" onClick={clearCart} className="btn btn-outline">
            {t.cart.clear}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={`card ${styles.emptyCard}`}>
          <div className={styles.emptyIcon}>
            <CartIcon size={54} />
          </div>
          <h2>{t.cart.emptyTitle}</h2>
          <p>{t.cart.emptyDesc}</p>
          <Link href="/menu" className="btn btn-primary">
            {t.cart.browseMenu}
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          <div className={styles.itemsList}>
            {items.map((item) => {
              const displayName = locProduct(item).name;
              return (
                <div key={item.productId} className={`card ${styles.itemRow}`}>
                  <div className={styles.itemThumb}>
                    {item.image ? (
                      <img src={item.image} alt={displayName} />
                    ) : (
                      <PastryIcon size={28} />
                    )}
                  </div>

                  <div className={styles.itemInfo}>
                    <Link href={`/menu/${item.productId}`} className={styles.itemName}>
                      {displayName}
                    </Link>
                    <span className={styles.itemPrice}>
                      {fmtPrice(item.price)} {t.cart.perUnit}
                    </span>
                  </div>

                  <div className={styles.itemControls}>
                    <div className={styles.qtyBox}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label="−"
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label="+"
                      >
                        +
                      </button>
                    </div>

                    <strong className={styles.lineTotal}>
                      {fmtPrice(item.price * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className={styles.removeBtn}
                    >
                      {t.cart.remove}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className={`card ${styles.summaryCard}`}>
            <h2 className={styles.summaryTitle}>{t.cart.summary}</h2>
            <div className={styles.summaryRow}>
              <span>{t.cart.totalItems}</span>
              <strong>{totalCount}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>{t.cart.subtotal}</span>
              <strong>{fmtPrice(subtotalAmount)}</strong>
            </div>
            {discountAmount > 0 && (
              <div className={styles.summaryRow} style={{ color: 'var(--color-success)' }}>
                <span>{locBenefit(discountLabel)}</span>
                <strong>- {fmtPrice(discountAmount)}</strong>
              </div>
            )}
            {freeGift && (
              <div className={styles.summaryRow}>
                <span>{t.cart.giftAdded}</span>
                <span className="badge badge-pink">{locBenefit(freeGift)}</span>
              </div>
            )}
            {freeGiftWrap && (
              <div className={styles.summaryRow}>
                <span>{t.cart.giftWrap}</span>
                <span className="badge badge-success">{t.cart.free}</span>
              </div>
            )}
            <div className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.grandTotal}`}>
              <span>{t.cart.grandTotal}</span>
              <strong>{fmtPrice(totalAmount)}</strong>
            </div>
            <Link href="/checkout" className={`btn btn-primary ${styles.checkoutBtn}`}>
              {t.cart.proceed}
            </Link>
            <Link href="/menu" className="btn btn-outline" style={{ width: '100%' }}>
              {t.cart.addMore}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
