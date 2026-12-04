/** 24×24 stroke icon paths (outline style). Add a key to make a new icon available to <Icon>. */
export const ICONS = {
  dashboard: 'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z',
  prime: 'M12 2 3 7v10l9 5 9-5V7zm0 5 4.5 2.5v5L12 17l-4.5-2.5v-5z',
  mastery: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zm-3.5 4.5L12 21l3.5-1.5M8.2 13.8 7 22l5-2.5 5 2.5-1.2-8.2',
  helminth: 'M12 3c4 0 7 3 7 7 0 3-2 5-4 6v3H9v-3c-2-1-4-3-4-6 0-4 3-7 7-7zm-2 7h.01M14 10h.01M10 21h4',
  mods: 'M6 3h12l2 4-8 14L4 7zm-2 4h16M9.5 3 12 7l2.5-4M12 7v14',
  ship: 'M2 14c3-1 6-4 10-9 4 5 7 8 10 9l-10 5zm10-9v14m-6-6 6 2 6-2',
  notes: 'M6 3h9l4 4v14H6zm9 0v4h4M9 11h7M9 15h7M9 19h4',
  pencil: 'M4 20h4L19 9l-4-4L4 16zm9-13 4 4',
  chevron: 'm6 9 6 6 6-6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0'
} as const;

export type IconName = keyof typeof ICONS;
