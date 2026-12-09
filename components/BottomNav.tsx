"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart';

const ITEMS = [
  { href:'/', label:'Home', icon:'⌂' },
  { href:'/promo', label:'Offers', icon:'✧' },
  { href:'/cart', label:'Bag', icon:'♧' },
];

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d9b85b]/20 bg-[#0d0d10]/95 backdrop-blur-xl">
      <div className="mx-auto grid max-w-xl grid-cols-3">
        {ITEMS.map((it) => {
          const active = it.href === '/' ? pathname === '/' : pathname.startsWith(it.href);
          return (
            <Link key={it.href} href={it.href} className={`relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-wide transition ${active ? 'text-[#e5c66e]' : 'text-neutral-500 hover:text-neutral-200'}`}>
              <span className={`text-2xl leading-none ${active ? 'drop-shadow-[0_0_9px_rgba(229,198,110,.4)]' : ''}`}>{it.icon}</span>
              {it.label}
              {it.href === '/cart' && count > 0 && <span className="absolute left-1/2 top-1 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#e5c66e] px-1 text-[9px] font-bold text-black">{count}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
