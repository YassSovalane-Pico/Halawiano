import styles from './Logo.module.css';

/**
 * شعار حلويانو المخصص (SVG)
 * يقرأ ألوانه من متغيرات CSS في globals.css لسهولة التعديل لاحقاً
 */
export default function Logo({ size = 'md', showTagline = false }) {
  return (
    <span className={`${styles.logo} ${styles[size]}`}>
      <svg
        className={styles.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* قاعدة الكاب كيك بطعم الشوكولاتة */}
        <path
          d="M16 34H48L43.5 53C42.9 55.4 40.8 57 38.3 57H25.7C23.2 57 21.1 55.4 20.5 53L16 34Z"
          fill="#3D2314"
        />
        <path d="M24 36L26 54" stroke="#7A5C4D" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M32 36V54" stroke="#7A5C4D" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M40 36L38 54" stroke="#7A5C4D" strokeWidth="2.2" strokeLinecap="round" />

        {/* كريمة الفراولة والفانيليا */}
        <path
          d="M14 34C10.5 34 8 31.3 8 28C8 24.9 10.2 22.4 13.2 22C14.1 16.5 18.8 12.5 24.5 12.5C26.4 12.5 28.2 13 29.8 13.8C31.2 11.2 34 9.5 37.2 9.5C41.8 9.5 45.6 13.1 45.9 17.7C46.6 17.5 47.3 17.4 48 17.4C52.4 17.4 56 21 56 25.4C56 29.9 52.4 34 48 34H14Z"
          fill="#FFE5EE"
          stroke="#FF5C8A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* صوص فراولة لامع */}
        <path
          d="M19 26C21 23 24 23 26 25.5C28 28 31 28 33 25.5C35 23 38.5 23 41 26"
          stroke="#FF5C8A"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* حبة فراولة/كرز في الأعلى */}
        <circle cx="32" cy="10" r="5" fill="#FF5C8A" />
        <circle cx="30.5" cy="8.5" r="1.4" fill="#FFFFFF" opacity="0.85" />
      </svg>

      <span className={styles.textWrap}>
        <span className={styles.wordmark}>حلويانو</span>
        {showTagline && <span className={styles.tagline}>طعم السعادة في كل قطعة</span>}
      </span>
    </span>
  );
}
