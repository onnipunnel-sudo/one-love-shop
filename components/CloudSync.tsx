'use client';
// On first load, pull the cloud store data (Supabase) over the local
// cache so every device sees the same products/prices/orders.
import { useEffect } from 'react';
import { syncFromCloud } from '@/lib/cloud';

export function CloudSync() {
  useEffect(() => {
    syncFromCloud().catch(() => {});
  }, []);
  return null;
}
