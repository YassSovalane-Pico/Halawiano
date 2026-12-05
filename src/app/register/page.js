'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import Logo from '@/components/common/Logo';
import styles from '@/components/common/AuthForm.module.css';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nextPath = searchParams.get('next');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, defaultAddress, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'تعذر إنشاء الحساب.');
        return;
      }

      setUser(data.user);
      router.push(nextPath && nextPath.startsWith('/') ? nextPath : '/menu');
      router.refresh();
    } catch {
      setError('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`container ${styles.wrapper}`}>
      <div className={`card ${styles.authCard}`}>
        <div className={styles.header}>
          <Logo size="md" showTagline tone="lightInk" />
          <h1 className={styles.title}>إنشاء حساب جديد</h1>
          <p className={styles.subtitle}>سجّلوا بياناتكم مرة واحدة لتسهيل طلباتكم القادمة</p>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="field-group">
            <label htmlFor="fullName" className="field-label">
              الاسم الكامل
            </label>
            <input
              id="fullName"
              type="text"
              className="field-input"
              placeholder="الاسم الثلاثي"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="phone" className="field-label">
              رقم الهاتف
            </label>
            <input
              id="phone"
              type="tel"
              className="field-input"
              placeholder="مثال: 01012345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="defaultAddress" className="field-label">
              العنوان الافتراضي للتوصيل
            </label>
            <textarea
              id="defaultAddress"
              rows={2}
              className="field-textarea"
              placeholder="الحي، الشارع، رقم العقار والدور (اختياري)"
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="password" className="field-label">
              كلمة المرور (8 أحرف على الأقل تشمل حروفاً وأرقاماً)
            </label>
            <input
              id="password"
              type="password"
              className="field-input"
              placeholder="مثال: Halawiano2026"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`btn btn-primary ${styles.submitBtn}`}
          >
            {submitting ? 'جاري التسجيل...' : 'إنشاء الحساب'}
          </button>
        </form>

        <p className={styles.switchText}>
          لديكم حساب مسجل مسبقاً؟{' '}
          <Link
            href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'}
            className={styles.switchLink}
          >
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>جاري التحميل...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
