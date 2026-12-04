/** Case/diacritics-insensitive matching used by all tracker filters. */
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

/** Every word of the query must appear in the text, in any order ("ash neuro" matches "Ash Prime … Neuroptics"). */
export function matchesQuery(text: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalize(text);
  return words.every((word) => haystack.includes(word));
}

/** Shared list filtering for all trackers: text query + completion state. */
export function filterTracked<T extends { name: string }>(
  items: T[],
  query: string,
  filter: 'all' | 'missing' | 'done',
  isDone: (item: T) => boolean,
  /** Text the query is matched against; defaults to the item name. */
  searchText: (item: T) => string = (item) => item.name
): T[] {
  return items.filter((item) => matchesQuery(searchText(item), query) && (filter === 'all' || (filter === 'done') === isDone(item)));
}
