import type { SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '#lib/config/env.ts';

let client: Promise<SupabaseClient> | null = null;

/**
 * Lazily created Supabase client, or `null` in local-only mode.
 * The SDK is dynamically imported so it is not part of the initial bundle.
 */
export function getSupabase(): Promise<SupabaseClient> | null {
  if (!isSupabaseConfigured) return null;
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  );
  // A failed SDK download must not be remembered, the next call tries again.
  client.catch(() => (client = null));
  return client;
}
