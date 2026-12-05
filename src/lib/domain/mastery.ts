import { progress } from '#lib/stores/progress.svelte.ts';
import type { MasteryTab } from '#lib/types/items.ts';

/** MR N needs 2 500 × N² mastery XP (MR 30 = 2 250 000); every Legendary rank after that 147 500 more (wiki). */
const xpForRank = (rank: number) => (rank <= 30 ? 2500 * rank * rank : 2_250_000 + (rank - 30) * 147_500);

export interface MasteryEstimate {
  xp: number;
  /** 0–30, then 31+ = Legendary 1+. */
  rank: number;
  /** XP the next rank needs in total, and how far into the current rank you are (0–100). */
  nextXp: number;
  percent: number;
}

/** Mastery rank you would have from the checked items alone (star chart, junctions and intrinsics not included). */
export function estimateMastery(tabs: MasteryTab[]): MasteryEstimate {
  const seen = new Set<string>();
  let xp = 0;
  for (const item of tabs.flatMap((tab) => tab.items)) {
    if (seen.has(item.id) || !progress.has('mastered', item.id)) continue;
    seen.add(item.id);
    xp += item.xp ?? 0;
  }
  let rank = 0;
  while (xpForRank(rank + 1) <= xp) rank++;
  const from = xpForRank(rank);
  const nextXp = xpForRank(rank + 1);
  return { xp, rank, nextXp, percent: Math.floor(((xp - from) / (nextXp - from)) * 100) };
}

/** "MR 18", or "Legendary 2" past MR 30. */
export const rankLabel = (rank: number) => (rank > 30 ? `Legendary ${rank - 30}` : `MR ${rank}`);
