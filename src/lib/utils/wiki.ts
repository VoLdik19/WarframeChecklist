const WIKI = 'https://wiki.warframe.com';

/**
 * Link to an item's page on the official Warframe wiki.
 * Uses the wiki's "Go" search: it opens the exact page when one exists (also fixing capitalisation such as
 * "Bane Of" vs "Bane of"), otherwise it shows search results instead of a dead link.
 */
export function wikiUrl(name: string): string {
  const params = new URLSearchParams({ search: name, title: 'Special:Search', go: 'Go' });
  return `${WIKI}/index.php?${params}`;
}
