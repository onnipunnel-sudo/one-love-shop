'use client';

// Shared product-detail UI. Rendered by the server for seed products,
// and by <LocalProduct> (client-side) for admin-added products that only
// exist in this browser's localStorage.

import Link from 'next/link';
import { AddToCart, StickyBuyBar } from './AddToCart';
import { useState } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { ProductReviews } from '@/components/ProductReviews';
import { WishlistHeart } from '@/components/WishlistHeart';
import { ShareButton } from '@/components/ShareButton';
import { DELIVERY_FEE, FREE_DELIVERY_MIN, SHOP_WHATSAPP, money, productSlug, type Product } from '@/lib/store';

const SITE_URL = 'https://one-love-shop.vercel.app';

function discountPct(price: number, oldPrice?: number): number | null {
  if (oldPrice && oldPrice > price) return Math.round((1 - price / oldPrice) * 100);
  return null;
}

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="text-xs text-gold" aria-label={`${rating} stars`}>
      {'★'.repeat(full)}
      <span className="text-neutral-400">{'★'.repeat(5 - full)}</span>
    </span>
  );
}

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const [imgSrc, setImgSrc] = useState(product.image);
  const [zoom, setZoom] = useState(false);
  const pct = discountPct(product.price, product.oldPrice);
  const canonical = `${SITE_URL}/product/${productSlug(product.name)}/`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    sku: product.id,
    category: product.category,
    brand: { '@type': 'Brand', name: 'ONE LOVE' },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'LKR',
      price: product.price,
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'ONE LOVE', url: SITE_URL },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'LK',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: 350, currency: 'LKR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'LK' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 5, unitCode: 'DAY' },
        },
      },
    },
  };

  return (
    <div className="py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
        <Link href="/" className="inline-flex min-h-[36px] items-center hover:text-[#f0d88b]">Home</Link>
        <span aria-hidden>/</span>
        <Link href={`/?cat=${encodeURIComponent(product.category)}`} className="inline-flex min-h-[36px] items-center hover:text-[#f0d88b]">{product.category}</Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="line-clamp-1 max-w-[220px] text-neutral-200">{product.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl border border-[#d9b85b]/15 bg-[#17171c]">
          <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom}
            aria-label={zoom ? 'Zoom out product photo' : 'Zoom in product photo'}
            className="block w-full cursor-zoom-in">
            <img
              src={imgSrc}
              alt={product.name}
              width={900} height={900} decoding="async" fetchPriority="high"
              onError={() => setImgSrc('/products/placeholder.svg')}
              className={`aspect-square w-full object-cover transition duration-[600ms] [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] ${zoom ? 'scale-[1.6] cursor-zoom-out' : 'hover:scale-[1.04]'}`}
            />
          </button>
          <span aria-hidden className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-neutral-200 backdrop-blur">Tap photo to zoom</span>
          {pct && (
            <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-gold to-gold-light px-3 py-1 text-sm font-extrabold text-black shadow-lg">
              -{pct}% OFF
            </span>
          )}
          {product.flashSale && (
            <span className="absolute right-3 top-3 animate-pulse rounded-full bg-royal px-3 py-1 text-sm font-extrabold text-white shadow-lg">
              ⚡ FLASH SALE
            </span>
          )}
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-500">
            {product.category}
          </div>
          <div className="mt-1 flex items-start justify-between gap-3">
            <h1 className="font-serif text-3xl font-semibold leading-tight text-[#f6ecd2]">{product.name}</h1>
            <div className="flex shrink-0 items-center gap-2">
              <ShareButton name={product.name} price={product.price} />
              <WishlistHeart productId={product.id} big />
            </div>
          </div>
          <div className="mt-2">
            <Stars rating={product.rating} />{' '}
            <span className="text-xs text-neutral-500">{product.rating.toFixed(1)} / 5</span>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold tracking-tight text-[#e5c66e]">{money(product.price)}</span>
            {pct && <span className="rounded-full bg-[#e4c66e] px-2.5 py-1 text-[11px] font-bold text-[#211a12]">Save {money((product.oldPrice ?? product.price) - product.price)} ({pct}%)</span>}
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-lg text-neutral-500 line-through">
                {money(product.oldPrice)}
              </span>
            )}
          </div>

          <div className="mt-2 text-sm">
            {product.stock > 5 ? (
              <span className="text-emerald-400">● In stock — ready to gift</span>
            ) : product.stock > 0 ? (
              <span className="text-amber-300">● Only {product.stock} left — order soon</span>
            ) : (
              <span className="text-rose-400">● Sold out — message us for a custom piece</span>
            )}
          </div>

          <AddToCart productId={product.id} stock={product.stock} />

          {/* Trust badges */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            {[
              ['💵', 'COD Available'],
              ['🚚', 'Fast Delivery'],
              ['↩️', '7-Day Returns'],
            ].map(([icon, label]) => (
              <div
                key={label}
                className="rounded-lg bg-ink-card px-2 py-3 text-center ring-1 ring-royal/20"
              >
                <div className="text-xl">{icon}</div>
                <div className="mt-1 text-[11px] font-semibold text-neutral-300">{label}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#17171d] to-[#111115] p-4 text-sm leading-6 text-neutral-300">
            <div className="flex justify-between gap-3"><span>Islandwide delivery</span><b className="text-neutral-100">{product.price >= FREE_DELIVERY_MIN ? 'FREE for this item' : `${money(DELIVERY_FEE)} · free over ${money(FREE_DELIVERY_MIN)}`}</b></div>
            <div className="flex justify-between gap-3"><span>Payment</span><b className="text-neutral-100">Cash on Delivery</b></div>
            <div className="flex justify-between gap-3"><span>Returns</span><b className="text-neutral-100">7-day easy returns</b></div>
            <a href={`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(`Hi ONE LOVE! I have a question about "${product.name}" (${money(product.price)}).`)}`}
              target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-[40px] items-center font-semibold text-[#25D366] hover:underline">
              Ask about this piece on WhatsApp →
            </a>
          </div>

          <div className="mt-8 border-t border-white/[0.08] pt-4">
            <div className="mb-2 text-sm font-bold uppercase tracking-wider text-gold">
              Description
            </div>
            <p className="text-sm leading-relaxed text-neutral-300">{product.description}</p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.32em] text-[#e5c66e]/80">Complete the gift</p>
          <h2 className="mb-4 font-serif text-2xl font-semibold text-[#f0d88b]">You May Also Love</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      <ProductReviews productId={product.id} />
      <StickyBuyBar productId={product.id} name={product.name} price={product.price} stock={product.stock} />
    </div>
  );
}
