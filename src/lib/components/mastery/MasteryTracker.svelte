<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { MasteryItem } from '#lib/types/items.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';

  interface Props {
    items: MasteryItem[];
    /** Heading of the completion bar, e.g. "Warframes: mastered". */
    label: string;
  }

  let { items, label }: Props = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  const isMastered = (item: MasteryItem) => progress.has('mastered', item.id);
  /** default: category order; name: A–Z; mastery: not yet mastered first, each part A–Z. */
  let sort = $state<'default' | 'name' | 'mastery'>('default');
  const sortOptions = $derived([
    { value: 'default', label: t('sort.default') },
    { value: 'name', label: t('sort.name') },
    { value: 'mastery', label: t('sort.mastery') }
  ]);
  const byName = (a: MasteryItem, b: MasteryItem) => a.name.localeCompare(b.name);
  const visible = $derived.by(() => {
    const list = filterTracked(items, query, filter, isMastered);
    if (sort === 'name') return [...list].sort(byName);
    if (sort === 'mastery') return [...list].sort((a, b) => Number(isMastered(a)) - Number(isMastered(b)) || byName(a, b));
    return list;
  });
  const done = $derived(progress.countOf('mastered', items.map((i) => i.id)));
</script>

<!-- Search + filter + tile grid shared by the per-category tabs and the "Everything" tab. -->
<CompletionHeader {label} {done} total={items.length} />
<TrackerToolbar bind:query bind:filter bind:sort {sortOptions} placeholder={t('mastery.search')} />
<TrackerGrid items={visible} emptyText={t('common.noMatch')}>
  {#snippet item(entry)}
    <TrackableTile name={entry.name} image={entry.image} wikiName={entry.name} checked={isMastered(entry)} onToggle={() => progress.toggle('mastered', entry.id)} />
  {/snippet}
</TrackerGrid>
