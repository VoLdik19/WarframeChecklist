import type { IconName } from '#lib/components/ui/icons.ts';

export interface NavLink {
  href: string;
  label: string;
  icon: IconName;
}

/** Main sections. The account page is reached through the account button in the header. */
export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'Přehled', icon: 'dashboard' },
  { href: '/primes', label: 'Prime parts', icon: 'prime' },
  { href: '/mastery', label: 'Mastery', icon: 'mastery' },
  { href: '/helminth', label: 'Helminth', icon: 'helminth' },
  { href: '/mods', label: 'Mody', icon: 'mods' }
];
