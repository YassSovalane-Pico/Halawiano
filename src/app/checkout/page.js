'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import { useCart } from '@/components/store/CartContext';
import { formatPrice } from '@/lib/constants';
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

  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setPhone((prev) => prev || user.phone || '');
      setDeliveryAddress((prev) => prev || user.defaultAddress || '');
    }
  }, [user]);

  if (authLoading || !isReady) {
    return (
      <div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>
        جاري التحميل...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingBlock: 48 }}>
        <div className="card" style={{ padding: 40, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <h2>سلة المشتريات فارغة</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>يرجى إضافة أصناف إلى السلة قبل إتمام الطلب.</p>
          <Link href="/menu" className="btn btn-primary">
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          deliveryAddress,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'تعذر تأكيد الطلب.');
        return;
      }

      clearCart();
      router.push(`/orders?placed=${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>تأكيد وإرسال الطلب</h1>

      <div className={styles.grid}>
        <form onSubmit={handleSubmit} className={`card ${styles.formCard}`}>
          <h2 className={styles.cardHeading}>بيانات التوصيل</h2>

          {error && <div className={styles.errorBox}>{error}</div>}

          <div className="field-group">
            <label htmlFor="checkout-phone" className="field-label">
              رقم الهاتف للتواصل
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
            <label htmlFor="checkout-address" className="field-label">
              عنوان التوصيل بالتفصيل
            </label>
            <textarea
              id="checkout-address"
              rows={3}
              className="field-textarea"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="checkout-notes" className="field-label">
              ملاحظات إضافية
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
            <span>طريقة السداد:</span>
            <span className="badge badge-pink">
              <CashIcon size={15} />
              الدفع نقداً عند الاستلام
            </span>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? 'جاري إرسال الطلب...' : `تأكيد الطلب (${formatPrice(totalAmount)})`}
          </button>
        </form>

        <aside className={`card ${styles.summaryCard}`}>
          <h2 className={styles.cardHeading}>مراجعة الأصناف</h2>
          <div className={styles.itemsList}>
            {items.map((item) => (
              <div key={item.productId} className={styles.summaryItem}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <div className={styles.divider} />
          {discountAmount > 0 && (
            <>
              <div className={styles.summaryItem}>
                <span>المجموع الفرعي</span>
                <strong>{formatPrice(subtotalAmount)}</strong>
              </div>
              <div className={styles.summaryItem} style={{ color: 'var(--color-success)' }}>
                <span>{discountLabel}</span>
                <strong>- {formatPrice(discountAmount)}</strong>
              </div>
            </>
          )}
          {freeGift && (
            <div className={styles.summaryItem}>
              <span>هدية مجانية</span>
              <span className="badge badge-pink">{freeGift}</span>
            </div>
          )}
          <div className={styles.totalRow}>
            <span>المبلغ المستحق عند الاستلام</span>
            <strong>{formatPrice(totalAmount)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
