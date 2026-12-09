"use client";
// Back-to-top — appears after scrolling, Premium easing, sits clear of the
// WhatsApp / support buttons on the right and the mobile dock below.
import { useEffect, useState } from 'react';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        })
      }
      className={`fixed bottom-24 left-5 z-40 grid h-11 w-11 place-items-center rounded-full border border-[#d9b85b]/35 bg-[#121216]/90 text-lg text-[#e5c66e] shadow-[0_12px_32px_rgba(0,0,0,.45)] backdrop-blur-md transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:border-[#d9b85b]/70 hover:bg-[#1a1a20] ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      ↑
    </button>
  );
}
