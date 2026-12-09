'use client';
// Homepage showcase sections (v4): category tiles, best-sellers rail,
// promo band, why-shop, brand story + WhatsApp CTA.
// Motion: Premium personality — one ease, 450/600ms, 60ms stagger, restraint.
import Link from 'next/link';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { SHOP_CITY, SHOP_PHONE, SHOP_WHATSAPP, money, type Db } from '@/lib/store';

const EASE = '[transition-timing-function:cubic-bezier(0.4,0,0.2,1)]';

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">{kicker}</p>
      <h2 className="font-serif text-2xl font-semibold text-[#f0d88b] sm:text-3xl">{title}</h2>
      {sub && <p className="mt-1 text-sm text-neutral-400">{sub}</p>}
    </div>
  );
}

export function CategoryTiles({ db }: { db: Db }) {
  const cats = new Map<string, { count: number; image: string }>();
  for (const p of db.products) {
    if (!p.category || p.category === 'All') continue;
    const cur = cats.get(p.category);
    if (!cur) cats.set(p.category, { count: 1, image: p.image });
    else {
      cur.count += 1;
      if (cur.image.includes('placeholder') && !p.image.includes('placeholder')) cur.image = p.image;
    }
  }
  const tiles = [...cats.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 6);
  if (tiles.length < 2) return null;
  return (
    <Reveal>
      <section className="mt-10" aria-label="Shop by category">
        <SectionHead kicker="Collections" title="Shop by Category" sub="Tap a collection to explore it." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {tiles.map(([name, info], i) => (
            <Reveal key={name} delay={(i % 6) * 60} className="h-full">
              <Link
                href={`/?cat=${encodeURIComponent(name)}`}
                className={`group relative block h-full overflow-hidden rounded-2xl border border-[#d9b85b]/15 bg-[#17171c] transition duration-[500ms] ${EASE} hover:-translate-y-1 hover:border-[#d9b85b]/55 hover:shadow-[0_20px_42px_rgba(0,0,0,.42)] focus-visible:border-[#d9b85b]/70`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#202027]">
                  <img
                    src={info.image}
                    alt={`${name} collection`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/products/placeholder.svg'; }}
                    className={`h-full w-full object-cover transition duration-[600ms] ${EASE} group-hover:scale-[1.06]`}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <div className="font-serif text-lg font-semibold leading-tight text-[#f6ecd2]">{name}</div>
                  <div className="mt-0.5 text-[11px] tracking-wide text-neutral-300">
                    {info.count} {info.count === 1 ? 'piece' : 'pieces'} <span aria-hidden className="text-[#e5c66e]">→</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}

export function BestSellers({ db }: { db: Db }) {
  const picks = [...db.products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || b.rating - a.rating)
    .slice(0, 10);
  if (picks.length < 4) return null;
  return (
    <Reveal>
      <section className="mt-12" aria-label="Best sellers">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionHead kicker="Loved most" title="Best Sellers" sub="Our featured, highest-rated pieces." />
          <Link href="/?cat=Gifts" className="mb-5 min-h-[40px] text-sm font-semibold text-[#e5c66e] hover:underline">
            View all gifts →
          </Link>
        </div>
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {picks.map((p, i) => (
            <div key={p.id} className="w-[168px] shrink-0 snap-start sm:w-[208px]">
              <Reveal delay={(i % 5) * 60} className="h-full">
                <ProductCard p={p} />
              </Reveal>
            </div>
          ))}
        </div>
      </section>
    </Reveal>
  );
}

export function PromoBand({ db }: { db: Db }) {
  const promos = (db.promos || []).slice(0, 2);
  if (!promos.length) return null;
  return (
    <Reveal>
      <section className="mt-12" aria-label="Special offers">
        <SectionHead kicker="Limited time" title="Special Offers" />
        <div className="grid gap-3 sm:grid-cols-2">
          {promos.map((p, i) => (
            <Reveal key={p.id} delay={i * 60} className="h-full">
              <Link
                href="/promo/"
                className={`group relative flex h-full min-h-[150px] overflow-hidden rounded-2xl border border-[#d9b85b]/20 bg-gradient-to-br from-[#241536] via-[#17121f] to-[#121216] transition duration-[500ms] ${EASE} hover:border-[#d9b85b]/55 hover:shadow-[0_20px_42px_rgba(0,0,0,.42)]`}
              >
                <div className="relative z-10 flex flex-1 flex-col justify-center p-5 sm:p-6">
                  {p.offer && (
                    <span className="mb-2 w-fit rounded-full bg-[#e4c66e] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#211a12]">{p.offer}</span>
                  )}
                  <h3 className="font-serif text-lg font-semibold leading-snug text-[#f6ecd2] sm:text-xl">{p.title}</h3>
                  {p.price > 0 && (
                    <p className="mt-2 text-sm">
                      <span className="font-bold text-[#e5c66e]">{money(p.price)}</span>
                      {p.oldPrice && p.oldPrice > p.price && (
                        <span className="ml-2 text-neutral-400 line-through">{money(p.oldPrice)}</span>
                      )}
                    </p>
                  )}
                  <span className="mt-3 text-xs font-semibold uppercase tracking-[.18em] text-[#e5c66e]">See offer →</span>
                </div>
                {p.image && (
                  <div className="relative hidden w-36 shrink-0 overflow-hidden sm:block">
                    <img
                      src={p.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/products/placeholder.svg'; }}
                      className={`h-full w-full object-cover transition duration-[600ms] ${EASE} group-hover:scale-[1.06]`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#17121f] to-transparent" />
                  </div>
                )}
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}

const WHY = [
  { icon: '✦', title: 'Handpicked, gift-ready', text: 'Every piece is chosen to be given — beautiful wrapping and a personal touch on request.' },
  { icon: '◈', title: 'Honest prices, COD', text: 'Cash on Delivery islandwide. You pay when your order is in your hands — no card needed.' },
  { icon: '✆', title: 'Real people on WhatsApp', text: `Message us on ${SHOP_PHONE} for custom hampers, photo gifts and order help, daily 9 AM – 9 PM.` },
  { icon: '↺', title: '7-day easy returns', text: 'Something not right? Return it within 7 days for a refund or exchange, no fuss.' },
];

export function WhyShop() {
  return (
    <Reveal>
      <section className="mt-12" aria-label="Why shop with ONE LOVE">
        <SectionHead kicker="The ONE LOVE promise" title="Why Shop With Us" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={(i % 4) * 60} className="h-full">
              <div className="h-full rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-5">
                <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-[#d9b85b]/30 bg-[#d9b85b]/[0.07] text-lg text-[#e5c66e]">{w.icon}</span>
                <h3 className="mt-3 font-serif text-base font-semibold text-[#f6ecd2]">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-neutral-400">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}

export function BrandStoryCta() {
  const wa = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent('Hi ONE LOVE! I need help choosing a gift.')}`;
  return (
    <Reveal>
      <section className="relative mt-12 overflow-hidden rounded-3xl border border-[#d9b85b]/20 bg-[radial-gradient(ellipse_at_20%_0%,rgba(113,57,184,.28),transparent_55%),linear-gradient(140deg,#1a1424,#121216_60%)] px-5 py-10 sm:px-10" aria-label="About ONE LOVE">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#d9b85b]/15" />
        <div aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 rounded-full border border-[#d9b85b]/10" />
        <div className="relative max-w-2xl">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">From {SHOP_CITY}, with love</p>
          <h2 className="font-serif text-3xl font-semibold leading-tight text-[#f6ecd2] sm:text-4xl">
            One gift. One moment.<br />One love.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-300 sm:text-base sm:leading-7">
            ONE LOVE began in {SHOP_CITY} with a simple idea — the right gift, beautifully presented,
            says what words cannot. From memory jars and rose bouquets to custom hampers and cakes,
            we craft each order by hand and deliver it anywhere in Sri Lanka.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[48px] items-center rounded-full bg-[#25D366] px-6 text-sm font-bold text-[#0b2e1a] transition duration-[450ms] ${EASE} hover:brightness-110`}
            >
              Chat on WhatsApp
            </a>
            <Link
              href="/?cat=Gifts"
              className={`inline-flex min-h-[48px] items-center rounded-full border border-[#d9b85b]/50 px-6 text-sm font-semibold text-[#f0d88b] transition duration-[450ms] ${EASE} hover:bg-[#d9b85b]/10`}
            >
              Explore the collection
            </Link>
          </div>
          <p className="mt-4 text-xs text-neutral-400">Custom orders &amp; gift advice: {SHOP_PHONE} · Open daily 9:00 AM – 9:00 PM</p>
        </div>
      </section>
    </Reveal>
  );
}
