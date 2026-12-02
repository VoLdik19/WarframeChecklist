import { progress } from '#lib/stores/progress.svelte.ts';
import type { GrantedAbility, HelminthFrame } from '#lib/types/items.ts';

/** Whether the ability list is curated; otherwise the user picks the ability themselves. */
export const isCurated = (frame: HelminthFrame) => frame.grants.length > 0;

/** Abilities granted by the frame: curated list, or the single one the user picked for uncurated frames. */
export function grantedAbilities(frame: HelminthFrame): GrantedAbility[] {
  if (isCurated(frame)) return frame.grants;
  const chosen = progress.meta('subsumed', frame.id)?.ability;
  const ability = chosen ? frame.abilities.find((a) => a.name === chosen) : undefined;
  return ability ? [{ ...ability, source: null }] : [];
}

export const isSubsumed = (frame: HelminthFrame) => progress.has('subsumed', frame.id);

export function setSubsumed(frame: HelminthFrame, subsumed: boolean, chosenAbility?: string) {
  const ability = isCurated(frame) ? null : (chosenAbility ?? progress.meta('subsumed', frame.id)?.ability);
  return progress.set('subsumed', frame.id, subsumed ? 1 : 0, ability ? { ability } : null);
}
