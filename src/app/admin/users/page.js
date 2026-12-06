'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatDate, formatPrice } from '@/lib/constants';
import styles from '../admin.module.css';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const trimmed = search.trim();
    // تجنب إرسال استعلام للسيرفر لحرف واحد فقط؛ اسمح بالإفراغ الفوري أو حرفين فأكثر بعد 350ms
    if (trimmed.length === 1) return;

    const delay = trimmed.length === 0 ? 0 : 350;
    const t = setTimeout(() => setDebouncedSearch(trimmed), delay);
    return () => clearTimeout(t);
  }, [search]);

  const loadUsers = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: 'no-store',
        signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تحميل المستخدمين.');
        return;
      }
      setUsers(data.users || []);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError('حدث خطأ في الاتصال.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers]);

  const toggleStatus = async (u) => {
    const nextStatus = u.status === 'active' ? 'blocked' : 'active';
    const res = await fetch(`/api/admin/users/${u._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'تعذر تحديث الحالة.');
      return;
    }
    setUsers((prev) =>
      prev.map((item) =>
        item._id === u._id ? { ...item, status: data.user.status } : item
      )
    );
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إدارة المستخدمين</h1>
          <p className={styles.pageSubtitle}>
            استعراض حسابات العملاء وإجمالي الطلبات والإنفاق والتحكم في صلاحية الدخول
          </p>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 18,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <input
          type="search"
          className="field-input"
          style={{ maxWidth: 320 }}
          placeholder="ابحث بالاسم أو الهاتف"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className={styles.filterRow} style={{ marginBottom: 0 }}>
          {[
            { key: 'all', label: 'الجميع' },
            { key: 'active', label: 'نشط' },
            { key: 'blocked', label: 'موقوف' },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`${styles.pillBtn} ${statusFilter === f.key ? styles.pillActive : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>الاسم</th>
                <th>رقم الهاتف</th>
                <th>العنوان الافتراضي</th>
                <th>عدد الطلبات</th>
                <th>إجمالي الإنفاق</th>
                <th>تاريخ الانضمام</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center' }}>
                    جاري التحميل...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا يوجد عملاء مطابقون لمعايير البحث.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: '9999px',
                            overflow: 'hidden',
                            border: '1px solid rgba(174, 147, 87, 0.5)',
                            background: '#111318',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {u.avatar ? (
                            <img
                              src={u.avatar}
                              alt={u.fullName}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-gold-light)' }}>
                              {u.fullName?.trim().charAt(0) || 'ع'}
                            </span>
                          )}
                        </span>
                        <strong>{u.fullName}</strong>
                      </div>
                    </td>
                    <td className="selectable">{u.phone}</td>
                    <td style={{ maxWidth: 220, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                      {u.defaultAddress || '—'}
                    </td>
                    <td>
                      <span className="badge badge-pink">{u.orderCount}</span>
                    </td>
                    <td>
                      <strong>{formatPrice(u.totalSpent)}</strong>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                      {formatDate(u.createdAt)}
                    </td>
                    <td>
                      <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                        {u.status === 'active' ? 'نشط' : 'موقوف'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        className={`btn ${u.status === 'active' ? 'btn-danger' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                      >
                        {u.status === 'active' ? 'إيقاف الحساب' : 'تفعيل الحساب'}
                      </button>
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
