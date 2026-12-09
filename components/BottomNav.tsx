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
            <Link key={it.href} href={it.href} aria-current={active ? 'page' : undefined} className={`relative flex min-h-[64px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-wide transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${active ? 'text-[#e5c66e]' : 'text-neutral-400 hover:text-neutral-100'}`}>
              <span aria-hidden className={`absolute top-0 h-[2px] rounded-full bg-gradient-to-r from-[#d9b85b] to-[#a47bce] transition-all duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${active ? 'w-10 opacity-100' : 'w-0 opacity-0'}`} />
              <span aria-hidden className={`grid h-8 w-14 place-items-center rounded-full text-2xl leading-none transition duration-[450ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${active ? 'bg-[#d9b85b]/[0.12] drop-shadow-[0_0_9px_rgba(229,198,110,.4)]' : ''}`}>{it.icon}</span>
              {it.label}
              {it.href === '/cart' && count > 0 && <span className="absolute left-1/2 top-1 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#e5c66e] px-1 text-[9px] font-bold text-black">{count}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
