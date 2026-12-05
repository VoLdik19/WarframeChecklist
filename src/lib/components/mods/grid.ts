/** Dense grid for text-only mod tiles of a group without sub-groups: up to 5 per row, 2 on phones. */
export const MOD_GRID_COLUMNS = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

/**
 * Primed (Baro) tiles carry three lines and long names ("Primed Sniper Ammo Mutation"): at most 3 per row,
 * so names stay on one line and all tiles are the same size.
 */
export const BARO_GRID_COLUMNS = 'grid-cols-2 lg:grid-cols-3';

/** Mods inside one sub-group column are a simple vertical list. */
export const SECTION_LIST_COLUMNS = 'grid-cols-1';

/**
 * Sub-groups (Skupina A/B/C, Warframe/Primary/…) sit side by side as columns.
 * Literal class strings per count so Tailwind can see them; phones always get one column.
 */
const SECTION_COLUMNS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
  6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6'
};

export const sectionColumns = (count: number) => SECTION_COLUMNS[Math.min(Math.max(count, 1), 6)];
