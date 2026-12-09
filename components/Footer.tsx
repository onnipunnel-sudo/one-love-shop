// Site footer with shop info.

import Link from 'next/link';
import { SHOP_CITY, SHOP_EMAIL, SHOP_PHONE } from '@/lib/store';

export function Footer() {
  return (
    <footer className="relative mt-16 border-t border-[#d9b85b]/20 bg-ink-soft">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d9b85b]/60 to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-12 sm:grid-cols-3 lg:pb-12">
        <div>
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="ONE LOVE" className="h-12 w-12 rounded-full ring-2 ring-gold" />
            <div>
              <div className="font-serif text-xl text-gold">ONE LOVE</div>
              <div className="text-xs text-neutral-400">{SHOP_CITY}, Sri Lanka</div>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-neutral-400">
            Your luxury gift & lifestyle store — quality products, honest prices, delivered to your
            doorstep.
          </p>
        </div>
        <div>
          <div className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-gold">Contact</div>
          <div className="text-sm text-neutral-400">📞 / WhatsApp: {SHOP_PHONE}</div>
          <div className="text-sm text-neutral-400">
            ✉️{' '}
            <a href={`mailto:${SHOP_EMAIL}`} className="text-royal-light hover:underline">
              {SHOP_EMAIL}
            </a>
          </div>
          <div className="text-sm text-neutral-400">📍 {SHOP_CITY}, Sri Lanka</div>
          <div className="mt-2 text-sm text-neutral-400">🕘 Open daily 9:00 AM – 9:00 PM</div>
        </div>
        <div>
          <div className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-gold">Customer Care</div>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><Link href="/track" className="inline-flex min-h-[36px] items-center transition duration-[350ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:translate-x-0.5 hover:text-gold">Help &amp; Order Tracking</Link></li>
            <li><Link href="/track" className="inline-flex min-h-[36px] items-center transition duration-[350ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:translate-x-0.5 hover:text-gold">📦 Track Your Order</Link></li>
            <li><Link href="/returns/" className="inline-flex min-h-[36px] items-center transition duration-[350ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:translate-x-0.5 hover:text-gold">Returns & Refunds</Link></li>
            <li><Link href="/promo/" className="inline-flex min-h-[36px] items-center transition duration-[350ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:translate-x-0.5 hover:text-gold">Special Offers</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/[0.06] px-4 py-5 pb-24 text-center text-xs tracking-wide text-neutral-400 lg:pb-5">
        © {new Date().getFullYear()} ONE LOVE · {SHOP_CITY} · All rights reserved.
      </div>
    </footer>
  );
}
