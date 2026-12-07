import { SvelteMap } from 'svelte/reactivity';
import { LocalProgressRepository } from '#lib/services/progress/LocalProgressRepository.ts';
import type { ProgressRepository } from '#lib/services/progress/ProgressRepository.ts';
import { progressId, type ProgressEntry, type ProgressKind } from '#lib/types/progress.ts';

type Status = 'idle' | 'loading' | 'saving' | 'error';

/**
 * Single source of truth for tracked progress.
 * Updates are optimistic; persistence is delegated to the injected ProgressRepository.
 */
class ProgressStore {
  private readonly entries = new SvelteMap<string, ProgressEntry>();
  private repository: ProgressRepository = new LocalProgressRepository();
  private pending = 0;

  status = $state<Status>('idle');
  error = $state<string | null>(null);
  storageLabel = $state(this.repository.label);
  /** Viewing a share link – checkmarks cannot be changed. */
  readOnly = $state(false);

  async use(repository: ProgressRepository) {
    this.repository = repository;
    this.storageLabel = repository.label;
    this.readOnly = repository.readOnly ?? false;
    this.status = 'loading';
    try {
      const all = await repository.loadAll();
      this.entries.clear();
      for (const entry of all) this.entries.set(progressId(entry.kind, entry.key), entry);
      this.status = 'idle';
      this.error = null;
    } catch (e) {
      this.fail(e);
    }
  }

  value(kind: ProgressKind, key: string): number {
    return this.entries.get(progressId(kind, key))?.value ?? 0;
  }

  has(kind: ProgressKind, key: string): boolean {
    return this.value(kind, key) > 0;
  }

  meta(kind: ProgressKind, key: string): Record<string, string> | null {
    return this.entries.get(progressId(kind, key))?.meta ?? null;
  }

  /** All stored entries of one kind (e.g. every note). */
  entriesOf(kind: ProgressKind): ProgressEntry[] {
    return [...this.entries.values()].filter((e) => e.kind === kind);
  }

  /** Every stored entry (for the backup file). */
  all(): ProgressEntry[] {
    return [...this.entries.values()];
  }

  /** Adds entries in one write (backup import); the caller decides what to add. */
  async addMany(added: ProgressEntry[]) {
    if (this.readOnly) return;
    const previous = added.map((e) => [progressId(e.kind, e.key), this.entries.get(progressId(e.kind, e.key))] as const);
    for (const entry of added) this.entries.set(progressId(entry.kind, entry.key), entry);
    await this.persist(
      () => this.repository.saveMany(added),
      () => previous.forEach(([id, old]) => (old ? this.entries.set(id, old) : this.entries.delete(id)))
    );
  }

  /** Number of keys of `kind` (optionally limited to `keys`) that are present. */
  countOf(kind: ProgressKind, keys: string[]): number {
    return keys.reduce((n, key) => n + (this.has(kind, key) ? 1 : 0), 0);
  }

  async set(kind: ProgressKind, key: string, value: number, meta: Record<string, string> | null = null) {
    if (this.readOnly) return;
    const id = progressId(kind, key);
    const previous = this.entries.get(id);
    const entry: ProgressEntry = { kind, key, value, meta };
    if (value > 0) this.entries.set(id, entry);
    else this.entries.delete(id);

    await this.persist(async () => {
      if (value > 0) await this.repository.save(entry);
      else await this.repository.remove(kind, key);
    }, () => (previous ? this.entries.set(id, previous) : this.entries.delete(id)));
  }

  toggle(kind: ProgressKind, key: string) {
    return this.set(kind, key, this.has(kind, key) ? 0 : 1);
  }

  private async persist(action: () => Promise<void>, rollback: () => void) {
    this.pending++;
    this.status = 'saving';
    try {
      await action();
      this.error = null;
    } catch (e) {
      rollback();
      this.fail(e);
    } finally {
      this.pending--;
      if (this.pending === 0 && this.status === 'saving') this.status = 'idle';
    }
  }

  private fail(e: unknown) {
    this.status = 'error';
    this.error = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String(e.message) : String(e);
  }
}

export const progress = new ProgressStore();
