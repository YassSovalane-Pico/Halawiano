'use client';

import { useEffect, useState } from 'react';
import styles from '../admin.module.css';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    whatsappPhone: '',
    offersEnabled: true,
    tier1MinQty: 3,
    tier1DiscountPct: 10,
    tier2MinQty: 5,
    tier2DiscountPct: 15,
    tier3MinQty: 7,
    tier3DiscountPct: 20,
    giftMinQty: 4,
    giftLabel: 'كوكيز شوكولاتة دبل تشيب (هدية مجانية)',
    giftWrapMinAmount: 500,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/admin/settings', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && data.settings) {
          setForm({
            whatsappPhone: data.settings.whatsappPhone || '',
            offersEnabled: Boolean(data.settings.offersEnabled),
            tier1MinQty: data.settings.tier1MinQty ?? 3,
            tier1DiscountPct: data.settings.tier1DiscountPct ?? 10,
            tier2MinQty: data.settings.tier2MinQty ?? 5,
            tier2DiscountPct: data.settings.tier2DiscountPct ?? 15,
            tier3MinQty: data.settings.tier3MinQty ?? 7,
            tier3DiscountPct: data.settings.tier3DiscountPct ?? 20,
            giftMinQty: data.settings.giftMinQty ?? 4,
            giftLabel: data.settings.giftLabel || '',
            giftWrapMinAmount: data.settings.giftWrapMinAmount ?? 500,
          });
        }
      } catch {
        setError('تعذر تحميل الإعدادات.');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر حفظ الإعدادات.');
        return;
      }
      setMessage('تم حفظ إعدادات العروض والواتساب بنجاح.');
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--color-muted)' }}>جاري تحميل الإعدادات...</div>;
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إعدادات العروض والواتساب</h1>
          <p className={styles.pageSubtitle}>
            التحكم في رقم واتساب التواصل ونسب الخصم والهدايا التلقائية في السلة
          </p>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}
      {message && <div className={styles.alertSuccess}>{message}</div>}

      <form
        onSubmit={handleSubmit}
        className="display-case"
        style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}
      >
        <div className="masked-rim" aria-hidden="true" />

        <div className="field-group" style={{ maxWidth: 420 }}>
          <label htmlFor="wa-phone" className="field-label">
            رقم واتساب التواصل (يستخدم رقم حساب الأدمن افتراضياً عند تركه فارغاً)
          </label>
          <input
            id="wa-phone"
            type="tel"
            className="field-input"
            value={form.whatsappPhone}
            onChange={(e) => setForm({ ...form, whatsappPhone: e.target.value })}
          />
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 500 }}>
          <input
            type="checkbox"
            checked={form.offersEnabled}
            onChange={(e) => setForm({ ...form, offersEnabled: e.target.checked })}
          />
          تفعيل نظام الخصومات والهدايا التلقائية في السلة والطلبات
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div className="field-group">
            <label className="field-label">الشريحة 1 — الحد الأدنى للقطع</label>
            <input
              type="number"
              min="1"
              className="field-input"
              value={form.tier1MinQty}
              onChange={(e) => setForm({ ...form, tier1MinQty: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">الشريحة 1 — نسبة الخصم (%)</label>
            <input
              type="number"
              min="0"
              max="90"
              className="field-input"
              value={form.tier1DiscountPct}
              onChange={(e) => setForm({ ...form, tier1DiscountPct: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label className="field-label">الشريحة 2 — الحد الأدنى للقطع</label>
            <input
              type="number"
              min="1"
              className="field-input"
              value={form.tier2MinQty}
              onChange={(e) => setForm({ ...form, tier2MinQty: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">الشريحة 2 — نسبة الخصم (%)</label>
            <input
              type="number"
              min="0"
              max="90"
              className="field-input"
              value={form.tier2DiscountPct}
              onChange={(e) => setForm({ ...form, tier2DiscountPct: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label className="field-label">الشريحة 3 — الحد الأدنى للقطع</label>
            <input
              type="number"
              min="1"
              className="field-input"
              value={form.tier3MinQty}
              onChange={(e) => setForm({ ...form, tier3MinQty: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">الشريحة 3 — نسبة الخصم (%)</label>
            <input
              type="number"
              min="0"
              max="90"
              className="field-input"
              value={form.tier3DiscountPct}
              onChange={(e) => setForm({ ...form, tier3DiscountPct: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div className="field-group">
            <label className="field-label">الحد الأدنى للهدية المجانية (قطع)</label>
            <input
              type="number"
              min="1"
              className="field-input"
              value={form.giftMinQty}
              onChange={(e) => setForm({ ...form, giftMinQty: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">وصف الهدية المجانية</label>
            <input
              type="text"
              className="field-input"
              value={form.giftLabel}
              onChange={(e) => setForm({ ...form, giftLabel: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">الحد الأدنى للتغليف الفاخر المجاني (ج.م)</label>
            <input
              type="number"
              min="0"
              className="field-input"
              value={form.giftWrapMinAmount}
              onChange={(e) => setForm({ ...form, giftWrapMinAmount: e.target.value })}
            />
          </div>
        </div>

        <div>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </div>
  );
}
