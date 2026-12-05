'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * حاوية تحريك احترافية بمكتبة GSAP عند الدخول والتمرير
 */
export default function GsapReveal({
  children,
  className = '',
  mode = 'scroll',
  stagger = 0.08,
  y = 26,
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

      if (mode === 'mount') {
        gsap.from(animTargets, {
          y,
          opacity: 0,
          duration: 0.75,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      } else {
        gsap.from(animTargets, {
          y,
          opacity: 0,
          duration: 0.7,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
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
