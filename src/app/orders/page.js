'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ACTIVE_ORDER_STEPS, ORDER_STATUS_MAP, buildGoogleMapsUrl } from '@/lib/constants';
import { useLanguage } from '@/components/common/LanguageContext';
import { PackageIcon } from '@/components/common/Icons';
import styles from './orders.module.css';

function OrdersContent() {
  const searchParams = useSearchParams();
  const placedOrder = searchParams.get('placed');
  const { lang, t, fmtPrice, fmtDate, locProduct, locBenefit, locStatusLabel } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setLastUpdated(new Date());
      }
    } catch {
      // تجاهل الأخطاء المؤقتة أثناء التحديث التلقائي
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const intervalId = setInterval(fetchOrders, 15000);
    return () => clearInterval(intervalId);
  }, [fetchOrders]);

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t.orders.title}</h1>
          {lastUpdated && (
            <p className={styles.subtitle}>
              {t.orders.lastUpdated}{' '}
              {lastUpdated.toLocaleTimeString(lang === 'en' ? 'en-US' : 'ar-EG')}
            </p>
          )}
        </div>
        <button type="button" onClick={fetchOrders} className="btn btn-outline">
          {t.orders.refreshNow}
        </button>
      </div>

      {placedOrder && (
        <div className={styles.successBanner}>
          {t.orders.placedBannerPre}
          <strong>{placedOrder}</strong>
          {t.orders.placedBannerPost}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          {t.orders.loading}
        </div>
      ) : orders.length === 0 ? (
        <div className={`card ${styles.emptyCard}`}>
          <div style={{ color: 'var(--color-plum-rich)' }}>
            <PackageIcon size={52} />
          </div>
          <h2>{t.orders.emptyTitle}</h2>
          <p>{t.orders.emptyDesc}</p>
          <Link href="/menu" className="btn btn-primary">
            {t.orders.browseMenu}
          </Link>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {orders.map((order) => {
            const statusInfo = ORDER_STATUS_MAP[order.status] || {
              label: order.status,
              badgeClass: 'badge-pink',
            };
            const currentStepIndex = ACTIVE_ORDER_STEPS.findIndex(
              (s) => s.key === order.status
            );

            return (
              <article key={order._id} className={`card ${styles.orderCard}`}>
                <div className={styles.orderTop}>
                  <div>
                    <span className={`${styles.orderNumber} selectable`}>{order.orderNumber}</span>
                    <span className={styles.orderDate}>{fmtDate(order.createdAt)}</span>
                  </div>
                  <span className={`badge ${statusInfo.badgeClass}`}>
                    {locStatusLabel(order.status)}
                  </span>
                </div>

                {order.status === 'cancelled' ? (
                  <div className={styles.cancelledNote}>{t.orders.cancelledNote}</div>
                ) : (
                  <div className={styles.tracker}>
                    {ACTIVE_ORDER_STEPS.map((step, index) => {
                      const reached = index <= currentStepIndex;
                      return (
                        <div
                          key={step.key}
                          className={`${styles.step} ${reached ? styles.stepReached : ''}`}
                        >
                          <div className={styles.stepDot}>{reached ? '✓' : index + 1}</div>
                          <span className={styles.stepLabel}>{locStatusLabel(step.key)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className={styles.itemsBox}>
                  {order.items.map((item, idx) => (
                    <div key={`${order._id}-${idx}`} className={styles.itemLine}>
                      <span>
                        {locProduct(item).name} × {item.quantity}
                      </span>
                      <strong>{fmtPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                  {order.discountAmount > 0 && (
                    <div className={styles.itemLine} style={{ color: 'var(--color-success)' }}>
                      <span>{locBenefit(order.discountLabel) || t.orders.bundleDiscount}</span>
                      <strong>- {fmtPrice(order.discountAmount)}</strong>
                    </div>
                  )}
                  {order.freeGift && (
                    <div className={styles.itemLine}>
                      <span>{t.orders.giftAdded}</span>
                      <span className="badge badge-pink">{locBenefit(order.freeGift)}</span>
                    </div>
                  )}
                </div>

                <div className={styles.orderBottom}>
                  <div className={styles.addressText}>
                    <strong>{t.orders.addressLabel}</strong> {order.deliveryAddress}
                    {order.deliveryLat != null && order.deliveryLng != null && (
                      <>
                        {' · '}
                        <a
                          href={buildGoogleMapsUrl(order.deliveryLat, order.deliveryLng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: 'var(--color-gold-light)', textDecoration: 'underline' }}
                        >
                          {lang === 'en' ? 'View on Map' : 'عرض على الخريطة'}
                        </a>
                      </>
                    )}
                  </div>
                  <div className={styles.totalText}>
                    {t.orders.totalLabel} <strong>{fmtPrice(order.totalAmount)}</strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingBlock: 48 }}>Loading...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
