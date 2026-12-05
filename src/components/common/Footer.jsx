import Link from 'next/link';
import Logo from './Logo';
import { ShieldCheckIcon } from './Icons';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brandCol}>
          <Logo size="md" showTagline tone="lightInk" />
          <p className={styles.desc}>
            دار حلويانو للحلويات الفاخرة — نُعدّ أرقى الحلويات الشرقية والغربية يومياً بعناية فائقة لتصل إليكم بأعلى معايير الجودة.
          </p>
        </div>

        <div className={styles.linksCol}>
          <h3 className={styles.colTitle}>روابط سريعة</h3>
          <Link href="/">الرئيسية</Link>
          <Link href="/menu">قائمة الحلويات</Link>
          <Link href="/orders">متابعة الطلبات</Link>
          <Link href="/cart">سلة المشتريات</Link>
        </div>

        <div className={styles.infoCol}>
          <h3 className={styles.colTitle}>الطلب والأمان</h3>
          <span className={styles.paymentPill}>
            <ShieldCheckIcon size={16} />
            الدفع نقداً عند الاستلام
          </span>
          <p className={styles.note}>
            أنشئ حسابك برقم الهاتف لتتمكن من تقديم طلباتك ومتابعة مراحل تجهيزها وتوصيلها أولاً بأول.
          </p>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className="container">
          <p>© {new Date().getFullYear()} دار حلويانو للحلويات الفاخرة — جميع الحقوق محفوظة</p>
        </div>
      </div>
    </footer>
  );
}
