import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProgressEntry, ProgressKind } from '#lib/types/progress.ts';
import type { ProgressRepository } from './ProgressRepository';

const TABLE = 'user_progress';
const PAGE_SIZE = 1000;

interface ProgressRow {
  kind: ProgressKind;
  item_key: string;
  value: number;
  meta: Record<string, string> | null;
}

/** Stores progress in Supabase (table `user_progress`, protected by RLS per user). */
export class SupabaseProgressRepository implements ProgressRepository {
  readonly label = 'storage.supabase' as const;

  constructor(
    private readonly client: SupabaseClient,
    private readonly userId: string
  ) {}

  async loadAll(): Promise<ProgressEntry[]> {
    const rows: ProgressRow[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await this.client
        .from(TABLE)
        .select('kind, item_key, value, meta')
        // Without a fixed order, rows can be skipped or repeated between pages.
        .order('kind')
        .order('item_key')
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      rows.push(...(data as ProgressRow[]));
      if (data.length < PAGE_SIZE) break;
    }
    return rows.map((r) => ({ kind: r.kind, key: r.item_key, value: r.value, meta: r.meta }));
  }

  async save(entry: ProgressEntry) {
    await this.saveMany([entry]);
  }

  async saveMany(entries: ProgressEntry[]) {
    if (entries.length === 0) return;
    const { error } = await this.client.from(TABLE).upsert(
      entries.map((e) => ({
        user_id: this.userId,
        kind: e.kind,
        item_key: e.key,
        value: e.value,
        meta: e.meta ?? null,
        updated_at: new Date().toISOString()
      }))
    );
    if (error) throw error;
  }

  async remove(kind: ProgressKind, key: string) {
    const { error } = await this.client.from(TABLE).delete().match({ kind, item_key: key });
    if (error) throw error;
  }
}
