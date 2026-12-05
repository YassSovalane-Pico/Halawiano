'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatPrice } from '@/lib/constants';
import { PastryIcon } from '@/components/common/Icons';
import styles from '../admin.module.css';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  image: '',
  isAvailable: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/admin/categories', { cache: 'no-store' }),
      ]);
      const prodData = await prodRes.json();
      const catData = await catRes.json();
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch {
      setError('تعذر تحميل البيانات.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر رفع الصورة.');
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url }));
      setSuccess('تم رفع الصورة عبر Cloudinary بنجاح.');
    } catch {
      setError('حدث خطأ أثناء رفع الصورة.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const url = editingId
        ? `/api/admin/products/${editingId}`
        : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'تعذر حفظ الصنف.');
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p._id === editingId ? data.product : p))
        );
        setSuccess('تم تعديل بيانات الصنف بنجاح.');
      } else {
        setProducts((prev) => [data.product, ...prev]);
        setSuccess('تمت إضافة الصنف بنجاح.');
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      setError('حدث خطأ في الاتصال.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description || '',
      price: String(p.price),
      categoryId: p.categoryId?._id || p.categoryId || '',
      image: p.image || '',
      isAvailable: p.isAvailable,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAvailability = async (p) => {
    const res = await fetch(`/api/admin/products/${p._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !p.isAvailable }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((item) => (item._id === p._id ? data.product : item))
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تؤكد حذف هذا الصنف نهائياً؟')) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p._id !== id));
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إدارة الأصناف والأسعار</h1>
          <p className={styles.pageSubtitle}>
            إضافة الأصناف الجديدة، رفع الصور عبر Cloudinary، والتحكم في التوفر
          </p>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}
      {success && <div className={styles.alertSuccess}>{success}</div>}

      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ padding: 22, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
            {editingId ? 'تعديل بيانات الصنف' : 'إضافة صنف جديد'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="btn btn-outline"
            >
              إلغاء التعديل
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div className="field-group">
            <label className="field-label">اسم الصنف</label>
            <input
              type="text"
              className="field-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">القسم</label>
            <select
              className="field-select"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
            >
              <option value="">اختر القسم...</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">السعر (ج.م)</label>
            <input
              type="number"
              min="1"
              className="field-input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">الوصف</label>
          <textarea
            rows={2}
            className="field-textarea"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, alignItems: 'end' }}>
          <div className="field-group">
            <label className="field-label">رفع صورة عبر Cloudinary</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="field-input"
              onChange={handleImageUpload}
              disabled={uploading}
            />
          </div>

          <div className="field-group">
            <label className="field-label">أو إدخال رابط الصورة مباشرة (URL)</label>
            <input
              type="url"
              className="field-input"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
          />
          متاح للطلب حالياً
        </label>

        <div>
          <button type="submit" disabled={saving || uploading} className="btn btn-primary">
            {uploading
              ? 'جاري رفع الصورة...'
              : saving
                ? 'جاري الحفظ...'
                : editingId
                  ? 'حفظ التعديلات'
                  : 'إضافة الصنف'}
          </button>
        </div>
      </form>

      <div className="card">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>الصورة</th>
                <th>الاسم</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>المبيعات</th>
                <th>التوفر</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center' }}>
                    جاري التحميل...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    لا توجد أصناف مسجلة بعد.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 10 }}
                        />
                      ) : (
                        <span style={{ color: 'var(--color-plum-rich)' }}>
                          <PastryIcon size={24} />
                        </span>
                      )}
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.categoryId?.name || '—'}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>{p.soldCount || 0}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleAvailability(p)}
                        className={`badge ${p.isAvailable ? 'badge-success' : 'badge-danger'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {p.isAvailable ? 'متاح (تبديل)' : 'غير متاح (تبديل)'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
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
