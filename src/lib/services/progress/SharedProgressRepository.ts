import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProgressEntry, ProgressKind } from '#lib/types/progress.ts';
import type { ProgressRepository } from './ProgressRepository';

const PAGE_SIZE = 1000;

/** Someone else's progress opened from a share link – loaded through the `get_shared_progress` RPC, never written. */
export class SharedProgressRepository implements ProgressRepository {
  readonly label = 'storage.shared' as const;
  readonly readOnly = true;

  constructor(
    private readonly client: SupabaseClient,
    private readonly shareId: string
  ) {}

  async loadAll(): Promise<ProgressEntry[]> {
    const entries: ProgressEntry[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await this.client
        .rpc('get_shared_progress', { share: this.shareId })
        .order('kind')
        .order('item_key')
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      const rows = data as { kind: ProgressKind; item_key: string; value: number }[];
      entries.push(...rows.map((r) => ({ kind: r.kind, key: r.item_key, value: r.value, meta: null })));
      if (rows.length < PAGE_SIZE) break;
    }
    return entries;
  }

  async save(_entry: ProgressEntry) {}
  async saveMany(_entries: ProgressEntry[]) {}
  async remove(_kind: ProgressKind, _key: string) {}
}
