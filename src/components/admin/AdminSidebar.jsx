'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from '@/components/common/Logo';
import {
  ChartIcon,
  GridIcon,
  PackageIcon,
  PastryIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@/components/common/Icons';
import { useAuth } from '@/components/common/AuthContext';
import styles from './AdminSidebar.module.css';

const ADMIN_LINKS = [
  { href: '/admin', label: 'الإحصائيات والملخص', Icon: ChartIcon },
  { href: '/admin/orders', label: 'الطلبات والفواتير', Icon: PackageIcon },
  { href: '/admin/products', label: 'الأصناف والأسعار', Icon: PastryIcon },
  { href: '/admin/categories', label: 'الأقسام', Icon: GridIcon },
  { href: '/admin/users', label: 'المستخدمون', Icon: UsersIcon },
  { href: '/admin/settings', label: 'العروض والواتساب', Icon: SettingsIcon },
  { href: '/admin/audit', label: 'سجل التدقيق الأمني', Icon: ShieldCheckIcon },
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
      <div className={`${styles.mobileBar} no-print`}>
        <Link href="/admin">
          <Logo size="sm" tone="lightInk" />
        </Link>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="قائمة لوحة الإدارة"
        >
          {mobileOpen ? '✕' : '☰ القائمة'}
        </button>
      </div>

      <aside className={`${styles.sidebar} ${mobileOpen ? styles.open : ''} no-print`}>
        <div className={styles.brandBox}>
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <Logo size="md" showTagline tone="lightInk" />
          </Link>
          <span className="badge badge-pink" style={{ alignSelf: 'flex-start' }}>
            لوحة الإدارة التنفيذية
          </span>
        </div>

        <nav className={styles.nav} aria-label="قائمة الإدارة">
          {ADMIN_LINKS.map(({ href, label, Icon }) => {
            const isActive =
              href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`${styles.navItem} ${isActive ? styles.activeItem : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.bottomActions}>
          <Link href="/" className="btn btn-outline" style={{ width: '100%' }}>
            استعراض المتجر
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
