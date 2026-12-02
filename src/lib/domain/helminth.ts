import { progress } from '#lib/stores/progress.svelte.ts';
import type { HelminthFrame } from '#lib/types/items.ts';

/** Ability granted by the frame: curated value, or the one the user picked for uncurated frames. */
export const grantedAbility = (frame: HelminthFrame): string | null =>
  frame.ability ?? progress.meta('subsumed', frame.id)?.ability ?? null;

export const isSubsumed = (frame: HelminthFrame) => progress.has('subsumed', frame.id);

export function setSubsumed(frame: HelminthFrame, subsumed: boolean, chosenAbility?: string) {
  const ability = frame.ability ? null : (chosenAbility ?? progress.meta('subsumed', frame.id)?.ability);
  return progress.set('subsumed', frame.id, subsumed ? 1 : 0, ability ? { ability } : null);
}
