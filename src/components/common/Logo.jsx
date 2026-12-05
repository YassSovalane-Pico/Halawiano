import styles from './Logo.module.css';

/**
 * الشعار الرسمي لدار حلويانو: قبة تقديم الحلويات الفاخرة (Patisserie Cloche Dome)
 * أبيض نقي مع قاعدة وتاج ذهبي (#ae9357) يعبران بوضوح عن الحلويات الراقية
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
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* التاج / مقبض القبة الذهبي */}
        <circle cx="20" cy="8.5" r="2.2" fill="#ae9357" />
        <path
          d="M20 10.7V13"
          stroke="#ae9357"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* قبة التقديم الزجاجية */}
        <path
          d="M7.5 26C7.5 18.8 13.1 13 20 13C26.9 13 32.5 18.8 32.5 26"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* لمعة انعكاس خفيفة على سطح القبة */}
        <path
          d="M12.5 20.5C13.8 18.2 16 16.7 18.5 16.2"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* طبق التقديم الذهبي */}
        <path
          d="M5 26.5H35"
          stroke="#ae9357"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M15.5 26.8L14 32.5H26L24.5 26.8"
          stroke="currentColor"
          strokeOpacity="0.7"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 33H28.5"
          stroke="#ae9357"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className={styles.textWrap}>
        <span className={styles.wordmark}>حلويانو</span>
        {showTagline && <span className={styles.tagline}>دار الحلويات الفاخرة</span>}
      </span>
    </span>
  );
}
