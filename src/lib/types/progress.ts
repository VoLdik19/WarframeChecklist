/** Kind of tracked progress. A new kind must also be added to the `kind` check in the Supabase migrations. */
export const PROGRESS_KINDS = ['prime_part', 'mastered', 'subsumed', 'mod', 'landing_part', 'note'] as const;
export type ProgressKind = (typeof PROGRESS_KINDS)[number];

export interface ProgressEntry {
  kind: ProgressKind;
  key: string;
  /** Count for prime parts, 1 for boolean flags. */
  value: number;
  /** Optional extra payload (e.g. the chosen Helminth ability). */
  meta?: Record<string, string> | null;
}

export const progressId = (kind: ProgressKind, key: string) => `${kind}:${key}`;
