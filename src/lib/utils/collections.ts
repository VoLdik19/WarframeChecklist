/** Every item across all tabs, de-duplicated by id and sorted by name (the "Everything" tabs). */
export function mergeTabItems<T extends { id: string; name: string }>(tabs: { items: T[] }[]): T[] {
  const byId = new Map(tabs.flatMap((tab) => tab.items.map((item) => [item.id, item] as const)));
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
