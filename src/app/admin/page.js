'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DailySalesChart,
  OrderStatusChart,
} from '@/components/admin/SimpleCharts';
import { formatPrice } from '@/lib/constants';
import styles from './admin.module.css';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch('/api/admin/stats', { cache: 'no-store' });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || 'تعذر تحميل الإحصائيات.');
          return;
        }
        setData(json);
      } catch {
        setError('تعذر الاتصال بالخادم.');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div>جاري تحميل المؤشرات...</div>;
  }

  if (error) {
    return <div className={styles.alertError}>{error}</div>;
  }

  const { summary, statusCounts, dailySales, topProducts } = data;

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>لوحة الإحصائيات والأداء</h1>
          <p className={styles.pageSubtitle}>
            متابعة شاملة للمبيعات والطلبات والعملاء المسجلين في دار حلويانو
          </p>
        </div>
        <Link href="/admin/orders" className="btn btn-primary">
          إدارة الطلبات ({summary.activeOrdersCount} قيد التنفيذ)
        </Link>
      </div>

      <div className={styles.kpiGrid}>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>مبيعات اليوم</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.todayRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>مبيعات الشهر الحالي</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.monthRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>إجمالي الإيرادات</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.totalRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>العملاء المسجلون</span>
          <strong className={styles.kpiValue}>{summary.totalCustomers}</strong>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 18,
          marginBottom: 22,
        }}
      >
        <DailySalesChart dailySales={dailySales} />
        <OrderStatusChart
          statusCounts={statusCounts}
          totalOrders={summary.totalOrders}
        />
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div className={styles.pageHeader} style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
            الأصناف الأكثر طلباً
          </h2>
          <Link href="/admin/products" className="btn btn-outline">
            إدارة الأصناف ({summary.totalProducts})
          </Link>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>الصنف</th>
                <th>السعر</th>
                <th>الكمية المباعة</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا توجد بيانات مبيعات مسجلة حتى الآن.
                  </td>
                </tr>
              ) : (
                topProducts.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{formatPrice(p.price)}</td>
                    <td>
                      <span className="badge badge-pink">{p.soldCount} وحدة</span>
                    </td>
                    <td>
                      <span className={`badge ${p.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                        {p.isAvailable ? 'متاح' : 'غير متاح'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
