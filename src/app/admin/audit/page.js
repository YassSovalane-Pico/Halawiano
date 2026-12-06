'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatDate } from '@/lib/constants';
import styles from '../admin.module.css';

const ACTION_LABELS = {
  LOGIN_SUCCESS: { label: 'تسجيل دخول ناجح', cls: 'badge-success' },
  LOGIN_FAILED: { label: 'محاولة دخول فاشلة', cls: 'badge-danger' },
  USER_REGISTERED: { label: 'تسجيل عميل جديد', cls: 'badge-info' },
  RATE_LIMIT_EXCEEDED: { label: 'تجاوز حد المحاولات', cls: 'badge-warning' },
  ORDER_STATUS_CHANGED: { label: 'تحديث حالة طلب', cls: 'badge-pink' },
  USER_STATUS_CHANGED: { label: 'تعديل حالة مستخدم', cls: 'badge-warning' },
  PRODUCT_CREATED: { label: 'إضافة صنف', cls: 'badge-info' },
  PRODUCT_UPDATED: { label: 'تعديل صنف', cls: 'badge-pink' },
  PRODUCT_DELETED: { label: 'حذف صنف', cls: 'badge-danger' },
  CATEGORY_CREATED: { label: 'إضافة قسم', cls: 'badge-info' },
  CATEGORY_UPDATED: { label: 'تعديل قسم', cls: 'badge-pink' },
  CATEGORY_DELETED: { label: 'حذف قسم', cls: 'badge-danger' },
  STORE_SETTINGS_UPDATED: { label: 'تحديث العروض والواتساب', cls: 'badge-pink' },
  USER_AVATAR_UPDATED: { label: 'تحديث صورة شخصية', cls: 'badge-info' },
};

export default function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  const [actionFilter, setActionFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const qs = actionFilter !== 'all' ? `?action=${actionFilter}` : '';
      const res = await fetch(`/api/admin/audit${qs}`, {
        cache: 'no-store',
        signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تحميل سجل التدقيق.');
        return;
      }
      setLogs(data.logs || []);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError('حدث خطأ في الاتصال.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [actionFilter]);

  useEffect(() => {
    const controller = new AbortController();
    loadLogs(controller.signal);
    return () => controller.abort();
  }, [loadLogs]);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>سجل التدقيق الأمني (OWASP)</h1>
          <p className={styles.pageSubtitle}>
            تتبع محاولات الدخول الفاشلة، تجاوز المعدل، والعمليات الإدارية الحساسة
          </p>
        </div>
        <button type="button" onClick={() => loadLogs()} className="btn btn-outline">
          تحديث السجل
        </button>
      </div>

      <div className={styles.filterRow}>
        <button
          type="button"
          onClick={() => setActionFilter('all')}
          className={`${styles.pillBtn} ${actionFilter === 'all' ? styles.pillActive : ''}`}
        >
          جميع الأحداث
        </button>
        {[
          'LOGIN_FAILED',
          'RATE_LIMIT_EXCEEDED',
          'ORDER_STATUS_CHANGED',
          'USER_STATUS_CHANGED',
          'PRODUCT_DELETED',
        ].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setActionFilter(key)}
            className={`${styles.pillBtn} ${actionFilter === key ? styles.pillActive : ''}`}
          >
            {ACTION_LABELS[key]?.label || key}
          </button>
        ))}
      </div>

      {error && <div className={styles.alertError}>{error}</div>}

      <div className="card">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>التوقيت</th>
                <th>الحدث</th>
                <th>المنفذ</th>
                <th>التفاصيل</th>
                <th>عنوان IP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    جاري التحميل...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا توجد أحداث مسجلة ضمن هذا التصنيف.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const meta = ACTION_LABELS[log.action] || {
                    label: log.action,
                    cls: 'badge-pink',
                  };
                  return (
                    <tr key={log._id}>
                      <td style={{ fontSize: '0.83rem', color: 'var(--color-text-muted)' }}>
                        {formatDate(log.createdAt)}
                      </td>
                      <td>
                        <span className={`badge ${meta.cls}`}>{meta.label}</span>
                      </td>
                      <td>
                        {log.actorId?.fullName
                          ? `${log.actorId.fullName} (${log.actorId.phone})`
                          : log.actorRole}
                      </td>
                      <td>{log.details}</td>
                      <td style={{ direction: 'ltr', textAlign: 'right', fontSize: '0.84rem' }}>
                        {log.ip || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
