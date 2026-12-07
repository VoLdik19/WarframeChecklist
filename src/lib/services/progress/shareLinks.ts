import { getSupabase } from '#lib/services/supabase/client.ts';

const TABLE = 'share_links';

async function client() {
  const promise = getSupabase();
  if (!promise) throw new Error('Supabase is not configured');
  return promise;
}

/** Id of your current share link, or null when you have none. */
export async function currentShareId(): Promise<string | null> {
  const { data, error } = await (await client()).from(TABLE).select('id').maybeSingle();
  if (error) throw error;
  return data?.id ?? null;
}

export async function createShareLink(): Promise<string> {
  const { data, error } = await (await client()).from(TABLE).insert({}).select('id').single();
  if (error) throw error;
  return data.id;
}

/** Deletes your link – anyone who has it can no longer open your progress. */
export async function revokeShareLink(): Promise<void> {
  const { error } = await (await client()).from(TABLE).delete().not('id', 'is', null);
  if (error) throw error;
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
