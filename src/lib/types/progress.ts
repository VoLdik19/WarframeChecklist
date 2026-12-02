/** Kind of tracked progress. New kinds need no DB migration (generic key/value table). */
export type ProgressKind = 'prime_part' | 'mastered' | 'subsumed' | 'mod';

export interface ProgressEntry {
  kind: ProgressKind;
  key: string;
  /** Count for prime parts, 1 for boolean flags. */
  value: number;
  /** Optional extra payload (e.g. the chosen Helminth ability). */
  meta?: Record<string, string> | null;
}

export const progressId = (kind: ProgressKind, key: string) => `${kind}:${key}`;
