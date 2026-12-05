'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * انتقال سينمائي خفيف بين الصفحات عبر Next.js App Router template.js
 * يُعاد تركيبه تلقائياً عند كل تنقل بين المسارات مع إبقاء الهيدر ثابتاً
 */
export default function Template({ children }) {
  const pageRef = useRef(null);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return <div ref={pageRef}>{children}</div>;
}
