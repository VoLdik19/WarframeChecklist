/** Kind of tracked progress. A new kind must also be added to the `kind` check in the Supabase migrations. */
export type ProgressKind = 'prime_part' | 'mastered' | 'subsumed' | 'mod' | 'landing_part' | 'note';

export interface ProgressEntry {
  kind: ProgressKind;
  key: string;
  /** Count for prime parts, 1 for boolean flags. */
  value: number;
  /** Optional extra payload (e.g. the chosen Helminth ability). */
  meta?: Record<string, string> | null;
}

export const progressId = (kind: ProgressKind, key: string) => `${kind}:${key}`;
