'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/common/AuthContext';
import { useLanguage } from '@/components/common/LanguageContext';
import Logo from '@/components/common/Logo';
import styles from '@/components/common/AuthForm.module.css';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { t } = useLanguage();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nextPath = searchParams.get('next');
  const reason = searchParams.get('reason');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'تعذر تسجيل الدخول.');
        return;
      }

      setUser(data.user);

      if (nextPath && nextPath.startsWith('/')) {
        router.push(nextPath);
      } else if (data.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/menu');
      }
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
          <h1 className={styles.title}>{t.auth.loginTitle}</h1>
          <p className={styles.subtitle}>{t.auth.loginSubtitle}</p>
        </div>

        {reason === 'admin_required' && !error && (
          <div className={styles.errorBox}>{t.auth.adminRequired}</div>
        )}
        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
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
            <label htmlFor="password" className="field-label">
              {t.auth.password}
            </label>
            <input
              id="password"
              type="password"
              className="field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`btn btn-primary ${styles.submitBtn}`}
          >
            {submitting ? t.auth.verifying : t.auth.loginBtn}
          </button>
        </form>

        <p className={styles.switchText}>
          {t.auth.noAccount}{' '}
          <Link
            href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : '/register'}
            className={styles.switchLink}
          >
            {t.auth.createAccountLink}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingBlock: 48, textAlign: 'center' }}>جاري التحميل...</div>}>
      <LoginForm />
    </Suspense>
  );
}
