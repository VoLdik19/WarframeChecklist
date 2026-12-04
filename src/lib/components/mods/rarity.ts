import type { ModEntry } from '#lib/types/items.ts';

/**
 * The rarity is shown only as the colour of the mod name, like in game (bronze / silver / gold / Legendary violet).
 * Galvanized and Archon mods get their own colour (grey, red) so the families stand out, even though the game
 * files list them as Rare / Legendary.
 */
export const RARITY_COLOR: Record<string, string> = {
  Common: 'text-amber-600',
  Uncommon: 'text-slate-300',
  Rare: 'text-gold-300',
  Legendary: 'text-violet-300',
  /** Metallic grey gradient, so it reads as "galvanized steel" rather than muted helper text. */
  Galvanized: 'bg-linear-to-r from-zinc-200 via-zinc-400 to-zinc-500 bg-clip-text text-transparent',
  Archon: 'text-red-400'
};

export const RARITIES = Object.keys(RARITY_COLOR);

/** Rarity used for the colour: the mod family (Galvanized …, Archon …) wins over the in-game rarity. */
export function displayRarity(mod: ModEntry): string {
  if (mod.name.startsWith('Galvanized ')) return 'Galvanized';
  if (mod.name.startsWith('Archon ')) return 'Archon';
  return mod.rarity;
}

export const rarityColor = (mod: ModEntry) => RARITY_COLOR[displayRarity(mod)] ?? 'text-slate-200';
