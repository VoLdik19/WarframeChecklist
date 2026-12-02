import { progress } from '#lib/stores/progress.svelte.ts';
import type { HelminthFrame, MasteryTab, ModGroup, PrimeTab } from '#lib/types/items.ts';
import { completion, type Completion } from '#lib/utils/progress.ts';
import { isPrimeComplete } from './primes';

/** Aggregated completion numbers for the dashboard / overview tiles. */
export const primeTabCompletion = (tab: PrimeTab): Completion =>
  completion(tab.items.filter(isPrimeComplete).length, tab.items.length);

export const masteryTabCompletion = (tab: MasteryTab): Completion =>
  completion(progress.countOf('mastered', tab.items.map((i) => i.id)), tab.items.length);

export const helminthCompletion = (frames: HelminthFrame[]): Completion =>
  completion(progress.countOf('subsumed', frames.map((f) => f.id)), frames.length);

export const modsCompletion = (groups: ModGroup[]): Completion => {
  const ids = groups.flatMap((g) => g.mods.map((m) => m.id));
  const unique = [...new Set(ids)];
  return completion(progress.countOf('mod', unique), unique.length);
};

export const sumCompletion = (parts: Completion[]): Completion =>
  completion(
    parts.reduce((n, p) => n + p.done, 0),
    parts.reduce((n, p) => n + p.total, 0)
  );
