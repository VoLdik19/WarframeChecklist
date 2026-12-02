/**
 * Tab definitions shared by the data build script (Node) and the app (Prime parts + Mastery).
 * Plain JS so scripts/build-data.mjs can import it without a TS toolchain.
 */

/** @type {{ id: string, label: string }[]} */
export const ITEM_TABS = [
  { id: 'warframes', label: 'Warframes' },
  { id: 'primary', label: 'Primary' },
  { id: 'secondary', label: 'Secondary' },
  { id: 'melee', label: 'Melee' },
  { id: 'archwing', label: 'Archwing' },
  { id: 'companions', label: 'Companions' },
  { id: 'necramechs', label: 'Necramechs' },
  { id: 'modular', label: 'Modular' }
];
