<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { MasteryItem } from '#lib/types/items.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  const isMastered = (item: MasteryItem) => progress.has('mastered', item.id);
  const visible = $derived(data.tab ? filterTracked(data.tab.items, query, filter, isMastered) : []);
  const done = $derived(data.tab ? progress.countOf('mastered', data.tab.items.map((i) => i.id)) : 0);
</script>

{#if !data.tab}
  <StatusMessage kind="empty" message={t('mastery.emptyCategory')} />
{:else}
  <CompletionHeader label={t('mastery.mastered', { label: data.tab.label })} {done} total={data.tab.items.length} />
  <TrackerToolbar bind:query bind:filter placeholder={t('mastery.search')} />
  <TrackerGrid items={visible} emptyText={t('common.noMatch')}>
    {#snippet item(entry)}
      <TrackableTile name={entry.name} image={entry.image} wikiName={entry.name} checked={isMastered(entry)} onToggle={() => progress.toggle('mastered', entry.id)} />
    {/snippet}
  </TrackerGrid>
{/if}
