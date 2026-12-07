import type { LocalizedText } from '#lib/i18n/index.svelte.ts';

/** Shapes of the slim JSON bundle produced by scripts/build-data.mjs. */

export interface TabDefinition<T> {
  id: string;
  label: string;
  items: T[];
}

export interface PrimePart {
  id: string;
  name: string;
  image: string | null;
  /** How many of this part the recipe needs (e.g. 2× Blade). */
  required: number;
  /** Ducat value; null for whole prime weapons used in the recipe (Bronco Prime for Akbronco Prime). */
  ducats: number | null;
  /** Relics the part drops from, unvaulted first. */
  relics: PartRelic[];
}

export interface PartRelic {
  /** "Axi A7" */
  name: string;
  /** Rarity of the part in that relic (Common / Uncommon / Rare). */
  rarity: string | null;
  vaulted: boolean;
}

export interface PrimeItem {
  id: string;
  name: string;
  image: string | null;
  vaulted: boolean;
  parts: PrimePart[];
}

export interface MasteryItem {
  id: string;
  name: string;
  image: string | null;
  isPrime: boolean;
  /** Mastery XP for maxing the item (3 000 weapon, 6 000 frame, 4 000 Kuva/Tenet/Coda, 8 000 Necramech). */
  xp: number;
}

export interface Ability {
  name: string;
  description: string;
}

export interface GrantedAbility extends Ability {
  /** Which part of the frame grants it, e.g. "Sirius" / "Orion"; `null` for ordinary frames. */
  source: string | null;
}

export interface HelminthFrame {
  id: string;
  name: string;
  image: string | null;
  /** Abilities granted by subsuming (usually one); empty when not curated yet. */
  grants: GrantedAbility[];
  abilities: Ability[];
}

export interface ModEntry {
  id: string;
  name: string;
  image: string | null;
  rarity: string;
  type: string;
  /** Id of the ModSection it belongs to (null when the group has no sections). */
  section: string | null;
  /** Drop chances in percent; `label` is the rotation (Arbitrations), null for a single chance. Empty = none known. */
  chances: { label: string | null; percent: number }[];
  /** Baro Ki'Teer price (fixed per item). */
  baro: { ducats: number; credits: number; lastVisit: string | null } | null;
  /** Price or condition instead of a chance, e.g. "20 Vitus Essence", "40 Stock", "25 points". */
  note: LocalizedText | string | null;
}

export interface ModSection {
  id: string;
  label: LocalizedText | string;
  /** Short extra info shown next to the heading (e.g. which planets drop it). */
  hint?: LocalizedText | string;
}

export interface ModGroup {
  id: string;
  label: LocalizedText | string;
  description: LocalizedText | string;
  /** Optional split into headed sub-lists; empty = one flat list. */
  sections: ModSection[];
  /** Whether each section can be collapsed on its own (Nightmare, Specter). */
  collapsibleSections: boolean;
  /** `columns`: sub-groups side by side; `stacked`: one under another, each a multi-column grid. */
  sectionLayout: 'columns' | 'stacked';
  mods: ModEntry[];
}

export interface LandingCraftPart {
  id: string;
  name: string;
  image: string | null;
}

export interface LandingCraft {
  id: string;
  name: string;
  image: string | null;
  /** Air Support ability the craft unlocks; null when not curated yet. */
  ability: { name: string; description: LocalizedText } | null;
  /** Foundry parts; empty for crafts you simply own (Liset, Skaut). */
  parts: LandingCraftPart[];
}

export type PrimeTab = TabDefinition<PrimeItem>;
export type MasteryTab = TabDefinition<MasteryItem>;
