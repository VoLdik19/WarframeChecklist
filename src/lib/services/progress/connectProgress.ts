import type { User } from '@supabase/supabase-js';
import { getSupabase } from '#lib/services/supabase/client.ts';
import { progressId } from '#lib/types/progress.ts';
import { LocalProgressRepository } from './LocalProgressRepository';
import type { ProgressRepository } from './ProgressRepository';
import { SupabaseProgressRepository } from './SupabaseProgressRepository';

/**
 * Picks the repository for the current user. On first login, progress recorded locally
 * is uploaded (only keys the account does not have yet) and the local copy is cleared.
 */
export async function resolveProgressRepository(user: User | null): Promise<ProgressRepository> {
  const local = new LocalProgressRepository();
  const clientPromise = getSupabase();
  if (!user || !clientPromise) return local;
  const client = await clientPromise;

  const remote = new SupabaseProgressRepository(client, user.id);
  const localEntries = await local.loadAll();
  if (localEntries.length > 0) {
    const existing = new Set((await remote.loadAll()).map((e) => progressId(e.kind, e.key)));
    await remote.saveMany(localEntries.filter((e) => !existing.has(progressId(e.kind, e.key))));
    local.clear();
  }
  return remote;
}
