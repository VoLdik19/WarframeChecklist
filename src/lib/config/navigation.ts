import type { IconName } from '#lib/components/ui/icons.ts';
import type { MessageKey } from '#lib/i18n/index.svelte.ts';

export interface NavLink {
  href: string;
  label: MessageKey;
  icon: IconName;
}

/** Main sections. The account page is reached through the account button in the header. */
export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'nav.overview', icon: 'dashboard' },
  { href: '/primes', label: 'nav.primes', icon: 'prime' },
  { href: '/mastery', label: 'nav.mastery', icon: 'mastery' },
  { href: '/helminth', label: 'nav.helminth', icon: 'helminth' },
  { href: '/mods', label: 'nav.mods', icon: 'mods' },
  { href: '/landing-craft', label: 'nav.landingCraft', icon: 'ship' },
  { href: '/notes', label: 'nav.notes', icon: 'notes' }
];
