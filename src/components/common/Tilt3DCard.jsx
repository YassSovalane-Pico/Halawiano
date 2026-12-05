'use client';

import { useEffect, useRef } from 'react';
import VanillaTilt from 'vanilla-tilt';

/**
 * حاوية ثلاثية الأبعاد تفاعلية مع لمعة انعكاس زجاجية (VanillaTilt + CSS Reflection Sheen)
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
  scale = 1.02,
  glare = true,
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    // احترام تفضيل المستخدم لتقليل الحركة
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    VanillaTilt.init(el, {
      max: maxTilt,
      speed: 450,
      perspective: 1100,
      scale,
      glare,
      'max-glare': 0.22,
      gyroscope: false,
    });

    return () => {
      el.vanillaTilt?.destroy();
    };
  }, [maxTilt, scale, glare]);

  return (
    <div ref={cardRef} className={`reflection-card ${className}`}>
      {children}
    </div>
  );
}
