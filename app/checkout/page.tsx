'use client';
// Checkout: customer details, payment method (COD + admin-added methods),
// order summary, Place Order → saved to localStorage + WhatsApp order button.

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useCart } from '@/lib/cart';
import { validateCoupon } from '@/lib/coupon';
import { Order, SHOP_WHATSAPP, deliveryEstimate, deliveryFeeFor, loadDb, money, saveDb, uid } from '@/lib/store';
import { FreeDeliveryBar, TrustBadges } from '@/components/FreeDeliveryBar';
import { pushOrderToCloud } from '@/lib/cloud';

// Builds the wa.me link that sends the full order to the shop's WhatsApp.
function waUrlFor(o: Order): string {
  const text = encodeURIComponent(
    `*NEW ORDER — ONE LOVE* 🛍️\nOrder: ${o.id}\nName: ${o.customer}\nPhone: ${o.phone}\n` +
      (o.whatsapp ? `WhatsApp: ${o.whatsapp}\n` : '') +
      `Address: ${o.address}${o.city ? ', ' + o.city : ''}\n\n` +
      o.items.map((i) => `• ${i.name} × ${i.qty} — ${money(i.price * i.qty)}`).join('\n') +
      `\n\nSubtotal: ${money(o.subtotal)}` +
      (o.discount ? `\nDiscount: − ${money(o.discount)}` : '') +
      (o.deliveryFee ? `\nDelivery: ${money(o.deliveryFee)}` : '\nDelivery: FREE') +
      (o.giftWrapFee ? `\nGift wrap: ${money(o.giftWrapFee)}` : '') +
      (o.giftMessage ? `\nGift message: ${o.giftMessage}` : '') +
      `\n*Total: ${money(o.total)}*\nPayment: ${o.paymentMethod}`,
  );
  return `https://wa.me/${SHOP_WHATSAPP}?text=${text}`;
}

function CheckoutInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { lines, subtotal, clear } = useCart();
  const [db, setDb] = useState(loadDb);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [payId, setPayId] = useState('cod');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [placed, setPlaced] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  const products = useMemo(() => new Map(db.products.map((p) => [p.id, p])), [db]);

  const couponCode = params.get('coupon') || '';
  const couponRes = couponCode ? validateCoupon(db, couponCode, subtotal) : null;
  const discount = couponRes?.ok ? couponRes.discount : 0;
  const GIFT_WRAP_FEE = 250;
  const giftWrapFee = giftWrap ? GIFT_WRAP_FEE : 0;
  const deliveryFee = deliveryFeeFor(subtotal - discount);
  const total = Math.max(0, subtotal - discount + deliveryFee + giftWrapFee);

  const placeOrder = () => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Please enter your full name.';
    const digits = phone.replace(/[^0-9]/g, '');
    if (!/^(0\d{9}|94\d{9})$/.test(digits)) errs.phone = 'Enter a valid Sri Lanka number, e.g. 075 123 4567.';
    if (whatsapp.trim() && !/^(0\d{9}|94\d{9})$/.test(whatsapp.replace(/[^0-9]/g, '')))
      errs.whatsapp = 'Enter a valid WhatsApp number, or leave it empty.';
    if (address.trim().length < 8) errs.address = 'Please enter your full delivery address.';
    if (!city.trim()) errs.city = 'Please enter your city.';
    setFieldErr(errs);
    if (Object.keys(errs).length) {
      setError('Please check the highlighted fields.');
      const first = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
      return;
    }
    if (lines.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    setError('');
    const order: Order = {
      id: uid('ORD'),
      customer: name.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || undefined,
      address: address.trim(),
      city: city.trim(),
      items: lines.map((l) => {
        const p = products.get(l.productId);
        return { productId: l.productId, name: p?.name ?? l.productId, price: p?.price ?? 0, qty: l.qty };
      }),
      subtotal,
      discount,
      deliveryFee,
      giftWrapFee,
      giftMessage: giftWrap && giftMessage.trim() ? giftMessage.trim() : undefined,
      total,
      paymentMethod: db.paymentMethods.find((m) => m.id === payId)?.name ?? payId,
      coupon: couponRes?.ok ? couponCode : undefined,
      status: 'pending',
      date: new Date().toISOString(),
    };
    const next = { ...db, orders: [order, ...db.orders] };
    saveDb(next);
    // Cloud order append (fire-and-forget; local + WhatsApp still work offline)
    pushOrderToCloud(order).catch(() => {});
    setDb(next);
    clear();
    setPlaced(order);
    // 🔔 Push notification to admin's phone via ntfy (fire-and-forget).
    // Only order ID + total are sent — no customer personal details.
    try {
      const topic = (next.settings.ntfyTopic || '').trim();
      if (topic) {
        fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
          method: 'POST',
          headers: { Title: '🔔 New ONE LOVE Order!' },
          body: `Order ${order.id} — ${order.items.reduce((s, i) => s + i.qty, 0)} item(s), total ${money(order.total)}. Check WhatsApp for details.`,
        }).catch(() => {});
      }
    } catch {
      /* notification is best-effort */
    }
    // 📧 Email the full order details to the admin (fire-and-forget).
    try {
      fetch('/api/order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      }).catch(() => {});
    } catch {
      /* email is best-effort */
    }
  };

  if (placed) {
    return <OrderSuccess order={placed} />;
  }

  if (lines.length === 0) {
    return (
      <div className="py-16 text-center text-neutral-400">
        Your cart is empty.{' '}
        <button onClick={() => router.push('/')} className="text-gold underline">
          Shop now
        </button>
      </div>
    );
  }

  const inputCls =
    'h-12 w-full rounded-2xl bg-[#17171c] px-3.5 text-sm text-neutral-100 outline-none ring-1 ring-white/10 placeholder:text-neutral-500 focus:ring-[#d9b85b] aria-[invalid=true]:ring-rose-400/70';

  return (
    <div className="py-6">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">Secure checkout</p>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-[#f0d88b]">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Customer details */}
          <section className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-5">
            <div className="mb-4 text-sm font-bold uppercase tracking-wider text-gold">
              Delivery Details
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="co-name" className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-300">Full name *</label>
                <input id="co-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Fathima Rizwan" aria-invalid={!!fieldErr.name} aria-describedby={fieldErr.name ? 'co-name-err' : undefined} className={inputCls} />
                {fieldErr.name && <p id="co-name-err" className="mt-1.5 text-xs text-rose-300">{fieldErr.name}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-phone" className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-300">Phone number *</label>
                  <input id="co-phone" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="075 123 4567" aria-invalid={!!fieldErr.phone} aria-describedby={fieldErr.phone ? 'co-phone-err' : undefined} className={inputCls} />
                  {fieldErr.phone && <p id="co-phone-err" className="mt-1.5 text-xs text-rose-300">{fieldErr.phone}</p>}
                </div>
                <div>
                  <label htmlFor="co-wa" className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-300">WhatsApp number <span className="font-normal text-neutral-500">(optional)</span></label>
                  <input id="co-wa" autoComplete="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Same as phone if empty" aria-invalid={!!fieldErr.whatsapp} aria-describedby={fieldErr.whatsapp ? 'co-wa-err' : undefined} className={inputCls} />
                  {fieldErr.whatsapp && <p id="co-wa-err" className="mt-1.5 text-xs text-rose-300">{fieldErr.whatsapp}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="co-address" className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-300">Delivery address *</label>
                <textarea id="co-address" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)}
                  placeholder="House no., street, area" rows={2} aria-invalid={!!fieldErr.address} aria-describedby={fieldErr.address ? 'co-address-err' : undefined}
                  className="w-full rounded-2xl bg-[#17171c] px-3.5 py-3 text-sm text-neutral-100 outline-none ring-1 ring-white/10 placeholder:text-neutral-500 focus:ring-[#d9b85b]" />
                {fieldErr.address && <p id="co-address-err" className="mt-1.5 text-xs text-rose-300">{fieldErr.address}</p>}
              </div>
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-300">City *</label>
                <input id="co-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Akkaraipattu" aria-invalid={!!fieldErr.city} aria-describedby={fieldErr.city ? 'co-city-err' : undefined} className={inputCls} />
                {fieldErr.city && <p id="co-city-err" className="mt-1.5 text-xs text-rose-300">{fieldErr.city}</p>}
              </div>
            </div>
          </section>

          {/* Payment methods */}
          <section className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-5">
            <div className="mb-4 text-sm font-bold uppercase tracking-wider text-gold">
              Payment Method
            </div>
            <div className="space-y-2">
              {db.paymentMethods.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md p-3 ring-1 transition ${
                    payId === m.id ? 'bg-gold/10 ring-gold' : 'ring-neutral-300 hover:ring-gold/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="pay"
                    checked={payId === m.id}
                    onChange={() => setPayId(m.id)}
                    className="mt-1 accent-[#D4AF37]"
                  />
                  <div>
                    <div className="text-sm font-semibold text-neutral-100">{m.name}</div>
                    {m.details && <div className="text-xs text-neutral-400">{m.details}</div>}
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Gift wrapping */}
          <section className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(e) => setGiftWrap(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#D4AF37]"
              />
              <div>
                <div className="text-sm font-semibold text-neutral-100">
                  🎁 Gift wrap my order <span className="text-gold">+ {money(GIFT_WRAP_FEE)}</span>
                </div>
                <div className="text-xs text-neutral-400">
                  Beautiful golden gift wrapping with ribbon — perfect for presents!
                </div>
              </div>
            </label>
            {giftWrap && (
              <textarea
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Gift message card (optional) — e.g. Happy Birthday! Love, Amma ❤️"
                rows={2}
                maxLength={200}
                className="mt-3 w-full rounded-md bg-ink-card px-3 py-2.5 text-sm text-neutral-100 outline-none ring-1 ring-royal/20 placeholder:text-neutral-500 focus:ring-gold"
              />
            )}
          </section>

          {error && <div role="alert" className="rounded-2xl border border-rose-400/30 bg-rose-950/40 p-3.5 text-sm text-rose-200">{error}</div>}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-[#d9b85b]/15 bg-gradient-to-b from-[#17171d] to-[#111115] p-5 lg:sticky lg:top-36">
          <div className="mb-4 text-sm font-bold uppercase tracking-[.18em] text-[#e5c66e]">Order Summary</div>
          <div className="mb-4"><FreeDeliveryBar amount={Math.max(0, subtotal - discount)} /></div>
          <div className="max-h-56 space-y-2 overflow-y-auto text-sm">
            {lines.map((l) => {
              const p = products.get(l.productId);
              if (!p) return null;
              return (
                <div key={l.productId} className="flex justify-between text-neutral-300">
                  <span className="line-clamp-1">
                    {p.name} × {l.qty}
                  </span>
                  <span className="shrink-0 tabular-nums">{money(p.price * l.qty)}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 space-y-1 border-t border-royal/20 pt-3 text-sm">
            <div className="flex justify-between text-neutral-300">
              <span>Subtotal</span>
              <span className="tabular-nums">{money(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Coupon ({couponCode})</span>
                <span className="tabular-nums">− {money(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-300">
              <span>Delivery</span>
              <span className="tabular-nums">{deliveryFee > 0 ? money(deliveryFee) : <b className="text-green-400">FREE</b>}</span>
            </div>
            {deliveryFee === 0 && (
              <div className="text-[11px] text-neutral-500">🎉 Free islandwide delivery on orders over Rs. 5,000</div>
            )}
            {giftWrapFee > 0 && (
              <div className="flex justify-between text-neutral-300">
                <span>🎁 Gift wrap</span>
                <span className="tabular-nums">{money(giftWrapFee)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-gold tabular-nums">{money(total)}</span>
            </div>
          </div>
          <button
            onClick={placeOrder}
            className="mt-5 flex min-h-[54px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#e4c66e] to-[#c9a24a] font-bold text-black transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:brightness-110"
          >
            Place Order · {money(total)}
          </button>
          <p className="mt-3 text-center text-xs text-neutral-300">🚚 Estimated delivery: <b className="text-[#f0d88b]">{deliveryEstimate().label}</b></p>
          <p className="mt-2 text-center text-[11px] leading-5 text-neutral-500">No card needed with Cash on Delivery. We confirm every order on WhatsApp.</p>
          <div className="mt-4"><TrustBadges /></div>
        </aside>
      </div>
    </div>
  );
}

// Order success screen: auto-opens WhatsApp with the order prefilled after a
// short countdown, so the admin gets notified even if the customer is passive.
function OrderSuccess({ order }: { order: Order }) {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);
  const [cancelled, setCancelled] = useState(false);
  const waUrl = waUrlFor(order);

  useEffect(() => {
    if (cancelled) return;
    if (countdown <= 0) {
      window.location.href = waUrl;
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, cancelled, waUrl]);

  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <div className="text-5xl">✅</div>
      <h1 className="mt-4 text-2xl font-bold text-gold">Order placed successfully!</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Order <span className="font-mono text-neutral-200">{order.id}</span> · Total{' '}
        <span className="font-bold text-gold">{money(order.total)}</span>
      </p>
      {!cancelled ? (
        <p className="mt-3 text-sm text-neutral-400">
          ⏳ Opening WhatsApp in <b>{countdown}</b>s to send your order for fast confirmation…{' '}
          <button onClick={() => setCancelled(true)} className="text-gold underline">
            cancel
          </button>
        </p>
      ) : (
        <p className="mt-3 text-sm text-neutral-400">
          Tap below to send your order to us on WhatsApp for fast confirmation:
        </p>
      )}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-block rounded-md bg-[#25D366] px-8 py-3 font-bold text-white hover:brightness-110"
      >
        💬 Send Order via WhatsApp
      </a>
      <div>
        <button
          onClick={() => router.push('/')}
          className="mt-4 text-sm text-neutral-400 underline hover:text-gold"
        >
          Continue shopping
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-neutral-400">Loading…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
