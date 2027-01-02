// Shared deduplicated cache for app_settings.admin_panel_state.
// Prevents double-downloading the ~3.8 MB JSON payload on boot and replaces
// repeated full-blob polling with a tiny (~80 byte) updated_at check.

export const ADMIN_STATE_SUPABASE_URL = 'https://assegvdsqrfyhflcopjo.supabase.co';
export const ADMIN_STATE_SUPABASE_KEY = 'sb_publishable_8P1n6PzL3FRel27Herosrg_bO6ryMKx';

const BASE_HEADERS = {
  apikey: ADMIN_STATE_SUPABASE_KEY,
  Authorization: `Bearer ${ADMIN_STATE_SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

let cachedValue: Record<string, any> | null = null;
let cachedUpdatedAt: string | null = null;
let cachedAtMs = 0;
let inFlightLoad: Promise<{ value: Record<string, any> | null; updatedAt: string | null; changed: boolean }> | null = null;

async function fetchRemoteUpdatedAt(): Promise<string | null> {
  try {
    const res = await fetch(
      `${ADMIN_STATE_SUPABASE_URL}/rest/v1/app_settings?key=eq.admin_panel_state&select=updated_at`,
      { headers: BASE_HEADERS }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const ts = rows?.[0]?.updated_at;
    return typeof ts === 'string' ? ts : null;
  } catch {
    return null;
  }
}

export async function getSharedAdminState(options?: {
  force?: boolean;
  onlyIfChanged?: boolean;
  maxAgeMs?: number;
}): Promise<{ value: Record<string, any> | null; updatedAt: string | null; changed: boolean }> {
  const force = Boolean(options?.force);
  const onlyIfChanged = Boolean(options?.onlyIfChanged);
  const maxAgeMs = options?.maxAgeMs ?? 5000;

  // Reuse very recent cache (avoids back-to-back downloads on focus + mount)
  if (!force && !onlyIfChanged && cachedValue !== null && Date.now() - cachedAtMs < maxAgeMs) {
    return { value: cachedValue, updatedAt: cachedUpdatedAt, changed: false };
  }

  // Deduplicate simultaneous calls (e.g. AppContext + MoneyExchangeContext on boot)
  if (inFlightLoad && !force) {
    return inFlightLoad;
  }

  const run = async () => {
    try {
      // On background polls, check the tiny updated_at timestamp first
      if (onlyIfChanged && cachedValue !== null && cachedUpdatedAt) {
        const remoteTs = await fetchRemoteUpdatedAt();
        if (remoteTs && remoteTs === cachedUpdatedAt) {
          cachedAtMs = Date.now();
          return { value: cachedValue, updatedAt: cachedUpdatedAt, changed: false };
        }
      }

      const res = await fetch(
        `${ADMIN_STATE_SUPABASE_URL}/rest/v1/app_settings?key=eq.admin_panel_state&select=value,updated_at`,
        { headers: BASE_HEADERS }
      );
      if (!res.ok) {
        return { value: cachedValue, updatedAt: cachedUpdatedAt, changed: false };
      }
      const rows = await res.json();
      const row = rows?.[0];
      const nextVal = row?.value && typeof row.value === 'object' ? (row.value as Record<string, any>) : null;
      const nextTs = typeof row?.updated_at === 'string' ? row.updated_at : null;

      if (nextVal !== null) {
        cachedValue = nextVal;
        cachedUpdatedAt = nextTs;
        cachedAtMs = Date.now();
        return { value: nextVal, updatedAt: nextTs, changed: true };
      }
      return { value: null, updatedAt: nextTs, changed: false };
    } catch {
      return { value: cachedValue, updatedAt: cachedUpdatedAt, changed: false };
    } finally {
      inFlightLoad = null;
    }
  };

  inFlightLoad = run();
  return inFlightLoad;
}

export function setSharedAdminStateCache(value: Record<string, any>, updatedAt?: string | null) {
  cachedValue = value;
  cachedAtMs = Date.now();
  if (typeof updatedAt === 'string') {
    cachedUpdatedAt = updatedAt;
  }
}

export function getCachedAdminStateSync(): Record<string, any> | null {
  return cachedValue;
}
