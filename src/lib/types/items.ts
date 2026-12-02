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
  ducats: number;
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
}

export interface ModGroup {
  id: string;
  label: string;
  description: string;
  mods: ModEntry[];
}

export type PrimeTab = TabDefinition<PrimeItem>;
export type MasteryTab = TabDefinition<MasteryItem>;
