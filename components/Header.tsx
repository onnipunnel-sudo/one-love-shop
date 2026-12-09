"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import { AdminNavButton } from './AdminLogin';
import { SHOP_PHONE } from '@/lib/store';

export const CATEGORIES = ['Girls', 'Boys', 'Gifts', 'Electronics', 'Fashion', 'Home'];

function WishlistBadge() {
  const { count } = useWishlist();
  if (!count) return null;
  return <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-black">{count}</span>;
}

export function Header() {
  const { count } = useCart();
  const router = useRouter();
  const [q, setQ] = useState('');

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="border-b border-white/5 bg-[#0b0b0e] text-[10px] tracking-wide text-neutral-400">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
          <span className="text-[#e2c36e]">✦ Complimentary islandwide delivery over Rs. 5,000</span>
          <div className="hidden items-center gap-5 sm:flex">
            <Link href="/track" className="hover:text-gold">Track order</Link>
            <span>Customer care · {SHOP_PHONE}</span>
          </div>
        </div>
      </div>

      <div className="border-b border-[#d9b85b]/15 bg-[#0d0d10]/95">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:py-4">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="rounded-full p-[2px]" style={{background:'linear-gradient(135deg,#f0d88b,#8d6b27,#7139b8)'}}>
              <img src="/logo.png" alt="ONE LOVE" className="h-10 w-10 rounded-full bg-[#111115] object-cover sm:h-12 sm:w-12" />
            </span>
            <span className="font-serif text-xl tracking-[.08em] text-[#e5c66e] sm:text-2xl">ONE LOVE</span>
          </Link>

          <form onSubmit={search} className="ml-auto hidden max-w-2xl flex-1 sm:flex">
            <div className="flex w-full overflow-hidden rounded-full border border-white/10 bg-[#17171c] transition focus-within:border-[#d9b85b]/60 focus-within:shadow-[0_0_0_3px_rgba(217,184,91,.08)]">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search gifts, fashion, electronics..." className="h-11 w-full border-0 bg-transparent px-5 text-sm text-neutral-100 outline-none ring-0 placeholder:text-neutral-500 focus:ring-0" />
              <button type="submit" className="m-1 rounded-full bg-gradient-to-r from-[#d9b85b] to-[#a47bce] px-5 text-sm font-bold text-black hover:brightness-110" aria-label="Search">⌕</button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 sm:ml-0 sm:gap-3">
            <Link href="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-full text-xl text-neutral-200 hover:bg-white/5 hover:text-gold" aria-label="Wishlist">♡<WishlistBadge /></Link>
            <AdminNavButton />
            <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full text-xl text-neutral-200 hover:bg-white/5 hover:text-gold" aria-label="Cart">
              ♧
              {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#d9b85b] px-1 text-[10px] font-bold text-black">{count}</span>}
            </Link>
          </div>
        </div>

        <form onSubmit={search} className="mx-4 mb-3 flex sm:hidden">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the collection..." className="h-10 w-full rounded-l-full border border-white/10 bg-[#17171c] px-4 text-sm outline-none" />
          <button className="rounded-r-full bg-gradient-to-r from-[#d9b85b] to-[#a47bce] px-4 font-bold text-black" type="submit">⌕</button>
        </form>

        <nav className="border-t border-white/5">
          <div className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-4 py-3 text-xs font-medium tracking-wide sm:text-sm">
            <Link href="/" className="whitespace-nowrap text-[#e5c66e]">Discover</Link>
            {CATEGORIES.map((c) => <Link key={c} href={`/?cat=${encodeURIComponent(c)}`} className="whitespace-nowrap text-neutral-400 transition hover:text-[#e5c66e]">{c}</Link>)}
          </div>
        </nav>
      </div>
    </header>
  );
}
