import { progressId, type ProgressEntry, type ProgressKind } from '#lib/types/progress.ts';
import type { ProgressRepository } from './ProgressRepository';

const STORAGE_KEY = 'wfcomp.progress.v1';

/** Stores progress in the browser (used when logged out or Supabase is not configured). */
export class LocalProgressRepository implements ProgressRepository {
  readonly label = 'storage.local' as const;

  private read(): Record<string, ProgressEntry> {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    } catch {
      return {};
    }
  }

  private write(data: Record<string, ProgressEntry>) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  async loadAll() {
    return Object.values(this.read());
  }

  async save(entry: ProgressEntry) {
    const data = this.read();
    data[progressId(entry.kind, entry.key)] = entry;
    this.write(data);
  }

  async saveMany(entries: ProgressEntry[]) {
    const data = this.read();
    for (const entry of entries) data[progressId(entry.kind, entry.key)] = entry;
    this.write(data);
  }

  async remove(kind: ProgressKind, key: string) {
    const data = this.read();
    delete data[progressId(kind, key)];
    this.write(data);
  }

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
}
