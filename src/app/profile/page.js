'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/common/AuthContext';
import styles from './profile.module.css';

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setDefaultAddress(user.defaultAddress || '');
    }
  }, [user]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>
        جاري التحميل...
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          defaultAddress,
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'تعذر حفظ التعديلات.');
        return;
      }

      setUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      setMessage('تم تحديث بيانات الحساب بنجاح.');
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={`card ${styles.card}`}>
        <h1 className={styles.title}>بيانات الحساب الشخصي</h1>
        <p className={styles.phoneBadge}>
          رقم الهاتف المسجل: <strong>{user?.phone}</strong>
        </p>

        {message && <div className={styles.successBox}>{message}</div>}
        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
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

          <div className={styles.divider} />
          <h2 className={styles.subHeading}>تحديث كلمة المرور (اختياري)</h2>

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
            />
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
          </button>
        </form>
      </div>
    </div>
  );
}
