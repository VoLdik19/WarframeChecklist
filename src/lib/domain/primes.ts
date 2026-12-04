import type { PrimeItem, PrimePart } from '#lib/types/items.ts';
import { progress } from '#lib/stores/progress.svelte.ts';

/** Domain rules for prime part tracking (kept out of components – Single Responsibility). */
export const ownedParts = (part: PrimePart) => Math.min(progress.value('prime_part', part.id), part.required);

export const isPartComplete = (part: PrimePart) => ownedParts(part) >= part.required;

export const isPrimeComplete = (item: PrimeItem) => item.parts.every(isPartComplete);

export function partTotals(items: PrimeItem[]) {
  let done = 0;
  let total = 0;
  for (const item of items)
    for (const part of item.parts) {
      done += ownedParts(part);
      total += part.required;
    }
  return { done, total };
}

export const setPartCount = (part: PrimePart, value: number) =>
  progress.set('prime_part', part.id, Math.max(0, Math.min(part.required, value)));

/** Marks every part as owned, or clears the item if it is already complete. */
export function toggleWholeItem(item: PrimeItem) {
  const complete = isPrimeComplete(item);
  return Promise.all(item.parts.map((p) => setPartCount(p, complete ? 0 : p.required)));
}

/** Search text for a prime item: its name plus part names, so "ash neuroptics" finds the right card. */
export const primeSearchText = (item: PrimeItem) => [item.name, ...item.parts.map((p) => p.name)].join(' ');
