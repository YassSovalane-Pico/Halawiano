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
            <div className={styles.offerMediaBox}>
              <img
                src={offer.image}
                alt={offer.title}
                className={styles.offerMediaImg}
                loading="lazy"
              />
              <div className={styles.offerMediaFade} aria-hidden="true" />
              <span className={styles.offerBadge}>{offer.badge}</span>
            </div>

            <div className={styles.offerContent}>
              <div className={styles.offerTop}>
                <h3 className={styles.offerTitle}>{offer.title}</h3>
                <div className={styles.offerMetricWrap}>
                  <div className={styles.offerAmberGlow} aria-hidden="true" />
                  <span className={`metallic-numeral ${styles.offerHighlight}`}>
                    {offer.highlight}
                  </span>
                </div>
              </div>

              <p className={styles.offerDesc}>{offer.description}</p>

              <span className={styles.offerCta}>اطلب الآن واستفد من العرض ←</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
