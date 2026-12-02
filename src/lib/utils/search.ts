/** Case/diacritics-insensitive "contains" match used by all tracker filters. */
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

export function matchesQuery(text: string, query: string): boolean {
  const q = normalize(query.trim());
  return q === '' || normalize(text).includes(q);
}

/** Shared list filtering for all trackers: text query + completion state. */
export function filterTracked<T extends { name: string }>(
  items: T[],
  query: string,
  filter: 'all' | 'missing' | 'done',
  isDone: (item: T) => boolean
): T[] {
  return items.filter((item) => matchesQuery(item.name, query) && (filter === 'all' || (filter === 'done') === isDone(item)));
}
