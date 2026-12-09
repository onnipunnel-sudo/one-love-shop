"use client";
// Trust / benefits strip — only claims already made elsewhere on the site:
// free islandwide delivery over Rs. 5,000 (header/checkout), COD (checkout),
// WhatsApp orders (sidebar/footer), 7-day returns (product page).
import Link from 'next/link';
import { SHOP_PHONE, SHOP_WHATSAPP } from '@/lib/store';
import { Reveal } from './Reveal';

const ITEMS = [
  {
    icon: '✦',
    title: 'Islandwide Delivery',
    sub: 'Free on orders over Rs. 5,000',
    href: '/track',
  },
  {
    icon: '◈',
    title: 'Cash on Delivery',
    sub: 'Pay when your order arrives',
    href: '/checkout',
  },
  {
    icon: '✆',
    title: 'WhatsApp Orders',
    sub: SHOP_PHONE,
    href: `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent('Hi ONE LOVE! I would like to place an order.')}`,
    external: true,
  },
  {
    icon: '↺',
    title: '7-Day Returns',
    sub: 'Easy returns & refunds',
    href: '/returns/',
  },
];

export function TrustStrip() {
  return (
    <section aria-label="Why shop with ONE LOVE" className="mt-6">
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#d9b85b]/15 bg-gradient-to-br from-[#17141d] via-[#121216] to-[#14101d] lg:grid-cols-4">
        {ITEMS.map((it, i) => {
          const inner = (
            <>
              <span
                aria-hidden
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#d9b85b]/30 bg-[#d9b85b]/[0.07] text-base sm:h-11 sm:w-11 sm:text-lg text-[#e5c66e] transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:border-[#d9b85b]/60 group-hover:bg-[#d9b85b]/[0.14]"
              >
                {it.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold leading-4 tracking-wide text-neutral-100 sm:text-sm sm:leading-5">
                  {it.title}
                </span>
                <span className="mt-0.5 block text-[11px] leading-4 text-neutral-400 sm:text-xs">
                  {it.sub}
                </span>
              </span>
            </>
          );
          const cls =
            'group flex min-h-[76px] items-center gap-2.5 px-3 py-4 sm:gap-3 sm:px-5 transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-white/[0.03] ' +
            (i % 2 === 1 ? 'border-l border-white/[0.06] ' : '') +
            (i >= 2 ? 'border-t border-white/[0.06] lg:border-t-0 ' : '') +
            (i > 0 ? 'lg:border-l lg:border-white/[0.06]' : '');
          return (
            <Reveal key={it.title} delay={i * 60} className="h-full">
              {it.external ? (
                <a href={it.href} target="_blank" rel="noopener noreferrer" className={`${cls} h-full`}>
                  {inner}
                </a>
              ) : (
                <Link href={it.href} className={`${cls} h-full`}>
                  {inner}
                </Link>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
