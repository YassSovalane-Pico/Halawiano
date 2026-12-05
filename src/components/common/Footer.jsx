import Logo from './Logo';
import WhatsAppContact from '../store/WhatsAppContact';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandMeta}>
          <Logo size="sm" tone="lightInk" />
          <span className={styles.divider} aria-hidden="true">
            •
          </span>
          <span className={styles.copy}>
            © {new Date().getFullYear()} دار حلويانو — جميع الحقوق محفوظة
          </span>
        </div>

        <WhatsAppContact
          variant="pill"
          className={styles.whatsappFooterBtn}
          label="تواصل معنا عبر واتساب"
        />
      </div>
    </footer>
  );
}
