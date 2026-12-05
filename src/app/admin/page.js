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
          setError(json.error || 'تعذر تحميل الإحصائيات');
          return;
        }
        setData(json);
      } catch {
        setError('تعذر الاتصال بالخادم');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div>جاري تحميل الإحصائيات...</div>;
  }

  if (error) {
    return <div className={styles.alertError}>{error}</div>;
  }

  const { summary, statusCounts, dailySales, topProducts } = data;

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>نظرة عامة والإحصائيات 📊</h1>
          <p className={styles.pageSubtitle}>
            متابعة سريعة لمبيعات حلويانو والطلبات والعملاء
          </p>
        </div>
        <Link href="/admin/orders" className="btn btn-primary">
          إدارة الطلبات ({summary.activeOrdersCount} نشط)
        </Link>
      </div>

      {/* بطاقات الملخص */}
      <div className={styles.kpiGrid}>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>مبيعات اليوم</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.todayRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>مبيعات هذا الشهر</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.monthRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>إجمالي المبيعات</span>
          <strong className={styles.kpiValue}>{formatPrice(summary.totalRevenue)}</strong>
        </div>
        <div className={`card ${styles.kpiCard}`}>
          <span className={styles.kpiLabel}>عدد العملاء المسجلين</span>
          <strong className={styles.kpiValue}>{summary.totalCustomers}</strong>
        </div>
      </div>

      {/* الرسوم البيانية */}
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

      {/* الأكثر مبيعاً */}
      <div className="card" style={{ padding: 20 }}>
        <div className={styles.pageHeader} style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
            أكثر الحلويات مبيعاً 🏆
          </h2>
          <Link href="/admin/products" className="btn btn-outline">
            إدارة الحلويات ({summary.totalProducts})
          </Link>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>الحلوى</th>
                <th>السعر</th>
                <th>عدد مرات البيع</th>
                <th>التوفر</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا توجد بيانات مبيعات بعد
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
                      <span className="badge badge-pink">{p.soldCount} قطعة</span>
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
