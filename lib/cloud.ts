'use client';
// Supabase cloud sync (public read via anon key + RLS SELECT policy;
// writes go through /api/store with the service-role key server-side).
import type { Db, Order } from './store';

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://apwrcjxdbrpzxebejakm.supabase.co';
// Publishable anon key — safe in the browser; RLS allows SELECT only.
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwd3JjanhkYnJwenhlYmVqYWttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MTc1ODEsImV4cCI6MjExMjM5MzU4MX0.priboK_FV7V6K2LRCzxnbZviVxWXdwfgAqh4hAH0_ec';

const DB_KEY = 'onelove_db_v1';

/** Fetch cloud store data; null when row missing / offline / invalid. */
export async function fetchCloudDb(): Promise<Db | null> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/store_data?id=eq.1&select=data`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        cache: 'no-store',
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as { data: Db }[];
    const data = rows?.[0]?.data;
    if (!data || !Array.isArray(data.products)) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Cloud wins: if cloud data differs from the local cache, replace the
 * cache and reload once (guarded) so every page re-reads fresh data.
 * Returns true if a reload was triggered.
 */
export async function syncFromCloud(): Promise<boolean> {
  const cloud = await fetchCloudDb();
  if (!cloud) return false;
  try {
    const localRaw = window.localStorage.getItem(DB_KEY);
    const cloudRaw = JSON.stringify(cloud);
    if (localRaw === cloudRaw) return false;
    // Compare semantically to avoid reload loops from key ordering.
    if (localRaw) {
      try {
        if (JSON.stringify(JSON.parse(localRaw)) === cloudRaw) return false;
      } catch { /* corrupted local — cloud replaces it */ }
    }
    const guard = 'onelove_cloud_sync_' + cloudRaw.length;
    if (window.sessionStorage.getItem(guard)) {
      window.localStorage.setItem(DB_KEY, cloudRaw);
      return false;
    }
    window.sessionStorage.setItem(guard, '1');
    window.localStorage.setItem(DB_KEY, cloudRaw);
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

/** Admin: push full DB to cloud via server API. True on success. */
export async function pushToCloud(db: Db, password: string): Promise<boolean> {
  try {
    const res = await fetch('/api/store/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'save', password, data: db }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Customer: append an order server-side. True on success. */
export async function pushOrderToCloud(order: Order): Promise<boolean> {
  try {
    const res = await fetch('/api/store/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'order', order }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
