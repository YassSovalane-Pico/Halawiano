'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ACTIVE_ORDER_STEPS,
  ORDER_STATUS_MAP,
  formatDate,
  formatPrice,
} from '@/lib/constants';
import { PackageIcon } from '@/components/common/Icons';
import styles from './orders.module.css';

function OrdersContent() {
  const searchParams = useSearchParams();
  const placedOrder = searchParams.get('placed');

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
          <h1 className={styles.title}>متابعة الطلبات</h1>
          {lastUpdated && (
            <p className={styles.subtitle}>
              آخر تحديث: {lastUpdated.toLocaleTimeString('ar-EG')}
            </p>
          )}
        </div>
        <button type="button" onClick={fetchOrders} className="btn btn-outline">
          تحديث الآن
        </button>
      </div>

      {placedOrder && (
        <div className={styles.successBanner}>
          تم استلام طلبكم بنجاح برقم <strong>{placedOrder}</strong>، ويمكنكم متابعة حالته من هذه الصفحة أولاً بأول.
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          جاري تحميل الطلبات...
        </div>
      ) : orders.length === 0 ? (
        <div className={`card ${styles.emptyCard}`}>
          <div style={{ color: 'var(--color-plum-rich)' }}>
            <PackageIcon size={52} />
          </div>
          <h2>لا توجد طلبات مسجلة حتى الآن</h2>
          <p>يمكنكم استعراض قائمة الحلويات وتقديم أول طلب لكم.</p>
          <Link href="/menu" className="btn btn-primary">
            استعراض القائمة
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
                    <span className={styles.orderDate}>{formatDate(order.createdAt)}</span>
                  </div>
                  <span className={`badge ${statusInfo.badgeClass}`}>
                    {statusInfo.label}
                  </span>
                </div>

                {order.status === 'cancelled' ? (
                  <div className={styles.cancelledNote}>تم إلغاء هذا الطلب.</div>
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
                          <span className={styles.stepLabel}>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className={styles.itemsBox}>
                  {order.items.map((item, idx) => (
                    <div key={`${order._id}-${idx}`} className={styles.itemLine}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                  {order.discountAmount > 0 && (
                    <div className={styles.itemLine} style={{ color: 'var(--color-success)' }}>
                      <span>{order.discountLabel || 'خصم باقة'}</span>
                      <strong>- {formatPrice(order.discountAmount)}</strong>
                    </div>
                  )}
                  {order.freeGift && (
                    <div className={styles.itemLine}>
                      <span>هدية مضافة</span>
                      <span className="badge badge-pink">{order.freeGift}</span>
                    </div>
                  )}
                </div>

                <div className={styles.orderBottom}>
                  <div className={styles.addressText}>
                    <strong>العنوان:</strong> {order.deliveryAddress}
                  </div>
                  <div className={styles.totalText}>
                    الإجمالي: <strong>{formatPrice(order.totalAmount)}</strong>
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
    <Suspense fallback={<div className="container" style={{ paddingBlock: 48 }}>جاري تحميل الطلبات...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
