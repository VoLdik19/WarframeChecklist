import type { User } from '@supabase/supabase-js';
import { getSupabase } from '#lib/services/supabase/client.ts';
import { progressId, type ProgressEntry } from '#lib/types/progress.ts';
import { LocalProgressRepository } from './LocalProgressRepository';
import type { ProgressRepository } from './ProgressRepository';
import { SupabaseProgressRepository } from './SupabaseProgressRepository';

/**
 * Local entries to upload on sign-in: keys the account does not have yet. A note whose key the account already has
 * but with different text is kept as a new note (text must never be lost); for checkmarks either copy means the same.
 */
function entriesToUpload(localEntries: ProgressEntry[], remoteEntries: ProgressEntry[]): ProgressEntry[] {
  const remote = new Map(remoteEntries.map((e) => [progressId(e.kind, e.key), e]));
  const now = Date.now();
  return localEntries.flatMap((entry, i) => {
    const existing = remote.get(progressId(entry.kind, entry.key));
    if (!existing) return [entry];
    const text = entry.meta?.text ?? '';
    if (entry.kind !== 'note' || !text.trim() || text === (existing.meta?.text ?? '')) return [];
    const created = now + i;
    return [{ ...entry, key: `n-${created.toString(36)}`, meta: { ...entry.meta, text, created: String(created) } }];
  });
}

/**
 * Picks the repository for the current user. On first login, progress recorded locally
 * is uploaded (see `entriesToUpload`) and the local copy is cleared.
 */
export async function resolveProgressRepository(user: User | null): Promise<ProgressRepository> {
  const local = new LocalProgressRepository();
  const clientPromise = getSupabase();
  if (!user || !clientPromise) return local;
  const client = await clientPromise;

  const remote = new SupabaseProgressRepository(client, user.id);
  const localEntries = await local.loadAll();
  if (localEntries.length > 0) {
    await remote.saveMany(entriesToUpload(localEntries, await remote.loadAll()));
    local.clear();
  }
  return remote;
}
