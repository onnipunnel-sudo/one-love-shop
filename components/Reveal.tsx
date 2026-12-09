"use client";
// Scroll-reveal wrapper — Premium motion personality:
// 550ms, cubic-bezier(0.4,0,0.2,1), no overshoot, 60ms stagger rhythm.
// Content stays visible without JS and for prefers-reduced-motion users.
import { useEffect, useRef, useState } from 'react';

export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      setState('shown');
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      // Already on screen: reveal on next frame so the entrance still plays.
      setState('hidden');
      const raf = requestAnimationFrame(() =>
        requestAnimationFrame(() => setState('shown'))
      );
      return () => cancelAnimationFrame(raf);
    }
    setState('hidden');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown');
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`ol-reveal ${state === 'hidden' ? 'ol-reveal-hidden' : ''} ${className}`}
      style={{ transitionDelay: state === 'shown' ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  );
}
