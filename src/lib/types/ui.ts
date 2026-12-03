import type { MessageKey } from '#lib/i18n/index.svelte.ts';

export type BadgeTone = 'neutral' | 'gold' | 'success' | 'danger' | 'info' | 'warm' | 'cold' | 'night';

export interface TabLink {
  href: string;
  label: string;
  hint?: string;
  /** Active only on an exact path match (index tabs). */
  exact?: boolean;
}

export type CompletionFilter = 'all' | 'missing' | 'done';

export const COMPLETION_FILTERS: { value: CompletionFilter; label: MessageKey }[] = [
  { value: 'all', label: 'common.all' },
  { value: 'missing', label: 'common.missing' },
  { value: 'done', label: 'common.done' }
];

export function passesFilter(filter: CompletionFilter, done: boolean): boolean {
  return filter === 'all' || (filter === 'done') === done;
}

export interface MissionRow {
  title: string;
  node: string;
  detail?: string;
}
