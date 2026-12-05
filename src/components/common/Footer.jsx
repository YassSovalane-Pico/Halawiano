import Link from 'next/link';
import Logo from './Logo';
import WhatsAppContact from '../store/WhatsAppContact';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className="container">
        <div className={styles.topGrid}>
          <div className={styles.brandCol}>
            <Logo size="sm" tone="lightInk" />
            <p className={styles.brandNote}>
              دار حلويانو للحلويات الفاخرة — تحضير يومي بأجود الخامات.
            </p>
          </div>

          <div className={styles.columns}>
            <div className={styles.col}>
              <h3 className={styles.colTitle}>المتجر</h3>
              <Link href="/">الرئيسية</Link>
              <Link href="/menu">قائمة الحلويات</Link>
              <Link href="/cart">سلة المشتريات</Link>
            </div>

            <div className={styles.col}>
              <h3 className={styles.colTitle}>الحساب</h3>
              <Link href="/orders">متابعة الطلبات</Link>
              <Link href="/profile">حسابي</Link>
              <Link href="/login">تسجيل الدخول</Link>
            </div>

            <div className={styles.col}>
              <h3 className={styles.colTitle}>تواصل معنا</h3>
              <p className={styles.contactNote}>
                للاستفسارات والطلبات الخاصة، يسعدنا تواصلكم المباشر.
              </p>
              <WhatsAppContact
                variant="pill"
                className={styles.whatsappFooterBtn}
                label="تواصل معنا عبر واتساب"
              />
            </div>
          </div>
        </div>

        <div className={styles.utilityRow}>
          <span>© {new Date().getFullYear()} دار حلويانو — جميع الحقوق محفوظة</span>
        </div>
      </div>
    </footer>
  );
}
