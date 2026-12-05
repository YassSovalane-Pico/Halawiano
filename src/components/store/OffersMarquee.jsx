'use client';

import Link from 'next/link';
import { buildPromotionalOffers } from '@/lib/offers';
import styles from '@/app/page.module.css';

/**
 * شريط العروض والباقات المتحرك بتصميم Display Cases والأرقام الذهبية
 */
export default function OffersMarquee({ settings }) {
  const offers = buildPromotionalOffers(settings);
  const loopedOffers = [...offers, ...offers];

  return (
    <div className={styles.marqueeViewport} aria-label="عروض وباقات حلويانو">
      <div className={styles.marqueeTrack}>
        {loopedOffers.map((offer, idx) => (
          <Link
            key={`${offer.id}-${idx}`}
            href="/menu"
            className={`display-case reflection-card ${styles.offerCard}`}
          >
            <div className="masked-rim" aria-hidden="true" />
            <div className={styles.offerTop}>
              <span className={styles.offerBadge}>{offer.badge}</span>
              <div className={styles.offerMetricWrap}>
                <div className={styles.offerAmberGlow} aria-hidden="true" />
                <span className={`metallic-numeral ${styles.offerHighlight}`}>
                  {offer.highlight}
                </span>
              </div>
            </div>

            <div className={styles.offerBody}>
              <h3 className={styles.offerTitle}>{offer.title}</h3>
              <p className={styles.offerDesc}>{offer.description}</p>
            </div>

            <span className={styles.offerCta}>اطلب الآن واستفد من العرض ←</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
