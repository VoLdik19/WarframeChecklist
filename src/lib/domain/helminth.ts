import { HELMINTH_OWN_ABILITIES } from '#lib/config/helminth.ts';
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

/** Helminth's own abilities share the `subsumed` progress kind (no new DB kind needed), under a `helminth/` prefix. */
export const ownAbilityKey = (name: string) => `helminth/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export const hasOwnAbility = (name: string) => progress.has('subsumed', ownAbilityKey(name));

export const toggleOwnAbility = (name: string) => progress.toggle('subsumed', ownAbilityKey(name));

/** Abilities available in the Helminth: own ones + everything subsumed. Matches the in-game ability count. */
export function helminthAbilityTotals(frames: HelminthFrame[]) {
  const own = HELMINTH_OWN_ABILITIES.filter(hasOwnAbility).length;
  const fromFrames = frames.reduce((n, f) => n + (isSubsumed(f) ? Math.max(grantedAbilities(f).length, 1) : 0), 0);
  const total = HELMINTH_OWN_ABILITIES.length + frames.reduce((n, f) => n + Math.max(f.grants.length, 1), 0);
  return { done: own + fromFrames, total };
}
