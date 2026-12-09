"use client";
import Link from 'next/link';
import { useState } from 'react';
import { Product, money, productSlug } from '@/lib/store';
import { WishlistHeart } from './WishlistHeart';

export function Stars({ rating }: { rating: number }) {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return <span className="text-[11px] tracking-[1px] text-[#e2c36e]" aria-label={`${rating} stars`}>{'★'.repeat(full)}<span className="text-white/20">{'★'.repeat(5-full)}</span></span>;
}
export function discountPct(p: Product): number | null {
  if (p.oldPrice && p.oldPrice > p.price) return Math.round((1-p.price/p.oldPrice)*100);
  return null;
}

export function ProductCard({ p }: { p: Product }) {
  const pct = discountPct(p);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Link href={`/product/${productSlug(p.name)}/`} className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#d9b85b]/15 bg-[#17171c] transition duration-[500ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-1.5 hover:border-[#d9b85b]/55 hover:shadow-[0_22px_45px_rgba(0,0,0,.42)] focus-visible:border-[#d9b85b]/70">
      <div className="relative aspect-[4/4.7] overflow-hidden bg-[#202027]">
        {!loaded && !failed && <div aria-hidden className="ol-shimmer absolute inset-0" />}
        {failed && (
          <div aria-hidden className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_40%,rgba(113,57,184,.35),transparent_65%),linear-gradient(150deg,#1d1826,#121216)]">
            <span className="font-serif text-4xl text-[#e5c66e]/70">✦</span>
          </div>
        )}
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          decoding="async"
          width={600}
          height={705}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition duration-[600ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.055] ${loaded && !failed ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/5" />
        {pct !== null && <span className="absolute left-3 top-3 rounded-full border border-[#f3df9d]/30 bg-[#e4c66e] px-2.5 py-1 text-[9px] font-bold tracking-wide text-[#211a12]">{pct}% OFF</span>}
        {p.flashSale && <span className="absolute right-3 top-3 rounded-full bg-[#7139b8] px-2.5 py-1 text-[9px] font-bold tracking-wide text-white">FLASH EDIT</span>}
        <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md opacity-90 transition group-hover:bg-black/70"><WishlistHeart productId={p.id} /></div>
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-black/45 px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-[.2em] text-white backdrop-blur-sm transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0">View details ↗</div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <div className="line-clamp-2 min-h-[2.6rem] text-[13px] leading-5 text-neutral-200 transition group-hover:text-[#f0d88b] sm:text-sm">{p.name}</div>
        <div className="mt-auto border-t border-white/[.06] pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-sm font-bold tracking-tight text-[#e5c66e] sm:text-base">{money(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && <span className="text-[10px] text-neutral-400 line-through">{money(p.oldPrice)}</span>}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <Stars rating={p.rating} />
            <span className={`text-[9px] font-medium ${p.stock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{p.stock > 0 ? 'In stock' : 'Sold out'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
