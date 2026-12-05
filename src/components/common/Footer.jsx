import Link from 'next/link';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brandCol}>
          <Logo size="md" showTagline />
          <p className={styles.desc}>
            حلويات طازجة محضرة يومياً بأجود المكونات، توصلك لحد باب البيت بطعم مبهج يليق بكل مناسباتك.
          </p>
        </div>

        <div className={styles.linksCol}>
          <h3 className={styles.colTitle}>روابط سريعة</h3>
          <Link href="/">الرئيسية</Link>
          <Link href="/menu">تصفح المنيو</Link>
          <Link href="/orders">متابعة طلباتي</Link>
          <Link href="/cart">سلة المشتريات</Link>
        </div>

        <div className={styles.infoCol}>
          <h3 className={styles.colTitle}>الطلب والدفع</h3>
          <span className="badge badge-pink">الدفع عند الاستلام</span>
          <p className={styles.note}>
            سجّل حسابك برقم الموبايل في ثوانٍ واطلب حلوياتك المفضلة وتابع حالة الطلب لحظياً.
          </p>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className="container">
          <p>© {new Date().getFullYear()} حلويانو — جميع الحقوق محفوظة</p>
        </div>
      </div>
    </footer>
  );
}
