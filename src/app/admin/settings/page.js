'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildPromotionalOffers } from '@/lib/offers';
import styles from '../admin.module.css';

function normalizeBundlesForEditor(settingsData, catalogProducts) {
  const custom = settingsData?.promoBundles;
  if (Array.isArray(custom) && custom.length > 0) {
    return custom.map((b) => ({
      id: b.id || '',
      badge: b.badge || '',
      highlight: b.highlight || '',
      title: b.title || '',
      description: b.description || '',
      image: b.image || '',
      categoryHref: b.categoryHref || '/menu',
      productIds: Array.isArray(b.productIds) ? b.productIds.map(String) : [],
      targetQty: Number(b.targetQty || 3),
      isActive: b.isActive !== false,
    }));
  }

  return buildPromotionalOffers(settingsData, catalogProducts).map((offer) => ({
    id: offer.id,
    badge: offer.badge || '',
    highlight: offer.highlight || '',
    title: offer.title || '',
    description: offer.description || '',
    image: offer.image || '',
    categoryHref: (offer.categoryHref || '/menu').split('?offer=')[0].replace(/&offer=[^&]+/, ''),
    productIds: (offer.resolvedItems || []).map((entry) => String(entry.product._id)),
    targetQty: Number(offer.targetQty || 3),
    isActive: true,
  }));
}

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
    promoBundles: [],
  });
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAll() {
      try {
        const [settingsRes, productsRes] = await Promise.all([
          fetch('/api/admin/settings', { cache: 'no-store' }),
          fetch('/api/products', { cache: 'no-store' }),
        ]);

        const settingsData = await settingsRes.json();
        const productsData = await productsRes.json();
        const productsList = Array.isArray(productsData.products)
          ? productsData.products
          : [];
        setCatalogProducts(productsList);

        if (settingsRes.ok && settingsData.settings) {
          const s = settingsData.settings;
          setForm({
            whatsappPhone: s.whatsappPhone || '',
            offersEnabled: Boolean(s.offersEnabled),
            tier1MinQty: s.tier1MinQty ?? 3,
            tier1DiscountPct: s.tier1DiscountPct ?? 10,
            tier2MinQty: s.tier2MinQty ?? 5,
            tier2DiscountPct: s.tier2DiscountPct ?? 15,
            tier3MinQty: s.tier3MinQty ?? 7,
            tier3DiscountPct: s.tier3DiscountPct ?? 20,
            giftMinQty: s.giftMinQty ?? 4,
            giftLabel: s.giftLabel || '',
            giftWrapMinAmount: s.giftWrapMinAmount ?? 500,
            promoBundles: normalizeBundlesForEditor(s, productsList),
          });
        }
      } catch {
        setError('تعذر تحميل الإعدادات.');
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const imageChoices = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const p of catalogProducts) {
      if (p.image && !seen.has(p.image)) {
        seen.add(p.image);
        list.push({ label: p.name, value: p.image });
      }
    }
    return list;
  }, [catalogProducts]);

  const updateBundle = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      promoBundles: prev.promoBundles.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  };

  const toggleBundleProduct = (bundleIdx, productId) => {
    const targetId = String(productId);
    setForm((prev) => ({
      ...prev,
      promoBundles: prev.promoBundles.map((b, i) => {
        if (i !== bundleIdx) return b;
        const exists = b.productIds.includes(targetId);
        return {
          ...b,
          productIds: exists
            ? b.productIds.filter((id) => id !== targetId)
            : [...b.productIds, targetId],
        };
      }),
    }));
  };

  const addNewBundle = () => {
    const nextIdx = form.promoBundles.length + 1;
    const newBundle = {
      id: `custom-offer-${Date.now().toString(36)}`,
      badge: 'عرض جديد',
      highlight: `${form.tier1DiscountPct}%`,
      title: `باقة مخصصة ${nextIdx}`,
      description: 'اختر أصناف الباقة وحدد نسبة الخصم أو الميزة الخاصة بها.',
      image: imageChoices[0]?.value || '/images/products/chocolate-ganache-cake.jpg',
      categoryHref: '/menu',
      productIds: catalogProducts.slice(0, 3).map((p) => String(p._id)),
      targetQty: 3,
      isActive: true,
    };
    setForm((prev) => ({
      ...prev,
      promoBundles: [newBundle, ...prev.promoBundles],
    }));
    setExpandedIdx(0);
  };

  const removeBundle = (idx) => {
    setForm((prev) => ({
      ...prev,
      promoBundles: prev.promoBundles.filter((_, i) => i !== idx),
    }));
    setExpandedIdx(null);
  };

  const resetDefaultBundles = () => {
    const defaults = normalizeBundlesForEditor({ ...form, promoBundles: [] }, catalogProducts);
    setForm((prev) => ({ ...prev, promoBundles: defaults }));
    setExpandedIdx(null);
  };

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
      setMessage('تم حفظ إعدادات العروض والباقات والواتساب بنجاح.');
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
            التحكم في رقم واتساب التواصل ونسب الخصم وباقات العروض التفاعلية في المتجر
          </p>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}
      {message && <div className={styles.alertSuccess}>{message}</div>}

      <form
        onSubmit={handleSubmit}
        className="display-case"
        style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 22 }}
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

        {/* قسم إدارة باقات العروض المتحركة */}
        <div
          style={{
            borderTop: '1px solid var(--color-rule)',
            paddingTop: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-white)' }}>
                إدارة باقات وعروض الشريط المتحرك ({form.promoBundles.length})
              </h2>
              <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 4 }}>
                عدّل العناوين والمكونات والصور أو أضف باقة جديدة لتظهر فوراً في الصفحة الرئيسية والمنيو.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={addNewBundle}
                className="btn btn-secondary"
              >
                + إضافة عرض جديد
              </button>
              <button
                type="button"
                onClick={resetDefaultBundles}
                className="btn btn-outline"
              >
                استعادة الافتراضي
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {form.promoBundles.map((bundle, idx) => {
              const isOpen = expandedIdx === idx;
              return (
                <div
                  key={`${bundle.id}-${idx}`}
                  style={{
                    borderRadius: 10,
                    border: '1px solid rgba(174, 147, 87, 0.25)',
                    background: 'rgba(255, 255, 255, 0.025)',
                    padding: '14px 16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input
                        type="checkbox"
                        checked={bundle.isActive}
                        onChange={(e) => updateBundle(idx, { isActive: e.target.checked })}
                        aria-label={`تفعيل ${bundle.title}`}
                      />
                      {bundle.image && (
                        <img
                          src={bundle.image}
                          alt={bundle.title}
                          style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover' }}
                        />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-white)', fontSize: 15 }}>
                          {bundle.title || 'بدون عنوان'}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                          {bundle.badge || 'عرض'} • {bundle.highlight || 'خصم'} • {bundle.productIds.length} أصناف
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setExpandedIdx(isOpen ? null : idx)}
                        className="btn btn-secondary"
                        style={{ height: 34, paddingInline: 12, fontSize: 13 }}
                      >
                        {isOpen ? 'إغلاق التعديل' : 'تعديل المكونات'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBundle(idx)}
                        className="btn btn-outline"
                        style={{ height: 34, paddingInline: 12, fontSize: 13, color: '#f87171' }}
                      >
                        حذف
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 16,
                        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                      }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                          gap: 12,
                        }}
                      >
                        <div className="field-group">
                          <label className="field-label">عنوان العرض</label>
                          <input
                            type="text"
                            className="field-input"
                            value={bundle.title}
                            onChange={(e) => updateBundle(idx, { title: e.target.value })}
                          />
                        </div>
                        <div className="field-group">
                          <label className="field-label">الشارة (Badge)</label>
                          <input
                            type="text"
                            className="field-input"
                            value={bundle.badge}
                            onChange={(e) => updateBundle(idx, { badge: e.target.value })}
                          />
                        </div>
                        <div className="field-group">
                          <label className="field-label">الرقم/الميزة البارزة</label>
                          <input
                            type="text"
                            className="field-input"
                            value={bundle.highlight}
                            onChange={(e) => updateBundle(idx, { highlight: e.target.value })}
                          />
                        </div>
                        <div className="field-group">
                          <label className="field-label">عدد القطع المستهدف</label>
                          <input
                            type="number"
                            min="1"
                            max="30"
                            className="field-input"
                            value={bundle.targetQty}
                            onChange={(e) => updateBundle(idx, { targetQty: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="field-group">
                        <label className="field-label">وصف العرض</label>
                        <input
                          type="text"
                          className="field-input"
                          value={bundle.description}
                          onChange={(e) => updateBundle(idx, { description: e.target.value })}
                        />
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                          gap: 12,
                        }}
                      >
                        <div className="field-group">
                          <label className="field-label">صورة الكرت</label>
                          <select
                            className="field-input"
                            value={bundle.image}
                            onChange={(e) => updateBundle(idx, { image: e.target.value })}
                          >
                            <option value="">اختر صورة صنف...</option>
                            {imageChoices.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="field-group">
                          <label className="field-label">رابط القسم في المنيو</label>
                          <input
                            type="text"
                            className="field-input"
                            value={bundle.categoryHref}
                            onChange={(e) => updateBundle(idx, { categoryHref: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="field-group">
                        <label className="field-label">
                          الأصناف المشمولة داخل الباقة ({bundle.productIds.length} محدد):
                        </label>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                            gap: 8,
                            maxHeight: 210,
                            overflowY: 'auto',
                            padding: 10,
                            borderRadius: 8,
                            border: '1px solid var(--color-edge)',
                            background: 'rgba(0, 0, 0, 0.25)',
                          }}
                        >
                          {catalogProducts.map((prod) => {
                            const checked = bundle.productIds.includes(String(prod._id));
                            return (
                              <label
                                key={prod._id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 8,
                                  fontSize: 13,
                                  color: checked ? 'var(--color-gold-light)' : 'var(--color-body)',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleBundleProduct(idx, prod._id)}
                                />
                                <span>{prod.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات والباقات'}
          </button>
        </div>
      </form>
    </div>
  );
}
