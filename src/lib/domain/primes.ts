import type { PrimeItem, PrimePart } from '#lib/types/items.ts';
import { progress } from '#lib/stores/progress.svelte.ts';

/** Domain rules for prime part tracking (kept out of components – Single Responsibility). */
export const ownedParts = (part: PrimePart) => Math.min(progress.value('prime_part', part.id), part.required);

export const isPartComplete = (part: PrimePart) => ownedParts(part) >= part.required;

/** Crafted items: the parts were used up, so the card turns into a ducat tracker for extra drops. */
const craftedKey = (item: PrimeItem) => `${item.id}/crafted`;
export const isCrafted = (item: PrimeItem) => progress.has('prime_part', craftedKey(item));

/** Extra copies of a part you dropped (beyond the recipe) – the ducat calculator counts these. */
const extraKey = (part: PrimePart) => `${part.id}/extra`;
export const EXTRA_MAX = 999;
export const extraCount = (part: PrimePart) => progress.value('prime_part', extraKey(part));
export const setExtraCount = (part: PrimePart, value: number) =>
  progress.set('prime_part', extraKey(part), Math.max(0, Math.min(EXTRA_MAX, value)));

/** Ducats you could get for the extra parts of the given items. */
export function surplus(items: PrimeItem[]) {
  let parts = 0;
  let ducats = 0;
  for (const item of items)
    for (const part of item.parts) {
      if (part.ducats === null) continue;
      const count = extraCount(part);
      parts += count;
      ducats += count * part.ducats;
    }
  return { parts, ducats };
}

export const hasSurplus = (item: PrimeItem) => surplus([item]).parts > 0;

export const isPrimeComplete = (item: PrimeItem) => isCrafted(item) || item.parts.every(isPartComplete);

export function partTotals(items: PrimeItem[]) {
  let done = 0;
  let total = 0;
  for (const item of items)
    for (const part of item.parts) {
      done += isCrafted(item) ? part.required : ownedParts(part);
      total += part.required;
    }
  return { done, total };
}

export const setPartCount = (part: PrimePart, value: number) =>
  progress.set('prime_part', part.id, Math.max(0, Math.min(part.required, value)));

/** "Crafted": all parts count as owned and the card switches to the ducat tracker; again = back to collecting. */
export function toggleCrafted(item: PrimeItem) {
  if (isCrafted(item)) return progress.set('prime_part', craftedKey(item), 0);
  return Promise.all([...item.parts.map((p) => setPartCount(p, p.required)), progress.set('prime_part', craftedKey(item), 1)]);
}

export type CraftFilter = 'all' | 'crafted' | 'notCrafted' | 'ducats';

export function passesCraftFilter(item: PrimeItem, filter: CraftFilter) {
  if (filter === 'crafted') return isCrafted(item);
  if (filter === 'notCrafted') return !isCrafted(item);
  if (filter === 'ducats') return hasSurplus(item);
  return true;
}

/** Search text for a prime item: its name plus part names, so "ash neuroptics" finds the right card. */
export const primeSearchText = (item: PrimeItem) => [item.name, ...item.parts.map((p) => p.name)].join(' ');

/** Parts still missing (a 2× Blade with one owned counts as 1). */
export const missingParts = (item: PrimeItem) => item.parts.reduce((n, p) => n + p.required - ownedParts(p), 0);

export type PrimeSort = 'default' | 'name' | 'fewest';

/**
 * `fewest`: items you are closest to finishing first (e.g. to trade for the last part); finished items go last.
 * Ties and `name` are alphabetical; `default` keeps the category order.
 */
export function sortPrimes(items: PrimeItem[], sort: PrimeSort): PrimeItem[] {
  if (sort === 'default') return items;
  const byName = (a: PrimeItem, b: PrimeItem) => a.name.localeCompare(b.name);
  if (sort === 'name') return [...items].sort(byName);
  const rank = (item: PrimeItem) => (isCrafted(item) ? 0 : missingParts(item)) || Number.MAX_SAFE_INTEGER;
  return [...items].sort((a, b) => rank(a) - rank(b) || byName(a, b));
}
