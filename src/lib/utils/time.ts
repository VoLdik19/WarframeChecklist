import { i18n } from '#lib/i18n/index.svelte.ts';

/** Milliseconds remaining until `iso` (never negative). */
export function msUntil(iso: string, now: number): number {
  return Math.max(0, new Date(iso).getTime() - now);
}

/** Formats a duration like `2d 4h 03m` / `12m 05s`. */
export function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (d > 0) return `${d}d ${h}h ${pad(m)}m`;
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`;
  return `${m}m ${pad(s)}s`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(i18n.intl, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}

export const isActive = (activation: string, expiry: string, now: number) =>
  new Date(activation).getTime() <= now && now < new Date(expiry).getTime();
