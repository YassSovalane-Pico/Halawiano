'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import { useCart } from '@/components/store/CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
import LocationPicker from '@/components/store/LocationPicker';
import { CashIcon } from '@/components/common/Icons';
import styles from './checkout.module.css';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    items,
    isReady,
    subtotalAmount,
    discountAmount,
    discountLabel,
    freeGift,
    totalAmount,
    clearCart,
  } = useCart();
  const { lang, t, fmtPrice, locProduct, locBenefit } = useLanguage();

  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState({
    formattedAddress: '',
    lat: null,
    lng: null,
    locationToken: '',
    buildingDetails: '',
  });
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setPhone((prev) => prev || user.phone || '');
      if (
        user.defaultAddressVerified &&
        Number.isFinite(Number(user.defaultLat)) &&
        Number.isFinite(Number(user.defaultLng)) &&
        user.defaultLocationToken
      ) {
        setLocation((prev) =>
          prev.locationToken
            ? prev
            : {
                formattedAddress: user.defaultAddress || '',
                lat: user.defaultLat,
                lng: user.defaultLng,
                locationToken: user.defaultLocationToken,
                buildingDetails: '',
              }
        );
      }
    }
  }, [user]);

  if (authLoading || !isReady) {
    return (
      <div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>
        {t.checkout.loading}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingBlock: 48 }}>
        <div
          className="card"
          style={{
            padding: 40,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <h2>{t.checkout.emptyTitle}</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>{t.checkout.emptyDesc}</p>
          <Link href="/menu" className="btn btn-primary">
            {t.checkout.backMenu}
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!location?.locationToken || !location?.formattedAddress) {
      setError(
        lang === 'en'
          ? 'Please pick a verified delivery location from the search bar, map pin, or GPS.'
          : 'يرجى تحديد موقع التوصيل الفعلي عبر البحث أو الخريطة أو زر GPS قبل تأكيد الطلب.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          location,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.checkout.orderFailed);
        return;
      }

      clearCart();
      router.push(`/orders?placed=${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setError(t.checkout.connectionError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>{t.checkout.title}</h1>

      <div className={styles.grid}>
        <form onSubmit={handleSubmit} className={`card ${styles.formCard}`}>
          <h2 className={styles.cardHeading}>{t.checkout.deliveryTitle}</h2>

          {error && <div className={styles.errorBox}>{error}</div>}

          <div className="field-group">
            <label htmlFor="checkout-phone" className="field-label">
              {t.checkout.phone}
            </label>
            <input
              id="checkout-phone"
              type="tel"
              className="field-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <span className="field-label">{t.checkout.address}</span>
            <LocationPicker value={location} onChange={setLocation} />
          </div>

          <div className="field-group">
            <label htmlFor="checkout-notes" className="field-label">
              {t.checkout.notes}
            </label>
            <input
              id="checkout-notes"
              type="text"
              className="field-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className={styles.paymentBox}>
            <span>{t.checkout.paymentLabel}</span>
            <span className="badge badge-pink">
              <CashIcon size={15} />
              {t.checkout.cod}
            </span>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting
              ? t.checkout.submitting
              : `${t.checkout.confirmOrder} (${fmtPrice(totalAmount)})`}
          </button>
        </form>

        <aside className={`card ${styles.summaryCard}`}>
          <h2 className={styles.cardHeading}>{t.checkout.reviewItems}</h2>
          <div className={styles.itemsList}>
            {items.map((item) => (
              <div key={item.productId} className={styles.summaryItem}>
                <span>
                  {locProduct(item).name} × {item.quantity}
                </span>
                <strong>{fmtPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <div className={styles.divider} />
          {discountAmount > 0 && (
            <>
              <div className={styles.summaryItem}>
                <span>{t.checkout.subtotal}</span>
                <strong>{fmtPrice(subtotalAmount)}</strong>
              </div>
              <div className={styles.summaryItem} style={{ color: 'var(--color-success)' }}>
                <span>{locBenefit(discountLabel)}</span>
                <strong>- {fmtPrice(discountAmount)}</strong>
              </div>
            </>
          )}
          {freeGift && (
            <div className={styles.summaryItem}>
              <span>{t.checkout.freeGift}</span>
              <span className="badge badge-pink">{locBenefit(freeGift)}</span>
            </div>
          )}
          <div className={styles.totalRow}>
            <span>{t.checkout.amountDue}</span>
            <strong>{fmtPrice(totalAmount)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
