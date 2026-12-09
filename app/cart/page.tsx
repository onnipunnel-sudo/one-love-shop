'use client';
// Cart page: line items with qty steppers, remove, subtotal,
// coupon input (validated against admin coupons), checkout button.

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { validateCoupon } from '@/lib/coupon';
import { deliveryFeeFor, loadDb, money, productSlug } from '@/lib/store';
import { FreeDeliveryBar, TrustBadges } from '@/components/FreeDeliveryBar';

export default function CartPage() {
  const { lines, setQty, remove, subtotal } = useCart();
  const [db] = useState(loadDb);
  const [code, setCode] = useState('');
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [msg, setMsg] = useState('');

  const products = new Map(db.products.map((p) => [p.id, p]));

  const applyCoupon = () => {
    const r = validateCoupon(db, code, subtotal);
    setMsg(r.message);
    if (r.ok && r.coupon) {
      setCouponCode(r.coupon.code);
      setCouponDiscount(r.discount);
    } else {
      setCouponCode(null);
      setCouponDiscount(0);
    }
  };

  const deliveryFee = deliveryFeeFor(Math.max(0, subtotal - couponDiscount));
  const total = Math.max(0, subtotal - couponDiscount + deliveryFee);

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div aria-hidden className="font-serif text-5xl text-[#e5c66e]/70">✦</div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#f6ecd2]">Your bag is empty</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-400">Beautiful gifts are waiting — start with our best sellers and flash-sale pieces.</p>
        <Link href="/" className="mt-6 inline-flex min-h-[52px] items-center rounded-full bg-gradient-to-r from-[#e4c66e] to-[#c9a24a] px-7 font-bold text-black hover:brightness-110">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="py-6">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">Almost yours</p>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-[#f0d88b]">Shopping Bag</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {lines.map((l) => {
            const p = products.get(l.productId);
            if (!p) return null;
            return (
              <div
                key={l.productId}
                className="flex gap-4 rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-3.5"
              >
                <Link href={`/product/${productSlug(p.name)}/`} className="shrink-0">
                  <img src={p.image} alt={p.name} width={96} height={96} loading="lazy" decoding="async" onError={(e) => { (e.target as HTMLImageElement).src = '/products/placeholder.svg'; }} className="h-24 w-24 rounded-xl object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link href={`/product/${productSlug(p.name)}/`} className="text-sm text-neutral-200 hover:text-gold">
                    {p.name}
                  </Link>
                  <div className="mt-1 text-sm font-bold text-gold">{money(p.price)}</div>
                  <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2">
                    <div className="flex items-center rounded-full border border-white/15">
                      <button
                        onClick={() => setQty(l.productId, l.qty - 1)}
                        className="grid h-10 w-10 place-items-center text-lg hover:text-[#f0d88b]"
                        aria-label={`Decrease quantity of ${p.name}`}
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm tabular-nums">{l.qty}</span>
                      <button
                        onClick={() => setQty(l.productId, l.qty + 1)}
                        className="grid h-10 w-10 place-items-center text-lg hover:text-[#f0d88b]"
                        aria-label={`Increase quantity of ${p.name}`}
                      >
                        +
                      </button>
                    </div>
                    <span className="ml-auto text-sm font-bold text-[#e5c66e]">{money(p.price * l.qty)}</span>
                    <button
                      onClick={() => remove(l.productId)}
                      aria-label={`Remove ${p.name} from bag`}
                      className="min-h-[40px] px-2 text-xs font-semibold text-neutral-400 underline-offset-4 hover:text-rose-300 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="h-fit rounded-3xl border border-[#d9b85b]/15 bg-gradient-to-b from-[#17171d] to-[#111115] p-5 lg:sticky lg:top-36">
          <div className="mb-4 text-sm font-bold uppercase tracking-[.18em] text-[#e5c66e]">Order Summary</div>
          <FreeDeliveryBar amount={Math.max(0, subtotal - couponDiscount)} />
          <div className="mt-4 flex justify-between text-sm text-neutral-300">
            <span>Subtotal</span>
            <span className="tabular-nums">{money(subtotal)}</span>
          </div>

          {/* Coupon input */}
          <div className="mt-4">
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="h-10 w-full rounded-md bg-ink-card px-3 text-sm uppercase outline-none ring-1 ring-royal/20 placeholder:normal-case placeholder:text-neutral-500 focus:ring-gold"
              />
              <button
                onClick={applyCoupon}
                className="shrink-0 rounded-md bg-gold px-4 text-sm font-bold text-black hover:bg-gold-dark"
              >
                Apply
              </button>
            </div>
            {msg && (
              <div
                className={`mt-2 text-xs ${couponCode ? 'text-green-400' : 'text-red-400'}`}
              >
                {msg}
              </div>
            )}
          </div>

          {couponDiscount > 0 && (
            <div className="mt-3 flex justify-between text-sm text-green-400">
              <span>Coupon ({couponCode})</span>
              <span className="tabular-nums">− {money(couponDiscount)}</span>
            </div>
          )}
          <div className="mt-3 flex justify-between text-sm text-neutral-300">
            <span>Delivery</span>
            <span className="tabular-nums">{deliveryFee > 0 ? money(deliveryFee) : <b className="text-emerald-300">FREE</b>}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-white/[0.08] pt-3 text-base font-bold">
            <span>Total</span>
            <span className="tabular-nums text-[#e5c66e]">{money(total)}</span>
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">Cash on Delivery available at checkout.</p>
          <Link
            href={`/checkout${couponCode ? `?coupon=${encodeURIComponent(couponCode)}` : ''}`}
            className="mt-5 flex min-h-[52px] items-center justify-center rounded-full bg-gradient-to-r from-[#e4c66e] to-[#c9a24a] text-center font-bold text-black transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:brightness-110"
          >
            Proceed to Checkout
          </Link>
          <div className="mt-4"><TrustBadges /></div>
          <Link href="/" className="mt-4 flex min-h-[40px] items-center justify-center text-sm font-semibold text-neutral-300 hover:text-[#f0d88b]">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
