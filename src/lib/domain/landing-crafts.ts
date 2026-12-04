import { progress } from '#lib/stores/progress.svelte.ts';
import type { LandingCraft } from '#lib/types/items.ts';

/**
 * Progress keys of a craft: one per Foundry part, or a single "owned" key for crafts without parts (Liset, Skaut).
 */
export const craftKeys = (craft: LandingCraft) =>
  craft.parts.length > 0 ? craft.parts.map((p) => p.id) : [`${craft.id}/owned`];

export const hasCraftKey = (key: string) => progress.has('landing_part', key);

export const isCraftComplete = (craft: LandingCraft) => craftKeys(craft).every(hasCraftKey);

export function craftTotals(crafts: LandingCraft[]) {
  const keys = crafts.flatMap(craftKeys);
  return { done: progress.countOf('landing_part', keys), total: keys.length };
}

export const toggleCraftKey = (key: string) => progress.toggle('landing_part', key);

/** Marks every part as collected, or clears the craft if it is already complete. */
export function toggleWholeCraft(craft: LandingCraft) {
  const value = isCraftComplete(craft) ? 0 : 1;
  return Promise.all(craftKeys(craft).map((key) => progress.set('landing_part', key, value)));
}

/** Search text: craft name, ability and part names. */
export const craftSearchText = (craft: LandingCraft) =>
  [craft.name, craft.ability?.name ?? '', ...craft.parts.map((p) => p.name)].join(' ');
