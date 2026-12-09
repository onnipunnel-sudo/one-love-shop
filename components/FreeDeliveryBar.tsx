'use client';
// Free-delivery progress (Rs. 5,000 threshold) for cart + checkout summaries.
import { FREE_DELIVERY_MIN, money } from '@/lib/store';

export function FreeDeliveryBar({ amount }: { amount: number }) {
  const pct = Math.min(100, Math.round((amount / FREE_DELIVERY_MIN) * 100));
  const left = FREE_DELIVERY_MIN - amount;
  return (
    <div className="rounded-xl border border-[#d9b85b]/15 bg-[#141118] p-3.5" role="status" aria-live="polite">
      {left > 0 ? (
        <p className="text-xs leading-5 text-neutral-300">
          Add <b className="text-[#e5c66e]">{money(left)}</b> more for <b className="text-neutral-100">FREE islandwide delivery</b>
        </p>
      ) : (
        <p className="text-xs leading-5 text-emerald-300">✦ You unlocked <b>FREE islandwide delivery</b></p>
      )}
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress to free delivery"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#d9b85b] to-[#a47bce] transition-[width] duration-[600ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)]"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] tracking-wide text-neutral-500">
        <span>{money(amount)}</span>
        <span>{money(FREE_DELIVERY_MIN)}</span>
      </div>
    </div>
  );
}

export function TrustBadges() {
  const items = [
    ['◈', 'Cash on Delivery'],
    ['✦', 'Islandwide Delivery'],
    ['↺', '7-Day Returns'],
  ] as const;
  return (
    <div className="grid grid-cols-3 gap-2" aria-label="Shopping assurances">
      {items.map(([icon, label]) => (
        <div key={label} className="rounded-xl border border-white/[0.07] bg-[#141118] px-2 py-3 text-center">
          <div aria-hidden className="text-base text-[#e5c66e]">{icon}</div>
          <div className="mt-1 text-[11px] font-semibold leading-4 text-neutral-200">{label}</div>
        </div>
      ))}
    </div>
  );
}
