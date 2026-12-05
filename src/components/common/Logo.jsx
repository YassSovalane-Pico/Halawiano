import styles from './Logo.module.css';

/**
 * الشعار الأحادي البسيط والأنيق لدار حلويانو (أبيض نقي + لمسة ذهبية خفيفة)
 */
export default function Logo({
  size = 'md',
  showTagline = false,
  tone = 'lightInk',
}) {
  return (
    <span className={`${styles.logo} ${styles[size]} ${styles[tone]}`}>
      <svg
        className={styles.mark}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="30"
          height="30"
          rx="8"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <path
          d="M12 24L24 12"
          stroke="#ae9357"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="13" cy="13" r="1.6" fill="currentColor" />
        <circle cx="23" cy="23" r="1.6" fill="#ae9357" />
      </svg>

      <span className={styles.textWrap}>
        <span className={styles.wordmark}>حلويانو</span>
        {showTagline && <span className={styles.tagline}>دار الحلويات الفاخرة</span>}
      </span>
    </span>
  );
}
