"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Banner, loadDb } from '@/lib/store';

const FALLBACK: Banner[] = [
  { id:'b1', title:'Make Every Moment Feel Special', sub:'Thoughtful gifts, beautiful details, unforgettable moments.', cta:'Explore the collection', link:'/?cat=Gifts', active:true },
  { id:'b2', title:'A Little Luxury, Every Day', sub:'Discover lifestyle essentials chosen with care.', cta:'Shop the edit', link:'/', active:true },
  { id:'b3', title:'Find Something They’ll Love', sub:'Gifts and favourites for every kind of celebration.', cta:'Discover gifts', link:'/?cat=Gifts', active:true },
];

export function HeroCarousel() {
  const [banners, setBanners] = useState<Banner[]>(FALLBACK);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      const db = loadDb();
      const configured = (db.banners || []).filter((b) => b.active);
      if (configured.length) setBanners(configured);
    } catch { /* use curated fallback */ }
  }, []);

  useEffect(() => {
    if (banners.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % banners.length), 6000);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  const slide = banners[active] || FALLBACK[0];

  return (
    <section
      className="relative isolate min-h-[290px] overflow-hidden rounded-[1.4rem] border border-[#d9b85b]/20 bg-[#141118] shadow-[0_24px_70px_rgba(0,0,0,.35)] sm:min-h-[390px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="ol-hero-drift absolute -inset-[6%] -z-20 bg-[radial-gradient(ellipse_at_75%_45%,rgba(116,62,160,.42),transparent_42%),radial-gradient(ellipse_at_20%_20%,rgba(217,184,91,.18),transparent_45%),linear-gradient(115deg,#211a1b,#121116_55%,#1b1227)]" />
      <div className="absolute -right-16 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full border border-[#e6c875]/20 sm:right-16 sm:h-80 sm:w-80" />
      <div className="absolute -right-5 top-1/2 -z-10 h-48 w-48 -translate-y-1/2 rounded-full border border-[#e6c875]/15 sm:right-28 sm:h-64 sm:w-64" />
      <div className="absolute right-10 top-1/2 -z-10 h-36 w-36 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#d9b85b]/20 to-[#7139b8]/25 blur-2xl sm:right-44 sm:h-52 sm:w-52" />
      <div key={slide.id} className="flex min-h-[290px] flex-col justify-center px-7 py-10 sm:min-h-[390px] sm:px-14">
        <span className="ol-hero-in mb-4 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]">The ONE LOVE edit</span>
        <h1 className="ol-hero-in max-w-2xl font-serif text-4xl leading-[1.08] text-[#f4e8c7] sm:text-6xl" style={{ animationDelay: '90ms' }}>{slide.title}</h1>
        <p className="ol-hero-in mt-4 max-w-lg text-sm leading-6 text-neutral-300 sm:text-base" style={{ animationDelay: '180ms' }}>{slide.sub}</p>
        <Link href={slide.link || '/'} style={{ animationDelay: '270ms' }} className="ol-hero-in mt-7 inline-flex w-fit items-center gap-3 rounded-full bg-gradient-to-r from-[#e5c66e] to-[#b98bdc] px-6 py-3 text-xs font-bold tracking-wide text-[#171219] shadow-[0_8px_28px_rgba(217,184,91,.2)] transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-1 hover:shadow-[0_12px_34px_rgba(217,184,91,.32)]">
          {slide.cta} <span aria-hidden>↗</span>
        </Link>
      </div>
      <div className="absolute bottom-5 right-6 flex items-center gap-2">
        {banners.map((b, i) => (
          <button key={b.id} onClick={() => setActive(i)} aria-label={`Show banner ${i + 1}`} aria-current={active === i || undefined} className="grid h-8 min-w-8 place-items-center">
            <span className={`h-1.5 rounded-full transition-all duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${active === i ? 'w-8 bg-[#e5c66e]' : 'w-2 bg-white/40 hover:bg-white/70'}`} />
          </button>
        ))}
      </div>
      <span className="absolute bottom-5 left-7 hidden text-[9px] uppercase tracking-[.28em] text-white/55 sm:block">Thoughtfully chosen · Made to delight</span>
    </section>
  );
}
