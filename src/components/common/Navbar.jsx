'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from './Logo';
import { CartIcon } from './Icons';
import { useCart } from '../store/CartContext';
import { useAuth } from './AuthContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  const navLinks = [
    { href: '/', label: 'الرئيسية' },
    { href: '/menu', label: 'القائمة' },
    { href: '/orders', label: 'طلباتي' },
  ];

  return (
    <div className={`${styles.navWrapper} no-print`}>
      {/* شريط التنقل الزجاجي (Navigation Glass 64px) */}
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand} onClick={() => setMenuOpen(false)}>
            <Logo size="sm" tone="lightInk" />
          </Link>

          <nav className={styles.desktopNav} aria-label="التنقل الرئيسي">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${styles.navLink} ${isActive ? styles.activeLink : ''}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <Link href="/cart" className={styles.cartBtn} aria-label="سلة المشتريات">
              <CartIcon size={16} />
              <span className={styles.cartText}>السلة</span>
              {totalCount > 0 && <span className={styles.cartBadge}>{totalCount}</span>}
            </Link>

            {!loading && (
              <div className={styles.authDesktop}>
                {user ? (
                  <>
                    {user.role === 'admin' && (
                      <Link href="/admin" className={styles.navAction}>
                        لوحة الإدارة
                      </Link>
                    )}
                    <Link href="/profile" className={styles.profileChip} title={user.fullName}>
                      <span className={styles.avatarRing}>
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.fullName || 'صورة المستخدم'}
                            className={styles.avatarImg}
                          />
                        ) : (
                          <span className={styles.avatarInitial}>
                            {user.fullName?.trim().charAt(0) || 'ح'}
                          </span>
                        )}
                      </span>
                      <span className={styles.profileName}>
                        {user.fullName?.split(' ')[0] || 'الحساب'}
                      </span>
                    </Link>
                    <button type="button" onClick={handleLogout} className={styles.navAction}>
                      خروج
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className={styles.signInLink}>
                      دخول
                    </Link>
                    <Link href="/register" className={styles.navAction}>
                      حساب جديد
                    </Link>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              className={styles.menuToggle}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className={styles.mobileDrawer}>
            <div className={`container ${styles.mobileLinks}`}>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={styles.mobileLink}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}

              {!loading && (
                <div className={styles.mobileAuth}>
                  {user ? (
                    <>
                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          className="btn btn-secondary"
                          onClick={() => setMenuOpen(false)}
                        >
                          لوحة الإدارة
                        </Link>
                      )}
                      <Link
                        href="/profile"
                        className={`btn btn-outline ${styles.mobileProfileBtn}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span className={styles.avatarRing}>
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.fullName || 'صورة المستخدم'}
                              className={styles.avatarImg}
                            />
                          ) : (
                            <span className={styles.avatarInitial}>
                              {user.fullName?.trim().charAt(0) || 'ح'}
                            </span>
                          )}
                        </span>
                        <span>حسابي ({user.fullName})</span>
                      </Link>
                      <button type="button" onClick={handleLogout} className="btn btn-danger">
                        تسجيل الخروج
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="btn btn-primary"
                      onClick={() => setMenuOpen(false)}
                    >
                      تسجيل الدخول / إنشاء حساب
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
