'use client';

import Logo from './Logo';
import { useLanguage } from './LanguageContext';
import WhatsAppContact from '../store/WhatsAppContact';
import styles from './Footer.module.css';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className={`${styles.footer} no-print`}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandMeta}>
          <Logo size="sm" tone="lightInk" />
          <span className={styles.divider} aria-hidden="true">
            •
          </span>
          <span className={styles.copy}>
            © {new Date().getFullYear()} {t.footer.copyright}
          </span>
        </div>

        <WhatsAppContact
          variant="pill"
          className={styles.whatsappFooterBtn}
          label={t.footer.whatsapp}
        />
      </div>
    </footer>
  );
}
