import { itemData } from '#lib/services/items/ItemDataRepository.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => {
  const [primes, mastery, helminth, mods] = await Promise.all([
    itemData.primes(fetch),
    itemData.mastery(fetch),
    itemData.helminth(fetch),
    itemData.mods(fetch)
  ]);
  return { primes, mastery, helminth, mods };
};
