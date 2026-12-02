import { itemData } from '#lib/services/items/ItemDataRepository.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch }) => ({ frames: await itemData.helminth(fetch) });
