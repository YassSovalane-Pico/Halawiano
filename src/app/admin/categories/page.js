'use client';

import { useCallback, useEffect, useState } from 'react';
import styles from '../admin.module.css';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      setError('تعذر تحميل الأقسام.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : '/api/admin/categories';
    const method = editingId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, sortOrder: Number(sortOrder) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'تعذر حفظ القسم.');
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) => (c._id === editingId ? data.category : c))
      );
      setSuccess('تم تعديل القسم بنجاح.');
    } else {
      setCategories((prev) => [...prev, data.category]);
      setSuccess('تمت إضافة القسم بنجاح.');
    }
    setEditingId(null);
    setName('');
    setSortOrder('0');
  };

  const toggleActive = async (cat) => {
    const res = await fetch(`/api/admin/categories/${cat._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? data.category : c))
      );
    }
  };

  const handleDelete = async (id) => {
    setError('');
    if (!window.confirm('هل تؤكد حذف هذا القسم؟')) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'تعذر حذف القسم.');
      return;
    }
    setCategories((prev) => prev.filter((c) => c._id !== id));
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إدارة الأقسام</h1>
          <p className={styles.pageSubtitle}>ترتيب وإظهار أو إخفاء أقسام الحلويات في المتجر</p>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}
      {success && <div className={styles.alertSuccess}>{success}</div>}

      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ padding: 20, marginBottom: 22, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'end' }}
      >
        <div className="field-group" style={{ flex: 2, minWidth: 200 }}>
          <label className="field-label">اسم القسم</label>
          <input
            type="text"
            className="field-input"
            placeholder="مثال: حلويات فاخرة"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="field-group" style={{ flex: 1, minWidth: 120 }}>
          <label className="field-label">ترتيب العرض</label>
          <input
            type="number"
            className="field-input"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          {editingId ? 'حفظ التعديل' : 'إضافة قسم'}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName('');
              setSortOrder('0');
            }}
            className="btn btn-outline"
          >
            إلغاء
          </button>
        )}
      </form>

      <div className="card">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>الاسم</th>
                <th>المعرّف (Slug)</th>
                <th>الترتيب</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    جاري التحميل...
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat._id}>
                    <td>
                      <strong>{cat.name}</strong>
                    </td>
                    <td style={{ direction: 'ltr', textAlign: 'right' }}>{cat.slug}</td>
                    <td>{cat.sortOrder}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleActive(cat)}
                        className={`badge ${cat.isActive ? 'badge-success' : 'badge-warning'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {cat.isActive ? 'ظاهر' : 'مخفي'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cat._id);
                            setName(cat.name);
                            setSortOrder(String(cat.sortOrder || 0));
                          }}
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat._id)}
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          حذف
                        </button>
                      </div>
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
