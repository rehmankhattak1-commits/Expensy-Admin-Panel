import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://assegvdsqrfyhflcopjo.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_8P1n6PzL3FRel27Herosrg_bO6ryMKx';

/**
 * Shared Supabase client for database tables and Edge Functions.
 * Session persistence is disabled so it does not interfere with the panel's existing auth state.
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
