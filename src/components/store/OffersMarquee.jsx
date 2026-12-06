'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { useLanguage } from '@/components/common/LanguageContext';
import {
  DEFAULT_STORE_SETTINGS,
  buildPromotionalOffers,
  calculateOrderBenefits,
} from '@/lib/offers';
import styles from '@/app/page.module.css';
import modalStyles from './OffersMarquee.module.css';

/**
 * شريط العروض والباقات المتحرك مع نافذة معاينة سريعة لمكونات العرض وتأكيد الطلب
 */
export default function OffersMarquee({ settings, products = [] }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { t, locOffer, locProduct, locBenefit, fmtPrice } = useLanguage();

  const cfg = useMemo(
    () => ({ ...DEFAULT_STORE_SETTINGS, ...(settings || {}) }),
    [settings]
  );

  const offers = useMemo(
    () => buildPromotionalOffers(cfg, products),
    [cfg, products]
  );
  const loopedOffers = useMemo(() => [...offers, ...offers], [offers]);

  const [activeOffer, setActiveOffer] = useState(null);
  const [draftItems, setDraftItems] = useState([]);
  const [justAdded, setJustAdded] = useState(false);
  const [poppedKey, setPoppedKey] = useState(null);

  const viewportRef = useRef(null);
  const pointerPosRef = useRef(null);
  const candidateKeyRef = useRef(null);
  const poppedKeyRef = useRef(null);
  const delayTimerRef = useRef(null);
  const rafRef = useRef(null);

  const clearHoverTracking = useCallback(() => {
    pointerPosRef.current = null;
    candidateKeyRef.current = null;
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (poppedKeyRef.current !== null) {
      poppedKeyRef.current = null;
      setPoppedKey(null);
    }
  }, []);

  const runHitTest = useCallback(() => {
    rafRef.current = null;
    const pos = pointerPosRef.current;
    const viewportEl = viewportRef.current;
    if (!pos || !viewportEl) return;

    const el = document.elementFromPoint(pos.x, pos.y);
    const cardEl = el ? el.closest('[data-offer-key]') : null;
    const hitKey =
      cardEl && viewportEl.contains(cardEl)
        ? cardEl.getAttribute('data-offer-key')
        : null;

    if (hitKey !== candidateKeyRef.current) {
      candidateKeyRef.current = hitKey;

      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }

      if (poppedKeyRef.current !== null && poppedKeyRef.current !== hitKey) {
        poppedKeyRef.current = null;
        setPoppedKey(null);
      }

      if (hitKey) {
        delayTimerRef.current = window.setTimeout(() => {
          if (candidateKeyRef.current === hitKey) {
            poppedKeyRef.current = hitKey;
            setPoppedKey(hitKey);
          }
        }, 100);
      }
    }

    if (pointerPosRef.current) {
      rafRef.current = requestAnimationFrame(runHitTest);
    }
  }, []);

  const handleViewportPointerMove = (e) => {
    if (activeOffer) return;
    pointerPosRef.current = { x: e.clientX, y: e.clientY };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(runHitTest);
    }
  };

  useEffect(() => clearHoverTracking, [clearHoverTracking]);

  const openOfferModal = (offer) => {
    clearHoverTracking();
    setActiveOffer(offer);
    setDraftItems(
      (offer.resolvedItems || []).map((entry) => ({
        product: entry.product,
        quantity: entry.quantity,
      }))
    );
    setJustAdded(false);
  };

  const closeOfferModal = () => {
    setActiveOffer(null);
    setDraftItems([]);
    setJustAdded(false);
  };

  useEffect(() => {
    if (!activeOffer) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeOfferModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOffer]);

  const adjustItemQty = (productId, delta) => {
    setDraftItems((prev) =>
      prev.map((entry) =>
        String(entry.product._id) === String(productId)
          ? { ...entry, quantity: Math.max(0, entry.quantity + delta) }
          : entry
      )
    );
  };

  const activeItems = useMemo(
    () => draftItems.filter((entry) => entry.quantity > 0),
    [draftItems]
  );

  const liveBenefits = useMemo(
    () =>
      calculateOrderBenefits({
        items: activeItems.map((entry) => ({
          price: entry.product.price,
          quantity: entry.quantity,
        })),
        settings: cfg,
      }),
    [activeItems, cfg]
  );

  const commitOfferToCart = ({ goToCart = true } = {}) => {
    if (activeItems.length === 0) return;
    for (const entry of activeItems) {
      addItem(entry.product, entry.quantity);
    }
    if (goToCart) {
      closeOfferModal();
      router.push('/cart');
    } else {
      setJustAdded(true);
      setTimeout(() => closeOfferModal(), 950);
    }
  };

  return (
    <>
      <div
        ref={viewportRef}
        className={styles.marqueeViewport}
        aria-label={t.offers.ariaLabel}
        onPointerEnter={handleViewportPointerMove}
        onPointerMove={handleViewportPointerMove}
        onPointerLeave={clearHoverTracking}
      >
        <div className={styles.marqueeTrack}>
          {loopedOffers.map((rawOffer, idx) => {
            const offer = locOffer(rawOffer);
            const cardKey = `${rawOffer.id}-${idx}`;
            const isPopped = poppedKey === cardKey;
            return (
              <button
                key={cardKey}
                type="button"
                data-offer-key={cardKey}
                onClick={() => openOfferModal(rawOffer)}
                className={`display-case ${styles.offerCard} ${
                  isPopped ? styles.offerCardPopped : ''
                }`}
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

                <span className={styles.offerCta}>
                  {offer.resolvedItems?.length > 0
                    ? `${t.offers.quickViewPrefix} ${offer.resolvedItems.length} ${t.offers.itemsUnit}`
                    : t.offers.browseDetails}
                </span>
              </div>
            </button>
            );
          })}
        </div>
      </div>

      {activeOffer &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={modalStyles.backdrop}
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeOfferModal();
            }}
          >
          <div className={modalStyles.modal}>
            {(() => {
              const displayOffer = locOffer(activeOffer);
              return (
                <>
                  <div className={modalStyles.modalHeader}>
                    <div>
                      <div className={modalStyles.modalBadgeRow}>
                        <span className={modalStyles.modalBadge}>{displayOffer.badge}</span>
                        <span className={modalStyles.modalHighlightTag}>
                          {t.offers.featureBadge} {displayOffer.highlight}
                        </span>
                      </div>
                      <h3 id="offer-modal-title" className={modalStyles.modalTitle}>
                        {displayOffer.title}
                      </h3>
                      <p className={modalStyles.modalDesc}>{displayOffer.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={closeOfferModal}
                      className={modalStyles.closeBtn}
                      aria-label={t.offers.closeLabel}
                    >
                      ×
                    </button>
                  </div>

                  {draftItems.length > 0 ? (
                    <>
                      <span className={modalStyles.sectionLabel}>
                        {t.offers.includedLabel}
                      </span>

                      <div className={modalStyles.itemsList}>
                        {draftItems.map(({ product, quantity }) => {
                          const lp = locProduct(product);
                          return (
                            <div
                              key={product._id}
                              className={`${modalStyles.itemRow} ${
                                quantity === 0 ? modalStyles.itemRowDimmed : ''
                              }`}
                            >
                              <div className={modalStyles.itemMain}>
                                {product.image && (
                                  <img
                                    src={product.image}
                                    alt={lp.name}
                                    className={modalStyles.itemThumb}
                                  />
                                )}
                                <div className={modalStyles.itemInfo}>
                                  <Link
                                    href={`/menu/${product._id}`}
                                    onClick={closeOfferModal}
                                    className={modalStyles.itemName}
                                  >
                                    {lp.name}
                                  </Link>
                                  <span className={modalStyles.itemPrice}>
                                    {fmtPrice(product.price)} {t.offers.perPiece}
                                  </span>
                                </div>
                              </div>

                              <div className={modalStyles.stepper}>
                                <button
                                  type="button"
                                  onClick={() => adjustItemQty(product._id, -1)}
                                  disabled={quantity <= 0}
                                  className={modalStyles.qtyBtn}
                                  aria-label={`− ${lp.name}`}
                                >
                                  −
                                </button>
                                <span className={modalStyles.qtyVal}>{quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => adjustItemQty(product._id, 1)}
                                  className={modalStyles.qtyBtn}
                                  aria-label={`+ ${lp.name}`}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className={modalStyles.summaryBox}>
                        <div className={modalStyles.summaryRow}>
                          <span>
                            {t.offers.subtotalPrefix} ({liveBenefits.totalQty} {t.offers.piecesUnit})
                          </span>
                          <span>{fmtPrice(liveBenefits.subtotalAmount)}</span>
                        </div>

                        {liveBenefits.discountAmount > 0 && (
                          <div className={`${modalStyles.summaryRow} ${modalStyles.discountRow}`}>
                            <span>{locBenefit(liveBenefits.discountLabel)}</span>
                            <span>− {fmtPrice(liveBenefits.discountAmount)}</span>
                          </div>
                        )}

                        {liveBenefits.freeGift && (
                          <div className={modalStyles.benefitTag}>
                            {t.offers.freeGiftPrefix} {locBenefit(liveBenefits.freeGift)}
                          </div>
                        )}

                        {liveBenefits.freeGiftWrap && (
                          <div className={modalStyles.benefitTag}>{t.offers.freeWrap}</div>
                        )}

                        <div className={modalStyles.totalRow}>
                          <span>{t.offers.netTotal}</span>
                          <span className={`metallic-numeral ${modalStyles.totalNum}`}>
                            {fmtPrice(liveBenefits.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className={modalStyles.actionsRow}>
                        <button
                          type="button"
                          disabled={activeItems.length === 0}
                          onClick={() => commitOfferToCart({ goToCart: true })}
                          className={`btn btn-primary ${modalStyles.confirmBtn}`}
                        >
                          {t.offers.confirmGoCart}
                        </button>
                        <button
                          type="button"
                          disabled={activeItems.length === 0 || justAdded}
                          onClick={() => commitOfferToCart({ goToCart: false })}
                          className={`btn btn-secondary ${modalStyles.addOnlyBtn}`}
                        >
                          {justAdded ? t.offers.addedOnly : t.offers.addOnly}
                        </button>
                        <Link
                          href={displayOffer.categoryHref || '/menu'}
                          onClick={closeOfferModal}
                          className={modalStyles.browseLink}
                        >
                          {t.offers.browseList}
                        </Link>
                      </div>
                    </>
                  ) : (
                    <div className={modalStyles.actionsRow}>
                      <Link
                        href={displayOffer.categoryHref || '/menu'}
                        onClick={closeOfferModal}
                        className={`btn btn-primary ${modalStyles.confirmBtn}`}
                      >
                        {t.offers.exploreAndApply}
                      </Link>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
