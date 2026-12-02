import { itemData } from '#lib/services/items/ItemDataRepository.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ fetch }) => ({ tabs: await itemData.mastery(fetch) });
