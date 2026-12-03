<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PrimeItemCard from '#lib/components/primes/PrimeItemCard.svelte';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import { isPrimeComplete, partTotals } from '#lib/domain/primes.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  const visible = $derived(data.tab ? filterTracked(data.tab.items, query, filter, isPrimeComplete) : []);
  const totals = $derived(data.tab ? partTotals(data.tab.items) : { done: 0, total: 0 });
</script>

{#if !data.tab}
  <StatusMessage kind="empty" message={t('primes.emptyCategory')} />
{:else}
  <CompletionHeader label={t('primes.collected', { label: data.tab.label })} {...totals} />
  <TrackerToolbar bind:query bind:filter placeholder={t('primes.search')} />
  <TrackerGrid items={visible} emptyText={t('common.noMatch')} columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
    {#snippet item(prime)}<PrimeItemCard item={prime} />{/snippet}
  </TrackerGrid>
{/if}
