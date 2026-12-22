'use client';
// Client-side add-to-cart + quantity picker for the static product page.

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { money } from '@/lib/store';

export function AddToCart({ productId, stock }: { productId: string; stock: number }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const doAdd = () => {
    add(productId, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      <div className="mt-6 flex items-center gap-3">
        <span className="text-sm text-neutral-400">Quantity</span>
        <div className="flex items-center rounded-full border border-white/15">
          <button
            onClick={() => setQty((v) => Math.max(1, v - 1))}
            className="grid h-11 w-11 place-items-center text-lg hover:text-[#f0d88b]"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <label className="sr-only" htmlFor="ol-qty">Quantity</label>
          <input id="ol-qty" type="number" inputMode="numeric" min={1} max={stock || 99} value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(stock || 99, Number(e.target.value) || 1)))}
            className="h-11 w-14 bg-transparent text-center tabular-nums outline-none" />
          <button
            onClick={() => setQty((v) => Math.min(stock || 99, v + 1))}
            className="grid h-11 w-11 place-items-center text-lg hover:text-[#f0d88b]"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">{added ? `${qty} added to cart` : ''}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={doAdd}
          disabled={stock <= 0}
          className="min-h-[52px] flex-1 rounded-full border border-[#d9b85b]/60 px-6 font-semibold text-[#f0d88b] transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:bg-[#d9b85b]/10 disabled:opacity-40"
        >
          {added ? '✓ Added to cart' : 'Add to Cart'}
        </button>
        <Link
          href="/checkout"
          onClick={doAdd}
          className={`flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-gradient-to-r from-[#e4c66e] to-[#c9a24a] px-6 text-center font-bold text-black transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:brightness-110 ${
            stock <= 0 ? 'pointer-events-none opacity-40' : ''
          }`}
        >
          Buy Now
        </Link>
      </div>
    </>
  );
}


/** Mobile sticky buy bar — price + Add/Buy always in reach. Sits above the bottom dock. */
export function StickyBuyBar({ productId, name, price, stock }: { productId: string; name: string; price: number; stock: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const doAdd = () => { add(productId, 1); setAdded(true); setTimeout(() => setAdded(false), 2000); };
  return (
    <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[#d9b85b]/20 bg-[#0d0d10]/[0.97] px-4 py-2.5 backdrop-blur-xl lg:hidden" style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}>
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="line-clamp-1 text-xs text-neutral-300">{name}</div>
          <div className="text-base font-bold text-[#e5c66e]">{money(price)}</div>
        </div>
        <button onClick={doAdd} disabled={stock <= 0}
          className="min-h-[48px] shrink-0 rounded-full border border-[#d9b85b]/60 px-4 text-sm font-semibold text-[#f0d88b] disabled:opacity-40">
          {added ? '✓ Added' : 'Add to Cart'}
        </button>
        <Link href="/checkout" onClick={doAdd} aria-disabled={stock <= 0}
          className={`flex min-h-[48px] shrink-0 items-center rounded-full bg-gradient-to-r from-[#e4c66e] to-[#c9a24a] px-5 text-sm font-bold text-black ${stock <= 0 ? 'pointer-events-none opacity-40' : ''}`}>
          Buy Now
        </Link>
      </div>
    </div>
  );
}
