'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Db, Promo, loadDb, money } from '@/lib/store';
import { useMediaUrl } from '@/lib/useMediaUrl';

function PromoCard({ p }: { p: Promo }) {
  const videoUrl = useMediaUrl(p.video);
  const pct = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const hasMedia = !!videoUrl || !!p.image;
  return (
    <article className="overflow-hidden rounded-3xl border border-[#d9b85b]/15 bg-gradient-to-b from-[#17171d] to-[#111115]">
      {hasMedia && (
        <div className="relative">
          {videoUrl ? (
            <video src={videoUrl} poster={p.image || undefined} controls playsInline className="aspect-[4/3] w-full object-cover" />
          ) : (
            <img src={p.image} alt={p.title || 'Promo'} className="aspect-[4/3] w-full object-cover" loading="lazy" decoding="async" onError={(e) => { (e.target as HTMLImageElement).src = '/products/placeholder.svg'; }} />
          )}
          {p.offer && (
            <span className="absolute left-3 top-3 rounded bg-gold px-2 py-1 text-xs font-bold text-black">
              {p.offer}
            </span>
          )}
        </div>
      )}
      <div className="p-4">
        {p.title ? <h2 className="font-serif text-lg font-semibold text-[#f6ecd2]">{p.title}</h2> : null}
        {p.price > 0 && (
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#e5c66e]">{money(p.price)}</span>
            {p.oldPrice ? (
              <span className="text-sm text-neutral-500 line-through">{money(p.oldPrice)}</span>
            ) : null}
            {pct > 0 && <span className="rounded-full bg-[#e4c66e] px-2 py-0.5 text-[11px] font-bold text-[#211a12]">−{pct}%</span>}
          </div>
        )}
        {p.description && <p className="mt-2 text-sm leading-6 text-neutral-400">{p.description}</p>}
        <div className="mt-3 text-xs text-neutral-500">
          Posted {new Date(p.date).toLocaleDateString('en-LK')}
        </div>
      </div>
    </article>
  );
}

export default function PromoPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  useEffect(() => {
    const db: Db = loadDb();
    setPromos([...(db.promos || [])].sort((a, b) => b.date.localeCompare(a.date)));
  }, []);

  return (
    <div className="py-6">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">Limited time</p>
      <h1 className="font-serif text-3xl font-semibold text-[#f0d88b]">Special Offers</h1>
      <p className="mt-1 text-sm text-neutral-400">Hand-picked deals from ONE LOVE — while stock lasts.</p>
      {promos.length === 0 && (
        <p className="mt-8 rounded-3xl border border-white/[0.07] bg-[#141118] px-5 py-10 text-center text-sm text-neutral-400">No offers right now — check back soon, or browse the flash sale on the homepage.</p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {promos.map((p) => (
          <PromoCard key={p.id} p={p} />
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link href="/" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#e5c66e] hover:underline">
          ← Back to shop
        </Link>
      </div>
    </div>
  );
}
