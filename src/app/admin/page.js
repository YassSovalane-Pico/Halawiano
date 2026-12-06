'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CategorySalesChart,
  DailySalesChart,
  OrderStatusChart,
  TopProductsChart,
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
    return <div style={{ color: 'var(--color-muted)' }}>جاري تحميل المؤشرات...</div>;
  }

  if (error) {
    return <div className={styles.alertError}>{error}</div>;
  }

  const {
    summary,
    statusCounts,
    dailySales,
    sales30Days = [],
    monthlySales = [],
    categorySales = [],
    topProducts,
  } = data;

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
        <div className={`display-case ${styles.kpiCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.kpiLabel}>مبيعات اليوم</span>
          <strong className={`metallic-numeral ${styles.kpiValue}`}>
            {formatPrice(summary.todayRevenue)}
          </strong>
        </div>
        <div className={`display-case ${styles.kpiCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.kpiLabel}>مبيعات الشهر الحالي</span>
          <strong className={`metallic-numeral ${styles.kpiValue}`}>
            {formatPrice(summary.monthRevenue)}
          </strong>
        </div>
        <div className={`display-case ${styles.kpiCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.kpiLabel}>إجمالي الإيرادات</span>
          <strong className={`metallic-numeral ${styles.kpiValue}`}>
            {formatPrice(summary.totalRevenue)}
          </strong>
          {summary.avgOrderValue > 0 && (
            <span className={styles.kpiSub}>
              متوسط الطلب: {formatPrice(summary.avgOrderValue)}
            </span>
          )}
        </div>
        <div className={`display-case ${styles.kpiCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.kpiLabel}>العملاء المسجلون</span>
          <strong className={`metallic-numeral ${styles.kpiValue}`}>
            {summary.totalCustomers}
          </strong>
          <span className={styles.kpiSub}>
            إجمالي الطلبات: {summary.totalOrders}
          </span>
        </div>
      </div>

      <div className={styles.chartsPrimaryGrid}>
        <DailySalesChart
          dailySales={dailySales}
          sales30Days={sales30Days}
          monthlySales={monthlySales}
        />
        <OrderStatusChart
          statusCounts={statusCounts}
          totalOrders={summary.totalOrders}
        />
      </div>

      <div className={styles.chartsSecondaryGrid}>
        <CategorySalesChart categorySales={categorySales} />
        <TopProductsChart topProducts={topProducts} />
      </div>

      <div className="display-case" style={{ padding: 22 }}>
        <div className="masked-rim" aria-hidden="true" />
        <div className={styles.pageHeader} style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-white)' }}>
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
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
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
