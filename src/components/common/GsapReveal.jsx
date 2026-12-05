'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * حركة GSAP هادئة وسينمائية متوافقة مع إيقاع slash.com-DESIGN.md (0.8s + 80ms stagger)
 */
export default function GsapReveal({
  children,
  className = '',
  mode = 'scroll',
  stagger = 0.08,
  y = 20,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll('[data-animate]');
      const animTargets = targets.length > 0 ? targets : [el];

      const config = {
        y,
        opacity: 0,
        duration: 0.8,
        stagger,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      };

      if (mode === 'mount') {
        gsap.from(animTargets, config);
      } else {
        gsap.from(animTargets, {
          ...config,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, el);

    return () => ctx.revert();
  }, [mode, stagger, y]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
