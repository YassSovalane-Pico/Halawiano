'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { CartIcon, SettingsIcon } from './Icons';
import { useCart } from '../store/CartContext';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const { user, loading } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'gear' | 'avatar' | null
  const actionsRef = useRef(null);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/menu', label: t.nav.menu },
    { href: '/orders', label: t.nav.orders },
  ];

  const userInitial = user?.fullName?.trim().charAt(0) || 'ح';

  return (
    <div className={`${styles.navWrapper} no-print`}>
      {/* شريط التنقل الزجاجي (Navigation Glass 64px) */}
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand} onClick={() => setMenuOpen(false)}>
            <Logo size="sm" tone="lightInk" />
          </Link>

          <nav className={styles.desktopNav} aria-label={t.nav.home}>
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

          <div ref={actionsRef} className={styles.actions}>
            <Link href="/cart" className={styles.cartBtn} aria-label={t.nav.cart}>
              <CartIcon size={16} />
              <span className={styles.cartText}>{t.nav.cart}</span>
              {totalCount > 0 && <span className={styles.cartBadge}>{totalCount}</span>}
            </Link>

            {/* أيقونة الترس المنسدلة لتبديل اللغة العربية / الإنجليزية */}
            <div
              className={styles.dropdownGroup}
              data-open={openDropdown === 'gear' ? 'true' : 'false'}
              onMouseEnter={() => setOpenDropdown('gear')}
              onMouseLeave={() => setOpenDropdown((prev) => (prev === 'gear' ? null : prev))}
            >
              <button
                type="button"
                className={styles.gearBtn}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'gear' ? null : 'gear'))
                }
                aria-label={t.nav.settings}
                aria-expanded={openDropdown === 'gear'}
              >
                <SettingsIcon size={17} />
              </button>

              <div className={styles.dropdownBridge}>
                <div className={styles.dropdownMenu} role="menu" aria-label={t.nav.language}>
                  <span className={styles.dropdownLabel}>{t.nav.language}</span>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={lang === 'ar'}
                    onClick={() => {
                      setLang('ar');
                      setOpenDropdown(null);
                    }}
                    className={`${styles.dropdownItem} ${
                      lang === 'ar' ? styles.dropdownItemActive : ''
                    }`}
                  >
                    <span>{t.nav.arabic}</span>
                    <span className={styles.langCode}>AR</span>
                  </button>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={lang === 'en'}
                    onClick={() => {
                      setLang('en');
                      setOpenDropdown(null);
                    }}
                    className={`${styles.dropdownItem} ${
                      lang === 'en' ? styles.dropdownItemActive : ''
                    }`}
                  >
                    <span>{t.nav.english}</span>
                    <span className={styles.langCode}>EN</span>
                  </button>
                </div>
              </div>
            </div>

            {!loading && (
              <div className={styles.authDesktop}>
                {user ? (
                  <div
                    className={styles.dropdownGroup}
                    data-open={openDropdown === 'avatar' ? 'true' : 'false'}
                    onMouseEnter={() => setOpenDropdown('avatar')}
                    onMouseLeave={() =>
                      setOpenDropdown((prev) => (prev === 'avatar' ? null : prev))
                    }
                  >
                    <Link
                      href="/profile"
                      className={styles.avatarOnlyTrigger}
                      aria-label={user.fullName || t.nav.profile}
                      onClick={() => setOpenDropdown(null)}
                    >
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.fullName || t.nav.profile}
                          className={styles.avatarImg}
                        />
                      ) : (
                        <span className={styles.avatarInitial}>{userInitial}</span>
                      )}
                    </Link>

                    <div className={styles.dropdownBridge}>
                      <div className={`${styles.dropdownMenu} ${styles.avatarDropdown}`}>
                        <div className={styles.avatarMetaHeader}>
                          <span className={styles.metaName}>{user.fullName}</span>
                          <span className={styles.metaRole}>
                            {user.role === 'admin' ? t.nav.adminRole : t.nav.guest}
                          </span>
                        </div>

                        <div className={styles.dropdownDivider} />

                        <Link
                          href="/profile"
                          onClick={() => setOpenDropdown(null)}
                          className={styles.dropdownLink}
                        >
                          {t.nav.profile}
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setOpenDropdown(null)}
                          className={styles.dropdownLink}
                        >
                          {t.nav.orders}
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setOpenDropdown(null)}
                            className={`${styles.dropdownLink} ${styles.adminHighlight}`}
                          >
                            {t.nav.admin}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <Link href="/login" className={styles.signInLink}>
                      {t.nav.login}
                    </Link>
                    <Link href="/register" className={styles.navAction}>
                      {t.nav.register}
                    </Link>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              className={styles.menuToggle}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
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

              <div className={styles.mobileLangRow}>
                <span className={styles.mobileLangLabel}>{t.nav.language}</span>
                <div className={styles.mobileLangBtns}>
                  <button
                    type="button"
                    onClick={() => setLang('ar')}
                    className={`${styles.mobileLangBtn} ${
                      lang === 'ar' ? styles.mobileLangActive : ''
                    }`}
                  >
                    {t.nav.arabic}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`${styles.mobileLangBtn} ${
                      lang === 'en' ? styles.mobileLangActive : ''
                    }`}
                  >
                    {t.nav.english}
                  </button>
                </div>
              </div>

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
                          {t.nav.admin}
                        </Link>
                      )}
                      <Link
                        href="/profile"
                        className={`btn btn-outline ${styles.mobileProfileBtn}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span className={styles.mobileAvatarMini}>
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.fullName || t.nav.profile}
                              className={styles.avatarImg}
                            />
                          ) : (
                            <span className={styles.avatarInitial}>{userInitial}</span>
                          )}
                        </span>
                        <span>
                          {t.nav.profile} ({user.fullName})
                        </span>
                      </Link>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="btn btn-primary"
                      onClick={() => setMenuOpen(false)}
                    >
                      {t.nav.loginRegister}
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
