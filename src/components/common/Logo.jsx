'use client';

import { useLanguage } from './LanguageContext';
import styles from './Logo.module.css';

/**
 * الشعار الرسمي لدار حلويانو: تورتة فاخرة من طابقين مع شمعة ذهبية وطبق تقديم
 * أبيض نقي مع لمسات كريمة وقاعدة ذهبية (#ae9357) تعبّر بوضوح عن الحلويات الراقية
 */
export default function Logo({
  size = 'md',
  showTagline = false,
  tone = 'lightInk',
}) {
  const { t } = useLanguage();
  return (
    <span className={`${styles.logo} ${styles[size]} ${styles[tone]}`}>
      <svg
        className={styles.mark}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* شعلة وشمعة التورتة الذهبية */}
        <path
          d="M20 4.5C21.6 6.7 22.3 8 22.3 9.1C22.3 10.4 21.3 11.4 20 11.4C18.7 11.4 17.7 10.4 17.7 9.1C17.7 8 18.4 6.7 20 4.5Z"
          fill="#ae9357"
        />
        <path
          d="M20 11.8V14.5"
          stroke="#ae9357"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* الطابق العلوي للتورتة */}
        <path
          d="M12.5 21.8V16.8C12.5 15.7 13.4 14.8 14.5 14.8H25.5C26.6 14.8 27.5 15.7 27.5 16.8V21.8"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* تموجات كريمة الطابق العلوي */}
        <path
          d="M12.5 17.4Q15 19.6 17.5 17.4Q20 19.6 22.5 17.4Q25 19.6 27.5 17.4"
          stroke="#ae9357"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* الطابق السفلي للتورتة */}
        <path
          d="M8 30.5V23.8C8 22.7 8.9 21.8 10 21.8H30C31.1 21.8 32 22.7 32 23.8V30.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* تموجات كريمة الطابق السفلي */}
        <path
          d="M8 25Q11 27.6 14 25Q17 27.6 20 25Q23 27.6 26 25Q29 27.6 32 25"
          stroke="#ae9357"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* طبق وحامل التقديم الذهبي */}
        <path
          d="M5.5 30.8H34.5"
          stroke="#ae9357"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M16.5 31.2L15.2 35.2H24.8L23.5 31.2"
          stroke="currentColor"
          strokeOpacity="0.7"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M12 35.5H28"
          stroke="#ae9357"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className={styles.textWrap}>
        <span className={styles.wordmark}>{t.brandName}</span>
        {showTagline && <span className={styles.tagline}>{t.brandTagline}</span>}
      </span>
    </span>
  );
}
