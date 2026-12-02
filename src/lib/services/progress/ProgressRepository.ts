import type { ProgressEntry, ProgressKind } from '#lib/types/progress.ts';

/** Persistence contract for user progress (Interface Segregation: just what the store needs). */
export interface ProgressRepository {
  readonly label: string;
  loadAll(): Promise<ProgressEntry[]>;
  save(entry: ProgressEntry): Promise<void>;
  remove(kind: ProgressKind, key: string): Promise<void>;
}
