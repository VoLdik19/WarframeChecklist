/** 24×24 stroke icon paths (outline style). Add a key to make a new icon available to <Icon>. */
export const ICONS = {
  // Four tiles of different heights.
  dashboard: 'M4 4h6v8H4zM14 4h6v5h-6zM14 13h6v7h-6zM4 16h6v4H4z',
  // Orokin hexagon with an inner hexagon.
  prime: 'M12 2.75 20 7.375v9.25L12 21.25 4 16.625v-9.25zM12 8.5l3 1.75v3.5L12 15.5l-3-1.75v-3.5z',
  // Medal: ribbon and a round badge with a star point.
  mastery: 'M8 3h8l-2.5 6M8 3l2.5 6M12 9.5a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5zM12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z',
  // Helminth: a head with two eyes on a short neck.
  helminth: 'M12 3a6.5 6.5 0 0 0-6.5 6.5c0 2.4 1.3 4.2 3 5.2V18h7v-3.3c1.7-1 3-2.8 3-5.2A6.5 6.5 0 0 0 12 3zM9.5 10.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0zM13 10.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0zM10 21h4M10.5 18v3M13.5 18v3',
  // Cut gem.
  mods: 'M7 4h10l4 5.5L12 20 3 9.5zM3 9.5h18M9.5 4 12 9.5 14.5 4M12 9.5V20M7.5 9.5 12 20l4.5-10.5',
  // Landing craft seen from above: swept wings, a notched tail with the engine, a cockpit and wing ribs.
  ship: 'M12 2.5 21 18l-5.5-1.5L12 20l-3.5-3.5L3 18zM12 6.5l1.25 3.25L12 12l-1.25-2.25zM9.5 12 6 16.75M14.5 12l3.5 4.75',
  // Page with a folded corner and lines of text.
  notes: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  chevron: 'm6 9 6 6 6-6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0'
} as const;

export type IconName = keyof typeof ICONS;
