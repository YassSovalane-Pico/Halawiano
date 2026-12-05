'use client';

import { useEffect, useRef } from 'react';
import VanillaTilt from 'vanilla-tilt';

/**
 * خزانة عرض ثلاثية الأبعاد هادئة بإضاءة حافة Masked Rim ولمعة انعكاس خفيفة
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 4,
  scale = 1.01,
  glare = true,
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    VanillaTilt.init(el, {
      max: maxTilt,
      speed: 550,
      perspective: 1200,
      scale,
      glare,
      'max-glare': 0.14,
      gyroscope: false,
    });

    return () => {
      el.vanillaTilt?.destroy();
    };
  }, [maxTilt, scale, glare]);

  return (
    <div ref={cardRef} className={`display-case reflection-card ${className}`}>
      <div className="masked-rim" aria-hidden="true" />
      {children}
    </div>
  );
}
