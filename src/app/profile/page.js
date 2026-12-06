'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import { formatDate, formatPrice } from '@/lib/constants';
import styles from './profile.module.css';

/**
 * تصغير وضغط الصورة محلياً في المتصفح قبل رفعها لضمان سرعة واستقرار الرفع
 */
async function compressAvatarFile(file) {
  if (typeof window === 'undefined' || !file.type?.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
          } else {
            resolve(file);
          }
        },
        'image/jpeg',
        0.88
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, setUser, logout } = useAuth();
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
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setMessage('');
    setError('');
    setUploadingAvatar(true);

    try {
      const processedFile = await compressAvatarFile(rawFile);
      const fd = new FormData();
      fd.append('file', processedFile);
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'تعذر رفع الصورة الشخصية.');
        return;
      }
      setUser((prev) => ({
        ...(prev || {}),
        ...(data.user || {}),
        avatar: data.avatar || data.user?.avatar || '',
      }));
      setMessage('تم تحديث الصورة الشخصية بنجاح.');
    } catch {
      setError('حدث خطأ أثناء رفع الصورة.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async (e) => {
    e.stopPropagation();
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
      <section className={`display-case ${styles.coverCard}`}>
        <div className="masked-rim" aria-hidden="true" />
        <div className={styles.coverGlow} aria-hidden="true" />

        <div className={styles.coverBody}>
          <div className={styles.avatarColumn}>
            <div
              className={`${styles.avatarRing} ${uploadingAvatar ? styles.avatarBusy : ''}`}
              onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !uploadingAvatar) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              aria-label="تحديث الصورة الشخصية"
            >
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

              <div className={styles.avatarOverlay}>
                {uploadingAvatar ? (
                  <span className={styles.spinner} aria-hidden="true" />
                ) : (
                  <div className={styles.overlayIcons}>
                    <button
                      type="button"
                      className={styles.iconCircleBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      aria-label="اختيار صورة جديدة"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    </button>

                    {user?.avatar && (
                      <button
                        type="button"
                        className={`${styles.iconCircleBtn} ${styles.deleteIconBtn}`}
                        onClick={handleRemoveAvatar}
                        aria-label="حذف الصورة"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className={styles.hiddenInput}
              aria-label="رفع صورة شخصية"
            />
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
              <span>رقم الهاتف: <span className="selectable">{user?.phone}</span></span>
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

      <section className={`display-case ${styles.logoutPanel}`}>
        <div className="masked-rim" aria-hidden="true" />
        <div className={styles.logoutCopy}>
          <h2 className={styles.panelTitle}>إنهاء الجلسة</h2>
          <p className={styles.logoutHint}>
            يمكنك تسجيل الخروج من حسابك على هذا المتصفح في أي وقت.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push('/');
            router.refresh();
          }}
          className="btn btn-danger"
        >
          تسجيل الخروج
        </button>
      </section>
    </div>
  );
}
