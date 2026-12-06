'use client';

import { useCallback, useEffect, useState } from 'react';
import InvoiceModal from '@/components/admin/InvoiceModal';
import { PrintIcon } from '@/components/common/Icons';
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_MAP,
  buildGoogleMapsUrl,
  formatDate,
  formatPrice,
} from '@/lib/constants';
import styles from '../admin.module.css';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadOrders = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const res = await fetch(`/api/admin/orders${qs}`, {
        cache: 'no-store',
        signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تحميل الطلبات.');
        return;
      }
      setOrders(data.orders || []);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError('حدث خطأ في الاتصال.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [statusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    loadOrders(controller.signal);
    return () => controller.abort();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تحديث الحالة.');
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o))
      );
    } catch {
      setError('حدث خطأ أثناء تحديث الحالة.');
    }
  };

  return (
    <div>
      <div className={`${styles.pageHeader} no-print`}>
        <div>
          <h1 className={styles.pageTitle}>إدارة الطلبات والفواتير</h1>
          <p className={styles.pageSubtitle}>
            متابعة وتحديث حالات الطلبات واستعراض الفواتير للطباعة
          </p>
        </div>
        <button type="button" onClick={() => loadOrders()} className="btn btn-outline">
          تحديث القائمة
        </button>
      </div>

      <div className={`${styles.filterRow} no-print`}>
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`${styles.pillBtn} ${statusFilter === 'all' ? styles.pillActive : ''}`}
        >
          الجميع
        </button>
        {ORDER_STATUS_LIST.map((st) => (
          <button
            key={st.key}
            type="button"
            onClick={() => setStatusFilter(st.key)}
            className={`${styles.pillBtn} ${statusFilter === st.key ? styles.pillActive : ''}`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {error && <div className={`${styles.alertError} no-print`}>{error}</div>}

      <div className="card no-print">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>العميل</th>
                <th>الهاتف والعنوان</th>
                <th>الأصناف</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>تحديث الحالة</th>
                <th>الفاتورة</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center' }}>
                    جاري التحميل...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا توجد طلبات في هذا التصنيف.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const statusInfo = ORDER_STATUS_MAP[order.status] || {
                    label: order.status,
                    badgeClass: 'badge-pink',
                  };
                  return (
                    <tr key={order._id}>
                      <td>
                        <strong className="selectable">{order.orderNumber}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td>{order.userId?.fullName || 'عميل'}</td>
                      <td style={{ maxWidth: 230 }}>
                        <div className="selectable">{order.phone}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          {order.deliveryAddress}
                        </div>
                        {order.deliveryLat != null && order.deliveryLng != null && (
                          <a
                            href={buildGoogleMapsUrl(order.deliveryLat, order.deliveryLng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: '0.78rem', color: 'var(--color-gold-light)', textDecoration: 'underline' }}
                          >
                            عرض الموقع على الخريطة ←
                          </a>
                        )}
                      </td>
                      <td>
                        {order.items.map((item, idx) => (
                          <div key={idx} style={{ fontSize: '0.84rem' }}>
                            {item.name} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td>
                        <strong>{formatPrice(order.totalAmount)}</strong>
                      </td>
                      <td>
                        <span className={`badge ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <select
                          className="field-select"
                          style={{ minWidth: 150, padding: '7px 10px' }}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                        >
                          {ORDER_STATUS_LIST.map((st) => (
                            <option key={st.key} value={st.key}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(order)}
                          className="btn btn-secondary"
                          style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                        >
                          <PrintIcon size={15} />
                          فاتورة
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal
        order={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
