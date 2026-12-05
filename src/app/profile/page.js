'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/common/AuthContext';
import { formatDate, formatPrice } from '@/lib/constants';
import styles from './profile.module.css';

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();
  const fileInputRef = useRef(null);

  const [stats, setStats] = useState({ orderCount: 0, totalSpent: 0 });
  const [fullName, setFullName] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setDefaultAddress(user.defaultAddress || '');
    }
  }, [user]);

  useEffect(() => {
    async function loadProfileStats() {
      try {
        const res = await fetch('/api/profile', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.user) setUser(data.user);
          if (data.stats) setStats(data.stats);
        }
      } catch {
        // تجاهل أخطاء الشبكة المؤقتة
      }
    }
    loadProfileStats();
  }, [setUser]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: 64, textAlign: 'center', color: 'var(--color-muted)' }}>
        جاري تحميل الملف الشخصي...
      </div>
    );
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage('');
    setError('');
    setUploadingAvatar(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر رفع الصورة الشخصية.');
        return;
      }
      setUser(data.user);
      setMessage('تم تحديث الصورة الشخصية بنجاح.');
    } catch {
      setError('حدث خطأ أثناء رفع الصورة.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setMessage('');
    setError('');
    setUploadingAvatar(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: '' }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setMessage('تمت إزالة الصورة الشخصية.');
      }
    } catch {
      setError('تعذر إزالة الصورة.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSavingInfo(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, defaultAddress }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر حفظ التعديلات.');
        return;
      }
      setUser(data.user);
      setMessage('تم حفظ البيانات الشخصية بنجاح.');
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSavingInfo(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSavingPass(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر تحديث كلمة المرور.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setMessage('تم تحديث كلمة المرور بنجاح.');
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSavingPass(false);
    }
  };

  const initialChar = user?.fullName?.trim()?.[0] || 'ح';

  return (
    <div className={`container ${styles.page}`}>
      {/* بطاقة الغلاف والملف الشخصي الفاخرة */}
      <section className={`display-case ${styles.coverCard}`}>
        <div className="masked-rim" aria-hidden="true" />
        <div className={styles.coverGlow} aria-hidden="true" />

        <div className={styles.coverBody}>
          <div className={styles.avatarColumn}>
            <div className={styles.avatarRing}>
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.fullName}
                  className={styles.avatarImg}
                />
              ) : (
                <span className={`serif-display ${styles.avatarInitial}`}>
                  {initialChar}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleAvatarChange}
              className={styles.hiddenInput}
              aria-label="رفع صورة شخصية"
            />

            <div className={styles.avatarActions}>
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-secondary"
                style={{ height: 32, padding: '0 14px', fontSize: 12 }}
              >
                {uploadingAvatar ? 'جاري الرفع...' : 'تغيير الصورة'}
              </button>
              {user?.avatar && (
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={handleRemoveAvatar}
                  className={styles.removeAvatarBtn}
                >
                  إزالة
                </button>
              )}
            </div>
          </div>

          <div className={styles.identityInfo}>
            <div className={styles.nameRow}>
              <h1 className={`serif-display ${styles.profileName}`}>
                {user?.fullName || 'عضو حلويانو'}
              </h1>
              <span className="badge badge-pink">
                {user?.role === 'admin' ? 'مدير النظام' : 'عميل الدار'}
              </span>
            </div>

            <div className={styles.metaRow}>
              <span>رقم الهاتف: {user?.phone}</span>
              {user?.createdAt && (
                <span>عضو منذ {formatDate(user.createdAt)}</span>
              )}
            </div>

            {user?.defaultAddress && (
              <p className={styles.addressPreview}>
                العنوان الافتراضي: {user.defaultAddress}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* شريط إحصائيات العميل بالأرقام الذهبية */}
      <section className={styles.statsGrid}>
        <div className={`display-case ${styles.statCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.statLabel}>إجمالي الطلبات</span>
          <strong className={`metallic-numeral ${styles.statNumeral}`}>
            {stats.orderCount}
          </strong>
        </div>

        <div className={`display-case ${styles.statCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.statLabel}>إجمالي المشتريات</span>
          <strong className={`metallic-numeral ${styles.statNumeral}`}>
            {formatPrice(stats.totalSpent)}
          </strong>
        </div>

        <Link href="/orders" className={`display-case reflection-card ${styles.ordersShortcut}`}>
          <div className="masked-rim" aria-hidden="true" />
          <span className={styles.statLabel}>سجل الطلبات</span>
          <strong className={styles.shortcutText}>متابعة الطلبات ←</strong>
        </Link>
      </section>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}

      {/* شبكة البيانات الشخصية والأمان */}
      <section className={styles.formsGrid}>
        <form onSubmit={handleSaveInfo} className={`display-case ${styles.panelCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <h2 className={styles.panelTitle}>البيانات الشخصية وعنوان التوصيل</h2>

          <div className="field-group">
            <label htmlFor="profile-name" className="field-label">
              الاسم الكامل
            </label>
            <input
              id="profile-name"
              type="text"
              className="field-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="profile-address" className="field-label">
              العنوان الافتراضي للتوصيل
            </label>
            <textarea
              id="profile-address"
              rows={3}
              className="field-textarea"
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
            />
          </div>

          <div>
            <button type="submit" disabled={savingInfo} className="btn btn-primary">
              {savingInfo ? 'جاري الحفظ...' : 'حفظ البيانات'}
            </button>
          </div>
        </form>

        <form onSubmit={handleSavePassword} className={`display-case ${styles.panelCard}`}>
          <div className="masked-rim" aria-hidden="true" />
          <h2 className={styles.panelTitle}>الأمان وكلمة المرور</h2>

          <div className="field-group">
            <label htmlFor="current-pass" className="field-label">
              كلمة المرور الحالية
            </label>
            <input
              id="current-pass"
              type="password"
              className="field-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="new-pass" className="field-label">
              كلمة المرور الجديدة (8 أحرف على الأقل تشمل حروفاً وأرقاماً)
            </label>
            <input
              id="new-pass"
              type="password"
              className="field-input"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <button type="submit" disabled={savingPass} className="btn btn-outline">
              {savingPass ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
