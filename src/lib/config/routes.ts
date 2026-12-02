import { ITEM_TABS } from './item-tabs.js';

/** Prerender entries for /primes/[category] and /mastery/[category]. */
export const categoryEntries = () => ITEM_TABS.map((t) => ({ category: t.id }));
