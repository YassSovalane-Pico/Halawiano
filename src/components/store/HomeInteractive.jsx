'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/app/page.module.css';

/**
 * حقل البحث المدمج في الافتتاحية السينمائية (400×48px + زر أبيض بحواف 6px)
 */
export function OpeningSearchShell() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/menu?q=${encodeURIComponent(trimmed)}` : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.openingShell}>
      <label htmlFor="hero-search" className={styles.srOnly}>
        ابحث في قائمة الحلويات
      </label>
      <input
        id="hero-search"
        type="search"
        className={styles.openingInput}
        placeholder="ابحث عن تورتة، كنافة، كوكيز..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className={`btn btn-primary ${styles.openingBtn}`}>
        استعراض
      </button>
    </form>
  );
}

/**
 * حاوية التحويل الدائرية في القسم الختامي الدافئ (520×60px Pill + زر أبيض 48px)
 */
export function WarmConversionPill() {
  const router = useRouter();
  const [phone, setPhone] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = phone.trim();
    router.push(trimmed ? `/register` : '/menu');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.emailPill}>
      <label htmlFor="warm-phone" className={styles.srOnly}>
        ابدأ طلبك عبر حساب حلويانو
      </label>
      <input
        id="warm-phone"
        type="tel"
        className={styles.pillInput}
        placeholder="أدخل رقم هاتفك لبدء الطلب أو إنشاء حساب"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" className={`btn btn-pill ${styles.pillAction}`}>
        ابدأ الآن
      </button>
    </form>
  );
}

const FAQ_ITEMS = [
  {
    q: 'هل يلزم إنشاء حساب قبل إتمام الطلب؟',
    a: 'نعم، لضمان دقة بيانات التوصيل وتمكينكم من تتبع مراحل تجهيز طلبكم مباشرة عبر صفحة طلباتي.',
  },
  {
    q: 'ما وسائل السداد المتاحة حالياً؟',
    a: 'يتم السداد نقداً عند الاستلام أمام باب المنزل بعد مراجعة الفاتورة والتأكد من سلامة الطلب.',
  },
  {
    q: 'كيف أتابع حالة طلبي بعد التأكيد؟',
    a: 'تُحدّث صفحة طلباتي تلقائياً كل 15 ثانية لتعرض لكم الانتقال من طلب جديد إلى قيد التجهيز ثم خرج للتوصيل وحتى التسليم.',
  },
  {
    q: 'هل تُحضر الحلويات يومياً أم تُخزّن مسبقاً؟',
    a: 'تُعدّ كافة التورت والكوكيز والحلويات الشرقية يومياً داخل مطبخ الدار لضمان الطزاجة الكاملة.',
  },
];

/**
 * قسم الأسئلة الشائعة بتقسيم Slash (Question rows بفاصل #1c1d22)
 */
export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className={styles.faqList}>
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={index} className={styles.faqRowWrap}>
            <button
              type="button"
              className={styles.questionRow}
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <svg
                className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
