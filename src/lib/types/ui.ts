export type BadgeTone = 'neutral' | 'gold' | 'success' | 'danger' | 'info' | 'warm' | 'cold' | 'night';

export interface TabLink {
  href: string;
  label: string;
  hint?: string;
  /** Active only on an exact path match (index tabs). */
  exact?: boolean;
}

export type CompletionFilter = 'all' | 'missing' | 'done';

export const COMPLETION_FILTERS: { value: CompletionFilter; label: string }[] = [
  { value: 'all', label: 'Vše' },
  { value: 'missing', label: 'Chybí' },
  { value: 'done', label: 'Hotovo' }
];

export function passesFilter(filter: CompletionFilter, done: boolean): boolean {
  return filter === 'all' || (filter === 'done') === done;
}

export interface MissionRow {
  title: string;
  node: string;
  detail?: string;
}
