import { SvelteMap } from 'svelte/reactivity';
import { LocalProgressRepository } from '#lib/services/progress/LocalProgressRepository.ts';
import type { ProgressRepository } from '#lib/services/progress/ProgressRepository.ts';
import { progressId, type ProgressEntry, type ProgressKind } from '#lib/types/progress.ts';

type Status = 'idle' | 'loading' | 'saving' | 'error';

/** One entry to write; `entry` undefined = remove it. */
interface Change {
  id: string;
  entry: ProgressEntry | undefined;
}

/** Writes of one entry that have not finished yet. */
interface PendingWrite {
  /** Settles after the newest write; the next write of the same entry waits for it. */
  last: Promise<unknown>;
  /** What the repository holds, i.e. what to go back to when the newest write fails. */
  stored: ProgressEntry | undefined;
}

/**
 * Single source of truth for tracked progress.
 * Updates are optimistic; persistence is delegated to the injected ProgressRepository.
 */
class ProgressStore {
  private readonly entries = new SvelteMap<string, ProgressEntry>();
  private repository: ProgressRepository = new LocalProgressRepository();
  private readonly pending = new Map<string, PendingWrite>();
  private saving = 0;
  private connection = 0;

  status = $state<Status>('loading');
  error = $state<string | null>(null);
  storageLabel = $state(this.repository.label);
  /** Viewing a share link – checkmarks cannot be changed. */
  readOnly = $state(false);
  /** False until the entries are read. Changes are ignored until then: made over an empty list they would overwrite real data. */
  loaded = $state(false);

  /** Switches to another repository and loads it. Returns false when that failed (nothing is loaded then). */
  async connect(open: () => Promise<ProgressRepository>): Promise<boolean> {
    const connection = ++this.connection;
    this.loaded = false;
    this.status = 'loading';
    try {
      const repository = await open();
      const all = await repository.loadAll();
      if (connection !== this.connection) return true; // a newer connect took over
      this.repository = repository;
      this.storageLabel = repository.label;
      this.readOnly = repository.readOnly ?? false;
      this.pending.clear();
      this.entries.clear();
      for (const entry of all) this.entries.set(progressId(entry.kind, entry.key), entry);
      this.loaded = true;
      this.error = null;
      this.status = this.saving > 0 ? 'saving' : 'idle';
      return true;
    } catch (e) {
      if (connection !== this.connection) return true;
      this.entries.clear();
      this.fail(e);
      return false;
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
    await this.write(
      added.map((entry) => ({ id: progressId(entry.kind, entry.key), entry })),
      (repository) => repository.saveMany(added)
    );
  }

  /** Number of keys of `kind` (optionally limited to `keys`) that are present. */
  countOf(kind: ProgressKind, keys: string[]): number {
    return keys.reduce((n, key) => n + (this.has(kind, key) ? 1 : 0), 0);
  }

  async set(kind: ProgressKind, key: string, value: number, meta: Record<string, string> | null = null) {
    const entry = value > 0 ? { kind, key, value, meta } : undefined;
    await this.write([{ id: progressId(kind, key), entry }], (repository) =>
      entry ? repository.save(entry) : repository.remove(kind, key)
    );
  }

  toggle(kind: ProgressKind, key: string) {
    return this.set(kind, key, this.has(kind, key) ? 0 : 1);
  }

  /**
   * Shows the changes at once and stores them. Writes of the same entry run one after another, so with fast clicks
   * the last value is also the one that ends up stored; different entries are written in parallel.
   */
  private async write(changes: Change[], action: (repository: ProgressRepository) => Promise<void>) {
    if (this.readOnly || !this.loaded || changes.length === 0) return;
    const repository = this.repository;
    const earlier = changes.map(({ id }) => this.pending.get(id)?.last);
    const run = Promise.all(earlier).then(() => action(repository));
    const last = run.catch(() => {});
    const writes = changes.map(({ id, entry }) => {
      const pending = this.pending.get(id) ?? { last, stored: this.entries.get(id) };
      pending.last = last;
      this.pending.set(id, pending);
      this.show(id, entry);
      return { id, entry, pending };
    });

    if (this.saving++ === 0) this.error = null;
    this.status = 'saving';
    try {
      await run;
      for (const { entry, pending } of writes) pending.stored = entry;
    } catch (e) {
      // Only the newest write of an entry decides what is shown; after switching repositories none of them does.
      const newest = writes.filter(({ id, pending }) => this.pending.get(id) === pending && pending.last === last);
      for (const { id, pending } of newest) this.show(id, pending.stored);
      if (newest.length > 0) this.fail(e);
    } finally {
      for (const { id, pending } of writes)
        if (this.pending.get(id) === pending && pending.last === last) this.pending.delete(id);
      this.saving--;
      if (this.saving === 0 && this.loaded) this.status = this.error ? 'error' : 'idle';
    }
  }

  private show(id: string, entry: ProgressEntry | undefined) {
    if (entry) this.entries.set(id, entry);
    else this.entries.delete(id);
  }

  private fail(e: unknown) {
    this.status = 'error';
    this.error = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String(e.message) : String(e);
  }
}

export const progress = new ProgressStore();
