<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import { isPrimeComplete, partTotals, primeSearchText, sortPrimes, type PrimeSort } from '#lib/domain/primes.ts';
  import type { PrimeItem } from '#lib/types/items.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import PrimeItemCard from './PrimeItemCard.svelte';

  interface Props {
    items: PrimeItem[];
    /** Heading of the completion bar, e.g. "Warframes: collected parts". */
    label: string;
  }

  let { items, label }: Props = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');
  let sort = $state<PrimeSort>('default');
  const sortOptions = $derived([
    { value: 'default', label: t('sort.default') },
    { value: 'name', label: t('sort.name') },
    { value: 'fewest', label: t('sort.fewestMissing') }
  ]);

  const visible = $derived(sortPrimes(filterTracked(items, query, filter, isPrimeComplete, primeSearchText), sort));
  const totals = $derived(partTotals(items));
</script>

<!-- Search + filter + card grid shared by the per-category tabs and the "Everything" tab. -->
<CompletionHeader {label} {...totals} />
<TrackerToolbar bind:query bind:filter bind:sort {sortOptions} placeholder={t('primes.search')} />
<TrackerGrid items={visible} emptyText={t('common.noMatch')} columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
  {#snippet item(prime)}<PrimeItemCard item={prime} />{/snippet}
</TrackerGrid>
