import type { MessageKey } from '#lib/i18n/index.svelte.ts';
import type { ProgressEntry, ProgressKind } from '#lib/types/progress.ts';

/** Persistence contract for user progress (Interface Segregation: just what the store needs). */
export interface ProgressRepository {
  /** Translation key describing where progress is stored. */
  readonly label: MessageKey;
  /** Someone else's shared progress: the store ignores changes. */
  readonly readOnly?: boolean;
  loadAll(): Promise<ProgressEntry[]>;
  save(entry: ProgressEntry): Promise<void>;
  /** Saves several entries in one go (backup import). */
  saveMany(entries: ProgressEntry[]): Promise<void>;
  remove(kind: ProgressKind, key: string): Promise<void>;
}
