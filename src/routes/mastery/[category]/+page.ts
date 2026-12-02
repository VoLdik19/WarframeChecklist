import { categoryEntries } from '#lib/config/routes.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = categoryEntries;

export const load: PageLoad = async ({ params, parent }) => {
  const { tabs } = await parent();
  return { tab: tabs.find((t) => t.id === params.category) ?? null };
};
