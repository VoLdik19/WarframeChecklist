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
  /** Where it can be ticked: the item id and its tab (primes, mastery) or mod group – null for relics. */
  target: { id: string; scope: string } | null;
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
  const primes = new Map(catalog.primes.flatMap((tab) => tab.items.map((i) => [i.id, { item: i, tab: tab.id }] as const)));
  const mastery = new Map(catalog.mastery.flatMap((tab) => tab.items.map((i) => [i.id, { item: i, tab: tab.id }] as const)));
  // A mod can be in two groups (Crash Course: Eidolon and Baro) – the one with Baro's price wins.
  const mods = new Map<string, { mod: ModGroup['mods'][number]; group: string }>();
  for (const group of catalog.mods)
    for (const mod of group.mods) if (!mods.has(mod.id) || mod.baro) mods.set(mod.id, { mod, group: group.id });
  // Relic name → the prime parts it drops.
  const relicParts = new Map<string, { item: PrimeItem; part: PrimePart }[]>();
  for (const { item } of primes.values())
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
        const found = primes.get(id);
        if (!found) return null;
        return { kind, name: found.item.name, missing: !isPrimeComplete(found.item), target: { id, scope: found.tab } };
      }
      case 'mod': {
        const found = mods.get(id);
        if (!found) return null;
        return { kind, name: found.mod.name, missing: !progress.has('mod', id), target: { id, scope: found.group } };
      }
      case 'weapon':
      case 'mastery': {
        const found = mastery.get(id);
        if (!found) return null;
        return { kind, name: found.item.name, missing: !progress.has('mastered', id), target: { id, scope: found.tab } };
      }
      case 'relic': {
        const drops = relicParts.get(id) ?? [];
        const missing = drops.some(({ item, part }) => !isCrafted(item) && !isPartComplete(part));
        return { kind, name: id, missing, target: null };
      }
      default:
        return null;
    }
  };
}
