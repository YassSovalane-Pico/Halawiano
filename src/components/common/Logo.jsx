import styles from './Logo.module.css';

/**
 * الشعار الرسمي الفاخر لدار حلويات حلويانو (Geometric Monogram Crest + ✦ Ornament)
 * يدعم الوضع الفاتح (darkInk) والوضع الداكن (lightInk)
 */
export default function Logo({
  size = 'md',
  showTagline = false,
  tone = 'darkInk',
}) {
  return (
    <span className={`${styles.logo} ${styles[size]} ${styles[tone]}`}>
      <svg
        className={styles.crest}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* إطار هندسي ثماني فاخر */}
        <path
          d="M32 4L52 12.2L60 32L52 51.8L32 60L12 51.8L4 32L12 12.2L32 4Z"
          stroke="#D3A79E"
          strokeWidth="1.6"
        />
        <circle
          cx="32"
          cy="32"
          r="21"
          stroke="#A87A7C"
          strokeWidth="1"
          strokeDasharray="2 2.5"
        />

        {/* رمز المونوجرام الهندسي لحلويات الدار */}
        <path
          d="M23 41V24.5C23 21.5 25.4 19 28.5 19H35.5C38.6 19 41 21.5 41 24.5V41"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M20 41H44"
          stroke="#D3A79E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M27.5 31.5H36.5"
          stroke="#D3A79E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* زخرفة النجمة الرباعية ✦ */}
        <path
          d="M32 10.5L33.2 13.8L36.5 15L33.2 16.2L32 19.5L30.8 16.2L27.5 15L30.8 13.8L32 10.5Z"
          fill="#D3A79E"
        />
      </svg>

      <span className={styles.textWrap}>
        <span className={styles.wordmark}>حلويانو</span>
        {showTagline && (
          <span className={styles.ornamentRow}>
            <span className={styles.ornamentLine} />
            <span className={styles.tagline}>دار الحلويات الفاخرة</span>
            <span className={styles.ornamentLine} />
          </span>
        )}
      </span>
    </span>
  );
}
