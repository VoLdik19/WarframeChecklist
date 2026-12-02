import { itemData } from '#lib/services/items/ItemDataRepository.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => ({ groups: await itemData.mods(fetch) });
