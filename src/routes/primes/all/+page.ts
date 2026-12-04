import { mergeTabItems } from '#lib/utils/collections.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent }) => {
  const { tabs } = await parent();
  return { items: mergeTabItems(tabs) };
};
