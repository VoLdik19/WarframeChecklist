import type { MasteryTab, ModGroup, PrimeItem, PrimePart, PrimeTab } from '#lib/types/items.ts';
import type { VoidTrader } from '#lib/types/worldstate.ts';
import { progress } from '#lib/stores/progress.svelte.ts';
import { isCrafted, isPartComplete, isPrimeComplete } from './primes.ts';

/**
 * Build-time map (static/data/store-index.json): last segment of an item path (or the full path, when two items share
 * the segment) → "p:<id>" | "m:<id>" | "w:<id>" | "x:<id>" | "r:<relic>".
 */
export type StoreIndex = Record<string, string>;

/** `weapon` is a mastery item that is a weapon; `mastery` covers the rest (frames, sentinels…). */
export type StockKind = 'prime' | 'mod' | 'weapon' | 'mastery' | 'relic';

/** A trader's stock entry matched to something the app tracks. */
export interface StockMatch {
  kind: StockKind;
  /** Name as the app shows it ("Epitaph Prime" instead of the store's "Prime Epitaph Sidearm Weapon"). */
  name: string;
  /** You don't have it yet – for a relic: it drops a part you still need. */
  missing: boolean;
}

export interface TraderCatalog {
  primes: PrimeTab[];
  mods: ModGroup[];
  mastery: MasteryTab[];
}

type TraderEntry = VoidTrader['inventory'][number] & { uniqueName?: string };

const KINDS: Record<string, StockKind> = { p: 'prime', m: 'mod', w: 'weapon', x: 'mastery', r: 'relic' };

/** Returns a function that recognises trader stock; the "missing" state stays reactive to progress changes. */
export function stockMatcher(index: StoreIndex, catalog: TraderCatalog) {
  const primes = new Map(catalog.primes.flatMap((tab) => tab.items).map((i) => [i.id, i]));
  const mods = new Map(catalog.mods.flatMap((g) => g.mods).map((m) => [m.id, m]));
  const mastery = new Map(catalog.mastery.flatMap((tab) => tab.items).map((i) => [i.id, i]));
  // Relic name → the prime parts it drops.
  const relicParts = new Map<string, { item: PrimeItem; part: PrimePart }[]>();
  for (const item of primes.values())
    for (const part of item.parts)
      for (const relic of part.relics ?? []) {
        const list = relicParts.get(relic.name) ?? [];
        list.push({ item, part });
        relicParts.set(relic.name, list);
      }

  return (entry: TraderEntry): StockMatch | null => {
    // Stock paths carry "/StoreItems" ("/Lotus/StoreItems/Upgrades/…" for "/Lotus/Upgrades/…").
    const path = entry.uniqueName?.replace('/StoreItems/', '/');
    const value = path ? (index[path] ?? index[path.split('/').pop()!]) : undefined;
    if (!value) return null;
    const kind = KINDS[value[0]];
    const id = value.slice(2);
    switch (kind) {
      case 'prime': {
        const item = primes.get(id);
        return item ? { kind, name: item.name, missing: !isPrimeComplete(item) } : null;
      }
      case 'mod': {
        const mod = mods.get(id);
        return mod ? { kind, name: mod.name, missing: !progress.has('mod', mod.id) } : null;
      }
      case 'weapon':
      case 'mastery': {
        const item = mastery.get(id);
        return item ? { kind, name: item.name, missing: !progress.has('mastered', item.id) } : null;
      }
      case 'relic': {
        const drops = relicParts.get(id) ?? [];
        const missing = drops.some(({ item, part }) => !isCrafted(item) && !isPartComplete(part));
        return { kind, name: id, missing };
      }
      default:
        return null;
    }
  };
}
