'use client';

import Logo from '@/components/common/Logo';
import { PrintIcon } from '@/components/common/Icons';
import { ORDER_STATUS_MAP, buildGoogleMapsUrl, formatDate, formatPrice } from '@/lib/constants';
import styles from './InvoiceModal.module.css';

export default function InvoiceModal({ order, onClose }) {
  if (!order) return null;

  const statusInfo = ORDER_STATUS_MAP[order.status] || {
    label: order.status,
    badgeClass: 'badge-pink',
  };

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={`card ${styles.modal}`}>
        <div className={`${styles.topActions} no-print`}>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-primary"
          >
            <PrintIcon size={16} />
            طباعة الفاتورة
          </button>
          <button type="button" onClick={onClose} className="btn btn-outline">
            إغلاق
          </button>
        </div>

        <div className={`${styles.invoiceBody} selectable`}>
          <div className={styles.invoiceHeader}>
            <Logo size="md" showTagline tone="darkInk" />
            <div className={styles.meta}>
              <strong>فاتورة ضريبية مبسطة #{order.orderNumber}</strong>
              <span>{formatDate(order.createdAt)}</span>
              <span className={`badge ${statusInfo.badgeClass}`}>
                {statusInfo.label}
              </span>
            </div>
          </div>

          <div className={styles.customerBox}>
            <div>
              <strong>اسم العميل:</strong> {order.userId?.fullName || 'عميل'}
            </div>
            <div>
              <strong>رقم الهاتف:</strong> {order.phone}
            </div>
            <div>
              <strong>عنوان التوصيل:</strong> {order.deliveryAddress}
              {order.deliveryLat != null && order.deliveryLng != null && (
                <>
                  {' '}
                  <a
                    href={buildGoogleMapsUrl(order.deliveryLat, order.deliveryLng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print"
                    style={{ color: '#ae9357', fontSize: '0.85em', textDecoration: 'underline' }}
                  >
                    (خريطة التوصيل)
                  </a>
                </>
              )}
            </div>
            {order.notes && (
              <div>
                <strong>ملاحظات:</strong> {order.notes}
              </div>
            )}
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>الصنف</th>
                <th>سعر الوحدة</th>
                <th>الكمية</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.price * item.quantity)}</td>
                </tr>
              ))}
              {order.discountAmount > 0 && (
                <tr>
                  <td colSpan={3}><strong>{order.discountLabel || 'خصم باقة'}</strong></td>
                  <td><strong>- {formatPrice(order.discountAmount)}</strong></td>
                </tr>
              )}
              {order.freeGift && (
                <tr>
                  <td colSpan={3}>هدية مضافة مع الطلب</td>
                  <td>{order.freeGift}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className={styles.totalBox}>
            <div>
              <span>آلية السداد:</span> <strong>الدفع نقداً عند الاستلام</strong>
            </div>
            <div className={styles.grandTotal}>
              <span>الإجمالي النهائي:</span>{' '}
              <strong>{formatPrice(order.totalAmount)}</strong>
            </div>
          </div>

          <p className={styles.thanks}>
            شكراً لاختياركم دار حلويانو للحلويات الفاخرة — نتشرف بخدمتكم دائماً
          </p>
        </div>
      </div>
    </div>
  );
}
