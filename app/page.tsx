'use client';
// Homepage: announcement banner, category sidebar + hero carousel,
// Flash Sale (live countdown), "Just For You" product grid.
// Filters via query params: ?q= (search) and ?cat= (category).

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { HeroCarousel } from '@/components/HeroCarousel';
import { Countdown } from '@/components/Countdown';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES } from '@/components/Header';
import { Reveal } from '@/components/Reveal';
import { TrustStrip } from '@/components/TrustStrip';
import { loadDb } from '@/lib/store';

function HomeInner() {
  const params = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const cat = params.get('cat') || '';
  // Load once per render — picks up admin edits on navigation.
  const [db] = useState(loadDb);
  const [sort, setSort] = useState('featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const applyFilters = (list: typeof db.products) => {
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    const out = list.filter((p) => p.price >= min && p.price <= max);
    switch (sort) {
      case 'price-asc':
        return [...out].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...out].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...out].sort((a, b) => b.rating - a.rating);
      case 'discount': {
        const disc = (p: (typeof out)[number]) =>
          p.oldPrice && p.oldPrice > p.price ? (p.oldPrice - p.price) / p.oldPrice : 0;
        return [...out].sort((a, b) => disc(b) - disc(a));
      }
      default:
        return out;
    }
  };

  const filtered = useMemo(() => {
    const list = db.products.filter((p) => {
      if (cat && p.category !== cat && p.category !== 'All') return false;
      if (q && !(p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(q))
        return false;
      return true;
    });
    return applyFilters(list);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, q, cat, sort, minPrice, maxPrice]);

  const justForYou = useMemo(() => applyFilters(db.products), [db, sort, minPrice, maxPrice]);

  const flash = db.products.filter((p) => p.flashSale);
  const browsing = q || cat;

  const filterBar = (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-ink-card p-3 ring-1 ring-royal/20">
      <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">🔍 Filter:</span>
      <input
        type="number"
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
        placeholder="Min Rs."
        className="h-9 w-28 rounded-md bg-ink-soft px-2 text-sm text-neutral-100 outline-none ring-1 ring-royal/30 placeholder:text-neutral-500 focus:ring-gold"
      />
      <span className="text-neutral-500">–</span>
      <input
        type="number"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        placeholder="Max Rs."
        className="h-9 w-28 rounded-md bg-ink-soft px-2 text-sm text-neutral-100 outline-none ring-1 ring-royal/30 placeholder:text-neutral-500 focus:ring-gold"
      />
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className="h-9 rounded-md bg-ink-soft px-2 text-sm text-neutral-100 outline-none ring-1 ring-royal/30 focus:ring-gold"
        aria-label="Sort products"
      >
        <option value="featured">✨ Featured</option>
        <option value="price-asc">💰 Price: Low → High</option>
        <option value="price-desc">💰 Price: High → Low</option>
        <option value="rating">⭐ Top Rated</option>
        <option value="discount">🏷️ Biggest Discount</option>
      </select>
      {(minPrice || maxPrice || sort !== 'featured') && (
        <button
          onClick={() => { setMinPrice(''); setMaxPrice(''); setSort('featured'); }}
          className="text-xs text-neutral-400 underline hover:text-gold"
        >
          Clear
        </button>
      )}
    </div>
  );

  return (
    <div className="py-4">
      {/* Announcement banner (editable in admin settings) */}
      {db.settings.announcement && (
        <div className="mb-4 rounded-xl bg-gradient-to-r from-gold-dark via-gold to-gold-dark px-4 py-2.5 text-center text-sm font-semibold tracking-wide text-black shadow-[0_10px_30px_rgba(217,184,91,.18)]">
          {db.settings.announcement}
        </div>
      )}

      {/* Sidebar + hero */}
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <aside className="hidden rounded-xl bg-ink-card p-4 ring-1 ring-royal/20 lg:block">
          <div className="mb-3 text-sm font-bold uppercase tracking-wider text-gold">
            Categories
          </div>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="text-neutral-300 hover:text-gold">
                All Products
              </Link>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link
                  href={`/?cat=${encodeURIComponent(c)}`}
                  className={`hover:text-gold ${cat === c ? 'text-gold font-semibold' : 'text-neutral-300'}`}
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-royal/20 pt-4 text-xs text-neutral-400">
            💬 WhatsApp orders welcome
            <br />
            📞 075-1346314
          </div>
        </aside>
        <HeroCarousel />
      </div>

      <TrustStrip />

      {browsing ? (
        /* ── Search / category results ── */
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gold">
            {cat ? `${cat}` : `Results for "${params.get('q')}"`}{' '}
            <span className="text-sm font-normal text-neutral-400">({filtered.length} items)</span>
          </h2>
          {filterBar}
          {filtered.length === 0 ? (
            <p className="text-neutral-400">No products found. Try another search or clear filters.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {filtered.map((p, i) => (
                <Reveal key={p.id} delay={(i % 5) * 60} className="h-full">
                  <ProductCard p={p} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* ── Flash Sale ── */}
          {flash.length > 0 && (
            <Reveal>
            <section className="mt-8 overflow-hidden rounded-xl bg-gradient-to-r from-royal via-[#3b1470] to-ink ring-1 ring-gold/40">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⚡</span>
                  <div>
                    <h2 className="text-xl font-bold text-gold">Flash Sale</h2>
                    <p className="text-[11px] text-neutral-400">Hurry — deals end soon!</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">Ends in</span>
                  <Countdown endISO={db.settings.flashSaleEnd} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 px-4 pb-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
                {flash.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 5) * 60} className="h-full">
                    <ProductCard p={p} />
                  </Reveal>
                ))}
              </div>
            </section>
            </Reveal>
          )}

          {/* ── Just For You (Daraz signature grid) ── */}
          <Reveal>
          <section className="mt-10">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">Chosen for you</p>
            <h2 className="mb-4 font-serif text-2xl font-semibold text-gold">Just For You</h2>
            {filterBar}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {justForYou.map((p, i) => (
                <Reveal key={p.id} delay={(i % 5) * 60} className="h-full">
                  <ProductCard p={p} />
                </Reveal>
              ))}
            </div>
          </section>
          </Reveal>
        </>
      )}
    </div>
  );
}

export default function Home() {
  // Suspense boundary required for useSearchParams with static export
  return (
    <Suspense fallback={<div className="py-10 text-center text-neutral-600">Loading…</div>}>
      <HomeInner />
    </Suspense>
  );
}
