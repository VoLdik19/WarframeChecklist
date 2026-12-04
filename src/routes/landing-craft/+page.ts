import { itemData } from '#lib/services/items/ItemDataRepository.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => ({ crafts: await itemData.landingCrafts(fetch) });
