/** @format */

import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: Promise<SupabaseClient> | null = null;

/**
 * The shared Supabase client, loaded on first use. supabase-js is ~230 KB of
 * JS (~60 KB gzipped); importing it statically put it in the first-load
 * bundle of every page. Now it downloads in parallel with the first data
 * request instead of delaying first paint (docs/PERFORMANCE_RULES.md).
 */
export function getSupabase(): Promise<SupabaseClient> {
  if (!client) {
    client = (async () => {
      if (!supabaseUrl) throw new Error('NEXT_PUBLIC_SUPABASE_URL is missing');
      if (!supabaseAnonKey) throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is missing');
      const { createClient } = await import('@supabase/supabase-js');
      return createClient(supabaseUrl, supabaseAnonKey);
    })();
    // A failed load (offline) can be retried on the next call.
    client.catch(() => {
      client = null;
    });
  }
  return client;
}
