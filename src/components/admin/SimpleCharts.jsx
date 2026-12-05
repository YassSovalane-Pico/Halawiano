'use client';

import { ORDER_STATUS_LIST, formatPrice } from '@/lib/constants';
import styles from './SimpleCharts.module.css';

/**
 * رسوم بيانية خفيفة مبنية بـ CSS و SVG بدون مكتبات خارجية لسهولة التعديل
 */
export function DailySalesChart({ dailySales = [] }) {
  const maxRevenue = Math.max(...dailySales.map((d) => d.revenue), 1);

  return (
    <div className={`card ${styles.chartCard}`}>
      <div className={styles.chartHeader}>
        <h2 className={styles.chartTitle}>مبيعات آخر 7 أيام</h2>
        <span className={styles.chartSub}>بالجنيه المصري (باستثناء الملغي)</span>
      </div>

      <div className={styles.barsContainer}>
        {dailySales.map((day) => {
          const heightPct = Math.max((day.revenue / maxRevenue) * 100, day.revenue > 0 ? 8 : 3);
          return (
            <div key={day.dateKey} className={styles.barCol}>
              <span className={styles.barValue}>
                {day.revenue > 0 ? day.revenue : 0}
              </span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ height: `${heightPct}%` }}
                  title={`${day.label}: ${formatPrice(day.revenue)} (${day.orders} طلب)`}
                />
              </div>
              <span className={styles.barLabel}>{day.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OrderStatusChart({ statusCounts = {}, totalOrders = 0 }) {
  const safeTotal = Math.max(totalOrders, 1);

  return (
    <div className={`card ${styles.chartCard}`}>
      <div className={styles.chartHeader}>
        <h2 className={styles.chartTitle}>توزيع حالات الطلبات</h2>
        <span className={styles.chartSub}>إجمالي {totalOrders} طلب</span>
      </div>

      <div className={styles.statusList}>
        {ORDER_STATUS_LIST.map((st) => {
          const count = statusCounts[st.key] || 0;
          const pct = Math.round((count / safeTotal) * 100);
          return (
            <div key={st.key} className={styles.statusRow}>
              <div className={styles.statusTop}>
                <span className={`badge ${st.badgeClass}`}>{st.label}</span>
                <strong>
                  {count} ({pct}%)
                </strong>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
