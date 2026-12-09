// Cloud store API (Supabase public.store_data, single row id=1).
// - POST {type:'save', password, data}  admin full save (password verified
//   against the stored settings hash; default password when no row yet)
// - POST {type:'order', order}          customer order append (validated,
//   rate-limited, read-modify-write server-side)
// Writes use SUPABASE_SERVICE_ROLE_KEY (server-only). Without env vars the
// route fails gracefully (503) and the site keeps working from localStorage.
import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, loadDb, type Db, type Order } from '@/lib/store';

export const dynamic = 'force-dynamic';

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://apwrcjxdbrpzxebejakm.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const DEFAULT_PASSWORD = 'onelove2026';
const MAX_SAVE_BYTES = 4_000_000; // product photos may be dataURLs
const MAX_ORDER_BYTES = 20_000;

// Basic in-memory rate limit for order appends (per IP, per minute).
const hits = new Map<string, { n: number; t: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now - cur.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  cur.n += 1;
  return cur.n > 10;
}

async function readCloud(): Promise<Db | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/store_data?id=eq.1&select=data`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as { data: Db }[];
  const data = rows?.[0]?.data;
  return data && Array.isArray(data.products) ? data : null;
}

async function writeCloud(data: Db): Promise<boolean> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/store_data`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify({ id: 1, data, updated_at: new Date().toISOString() }),
  });
  return res.ok;
}

function validOrder(o: unknown): o is Order {
  if (!o || typeof o !== 'object') return false;
  const x = o as Record<string, unknown>;
  return (
    typeof x.id === 'string' && x.id.length > 0 && x.id.length < 64 &&
    typeof x.customer === 'string' && x.customer.trim().length >= 2 && x.customer.length < 120 &&
    typeof x.phone === 'string' && /^[0-9+\s-]{9,16}$/.test(x.phone) &&
    typeof x.address === 'string' && x.address.trim().length >= 8 && x.address.length < 500 &&
    Array.isArray(x.items) && x.items.length > 0 && x.items.length <= 50 &&
    x.items.every((i) => {
      const it = i as Record<string, unknown>;
      return typeof it?.name === 'string' && typeof it?.price === 'number' &&
        it.price >= 0 && it.price < 10_000_000 &&
        typeof it?.qty === 'number' && it.qty >= 1 && it.qty <= 99;
    }) &&
    typeof x.total === 'number' && x.total >= 0 && x.total < 100_000_000
  );
}

export async function POST(req: NextRequest) {
  if (!SERVICE_KEY) {
    return NextResponse.json(
      { ok: false, error: 'Cloud sync not configured on server.' },
      { status: 503 },
    );
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Bad JSON.' }, { status: 400 });
  }

  if (body.type === 'save') {
    const password = typeof body.password === 'string' ? body.password : '';
    const data = body.data as Db | undefined;
    if (!data || !Array.isArray(data.products) || !data.settings) {
      return NextResponse.json({ ok: false, error: 'Invalid data.' }, { status: 400 });
    }
    if (JSON.stringify(data).length > MAX_SAVE_BYTES) {
      return NextResponse.json({ ok: false, error: 'Data too large.' }, { status: 413 });
    }
    const current = await readCloud();
    const expectedHash =
      current?.settings?.adminPasswordHash || hashPassword(DEFAULT_PASSWORD);
    // Accept the current password, or (first seed / password change) a
    // password matching the hash inside the submitted data when it also
    // matches the current one or no cloud row exists yet.
    const ok =
      hashPassword(password) === expectedHash ||
      (!current && hashPassword(password) === data.settings.adminPasswordHash);
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Wrong admin password.' }, { status: 401 });
    }
    const saved = await writeCloud(data);
    return NextResponse.json(
      { ok: saved, error: saved ? undefined : 'Cloud write failed.' },
      { status: saved ? 200 : 502 },
    );
  }

  if (body.type === 'order') {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip)) {
      return NextResponse.json({ ok: false, error: 'Too many orders. Try again shortly.' }, { status: 429 });
    }
    if (JSON.stringify(body).length > MAX_ORDER_BYTES || !validOrder(body.order)) {
      return NextResponse.json({ ok: false, error: 'Invalid order.' }, { status: 400 });
    }
    const order = body.order as Order;
    const current = (await readCloud()) || loadDb(); // seed shape if no row yet
    if ((current.orders || []).some((o) => o.id === order.id)) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    const next: Db = { ...current, orders: [order, ...(current.orders || [])].slice(0, 500) };
    const saved = await writeCloud(next);
    return NextResponse.json(
      { ok: saved, error: saved ? undefined : 'Cloud write failed.' },
      { status: saved ? 200 : 502 },
    );
  }

  return NextResponse.json({ ok: false, error: 'Unknown type.' }, { status: 400 });
}
