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
import { BestSellers, BrandStoryCta, CategoryTiles, PromoBand, WhyShop } from '@/components/HomeSections';
import { SHOP_WHATSAPP } from '@/lib/store';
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
      if (cat && p.category.trim().toLowerCase() !== cat.trim().toLowerCase()) return false;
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

  const pricePresets: [string, string, string][] = [
    ['Under Rs. 2,000', '', '2000'],
    ['Rs. 2,000 – 5,000', '2000', '5000'],
    ['Over Rs. 5,000', '5000', ''],
  ];
  const filterBar = (
    <div className="mb-5 rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[.18em] text-neutral-400">Refine</span>
        {pricePresets.map(([label, lo, hi]) => {
          const active = minPrice === lo && maxPrice === hi && (lo !== '' || hi !== '');
          return (
            <button
              key={label}
              onClick={() => { setMinPrice(active ? '' : lo); setMaxPrice(active ? '' : hi); }}
              aria-pressed={active}
              className={`min-h-[40px] rounded-full border px-3.5 text-xs font-semibold transition duration-[350ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${active ? 'border-[#d9b85b] bg-[#d9b85b] text-black' : 'border-white/15 text-neutral-300 hover:border-[#d9b85b]/60 hover:text-[#f0d88b]'}`}
            >
              {label}
            </button>
          );
        })}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="ol-min">Minimum price</label>
          <input id="ol-min" type="number" inputMode="numeric" min={0} value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)} placeholder="Min Rs."
            className="h-10 w-24 rounded-full bg-[#17171c] px-3 text-sm text-neutral-100 outline-none ring-1 ring-white/10 placeholder:text-neutral-500 focus:ring-[#d9b85b]" />
          <span aria-hidden className="text-neutral-500">–</span>
          <label className="sr-only" htmlFor="ol-max">Maximum price</label>
          <input id="ol-max" type="number" inputMode="numeric" min={0} value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max Rs."
            className="h-10 w-24 rounded-full bg-[#17171c] px-3 text-sm text-neutral-100 outline-none ring-1 ring-white/10 placeholder:text-neutral-500 focus:ring-[#d9b85b]" />
          <label className="sr-only" htmlFor="ol-sort">Sort products</label>
          <select id="ol-sort" value={sort} onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-full bg-[#17171c] px-3 text-sm text-neutral-100 outline-none ring-1 ring-white/10 focus:ring-[#d9b85b]">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
          {(minPrice || maxPrice || sort !== 'featured') && (
            <button onClick={() => { setMinPrice(''); setMaxPrice(''); setSort('featured'); }}
              className="min-h-[40px] px-2 text-xs font-semibold text-neutral-300 underline underline-offset-4 hover:text-[#f0d88b]">
              Clear all
            </button>
          )}
        </div>
      </div>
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
      <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-3 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link href="/" aria-current={!cat ? 'page' : undefined} className={`flex min-h-[44px] shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${!cat ? 'border-[#d9b85b] bg-[#d9b85b] text-black' : 'border-white/15 text-neutral-200'}`}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/?cat=${encodeURIComponent(c)}`} aria-current={cat === c ? 'page' : undefined}
            className={`flex min-h-[44px] shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${cat === c ? 'border-[#d9b85b] bg-[#d9b85b] text-black' : 'border-white/15 text-neutral-200'}`}>{c}</Link>
        ))}
      </nav>
      {!browsing && <CategoryTiles db={db} />}
      {!browsing && <BestSellers db={db} />}

      {browsing ? (
        /* ── Search / category results ── */
        <section className="mt-8">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">{cat ? 'Collection' : 'Search'}</p>
          <h2 className="mb-4 font-serif text-2xl font-semibold text-[#f0d88b] sm:text-3xl">
            {cat ? cat : `Results for "${params.get('q')}"`}{' '}
            <span aria-live="polite" className="align-middle text-sm font-normal tracking-wide text-neutral-400">
              {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
            </span>
          </h2>
          {filterBar}
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] px-5 py-12 text-center">
              <div aria-hidden className="font-serif text-4xl text-[#e5c66e]/70">✦</div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#f6ecd2]">Nothing matches — yet</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-neutral-400">
                Try a different search or price range, or message us — we often craft custom pieces that never reach the shelf.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/" className="inline-flex min-h-[44px] items-center rounded-full bg-[#d9b85b] px-5 text-sm font-bold text-black hover:brightness-110">Browse everything</Link>
                <a href={`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent('Hi ONE LOVE! I am looking for something special.')}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-[#d9b85b]/50 px-5 text-sm font-semibold text-[#f0d88b] hover:bg-[#d9b85b]/10">Ask on WhatsApp</a>
              </div>
            </div>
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
            <h2 className="mb-4 font-serif text-2xl font-semibold text-[#f0d88b] sm:text-3xl">Just For You <span className="align-middle text-sm font-normal tracking-wide text-neutral-400">{justForYou.length} pieces</span></h2>
            {filterBar}
            {justForYou.length === 0 ? (
              <p className="rounded-2xl border border-white/[0.07] bg-[#141118] px-5 py-8 text-center text-sm text-neutral-400">No pieces in this price range. <button onClick={() => { setMinPrice(''); setMaxPrice(''); }} className="font-semibold text-[#e5c66e] underline underline-offset-4">Clear price filter</button></p>
            ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {justForYou.map((p, i) => (
                <Reveal key={p.id} delay={(i % 5) * 60} className="h-full">
                  <ProductCard p={p} />
                </Reveal>
              ))}
            </div>
            )}
          </section>
          </Reveal>
          <PromoBand db={db} />
          <WhyShop />
          <BrandStoryCta />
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
