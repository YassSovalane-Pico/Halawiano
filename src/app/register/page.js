'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import { useLanguage } from '@/components/common/LanguageContext';
import Logo from '@/components/common/Logo';
import styles from '@/components/common/AuthForm.module.css';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { t } = useLanguage();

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
      router.push(
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : '/'
      );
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
          <h1 className={styles.title}>{t.auth.registerTitle}</h1>
          <p className={styles.subtitle}>{t.auth.registerSubtitle}</p>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="field-group">
            <label htmlFor="fullName" className="field-label">
              {t.auth.fullName}
            </label>
            <input
              id="fullName"
              type="text"
              className="field-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="phone" className="field-label">
              {t.auth.phone}
            </label>
            <input
              id="phone"
              type="tel"
              className="field-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="defaultAddress" className="field-label">
              {t.auth.defaultAddress}
            </label>
            <textarea
              id="defaultAddress"
              rows={2}
              className="field-textarea"
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="password" className="field-label">
              {t.auth.strongPassLabel}
            </label>
            <input
              id="password"
              type="password"
              className="field-input"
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
            {submitting ? t.auth.registering : t.auth.registerBtn}
          </button>
        </form>

        <p className={styles.switchText}>
          {t.auth.hasAccount}{' '}
          <Link
            href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'}
            className={styles.switchLink}
          >
            {t.auth.signInLink}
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
