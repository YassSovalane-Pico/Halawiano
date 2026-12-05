import Link from 'next/link';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className="container">
        <div className={styles.topGrid}>
          <div className={styles.brandCol}>
            <Logo size="sm" tone="lightInk" />
            <p className={styles.brandNote}>
              دار حلويانو للحلويات الفاخرة — تحضير يومي بأجود الخامات وتوصيل مباشر.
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
              <Link href="/profile">البيانات الشخصية</Link>
              <Link href="/login">تسجيل الدخول</Link>
            </div>

            <div className={styles.col}>
              <h3 className={styles.colTitle}>الأقسام</h3>
              <Link href="/menu?category=cakes">تورت وكيك</Link>
              <Link href="/menu?category=oriental">حلويات شرقية</Link>
              <Link href="/menu?category=cookies">كوكيز وبراونيز</Link>
            </div>

            <div className={styles.col}>
              <h3 className={styles.colTitle}>الخدمة</h3>
              <Link href="/checkout">الدفع عند الاستلام</Link>
              <Link href="/orders">التحديث الفوري</Link>
              <Link href="/register">إنشاء حساب</Link>
            </div>

            <div className={styles.col}>
              <h3 className={styles.colTitle}>الإدارة</h3>
              <Link href="/admin">لوحة المؤشرات</Link>
              <Link href="/admin/orders">إدارة الطلبات</Link>
              <Link href="/admin/audit">التدقيق الأمني</Link>
            </div>
          </div>
        </div>

        <div className={styles.utilityRow}>
          <span>© {new Date().getFullYear()} دار حلويانو — جميع الحقوق محفوظة</span>
          <span>الدفع نقداً عند الاستلام • الجنيه المصري (ج.م)</span>
        </div>

        <div className={styles.disclosure}>
          <p>
            جميع الأسعار المعروضة تشمل التحضير والتغليف القياسي. يتم تأكيد الطلبات ومتابعة حالتها حصرياً عبر الحسابات المسجلة لضمان دقة التوصيل وموثوقية الخدمة وفق ضوابط الحماية المعتمدة.
          </p>
        </div>
      </div>
    </footer>
  );
}
