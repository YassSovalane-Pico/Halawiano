'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/components/common/AuthContext';
import styles from './AdminSidebar.module.css';

const ADMIN_LINKS = [
  { href: '/admin', label: 'الإحصائيات والملخص', icon: '📊' },
  { href: '/admin/orders', label: 'الطلبات والفواتير', icon: '📦' },
  { href: '/admin/products', label: 'الحلويات والأسعار', icon: '🍰' },
  { href: '/admin/categories', label: 'الأقسام', icon: '🗂️' },
  { href: '/admin/users', label: 'المستخدمين', icon: '👥' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <>
      {/* شريط علوي للموبايل */}
      <div className={`${styles.mobileBar} no-print`}>
        <Link href="/admin">
          <Logo size="sm" />
        </Link>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="قائمة لوحة التحكم"
        >
          {mobileOpen ? '✕' : '☰ القائمة'}
        </button>
      </div>

      <aside className={`${styles.sidebar} ${mobileOpen ? styles.open : ''} no-print`}>
        <div className={styles.brandBox}>
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <Logo size="md" showTagline />
          </Link>
          <span className="badge badge-pink" style={{ alignSelf: 'flex-start' }}>
            لوحة تحكم الأدمن
          </span>
        </div>

        <nav className={styles.nav} aria-label="قائمة الأدمن">
          {ADMIN_LINKS.map((link) => {
            const isActive =
              link.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.navItem} ${isActive ? styles.activeItem : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.bottomActions}>
          <Link href="/" className="btn btn-outline" style={{ width: '100%' }}>
            عرض المتجر 🛍️
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-danger"
            style={{ width: '100%' }}
          >
            تسجيل الخروج
          </button>
        </div>
      </aside>
    </>
  );
}
