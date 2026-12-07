<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import {
    isPrimeComplete,
    partTotals,
    passesCraftFilter,
    primeSearchText,
    sortPrimes,
    surplus,
    type CraftFilter,
    type PrimeSort
  } from '#lib/domain/primes.ts';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { formatNumber } from '#lib/i18n/index.svelte.ts';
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

  let craft = $state<CraftFilter>('all');
  const craftOptions = $derived<{ value: CraftFilter; label: string }[]>([
    { value: 'all', label: t('craft.all') },
    { value: 'crafted', label: t('craft.crafted') },
    { value: 'notCrafted', label: t('craft.notCrafted') },
    { value: 'ducats', label: t('craft.ducats') }
  ]);

  const visible = $derived(
    sortPrimes(
      filterTracked(items, query, filter, isPrimeComplete, primeSearchText).filter((item) => passesCraftFilter(item, craft)),
      sort
    )
  );
  /** Ducat calculator: extra parts of crafted items in this list. */
  const extra = $derived(surplus(items));
  const totals = $derived(partTotals(items));
</script>

<!-- Search + filter + card grid shared by the per-category tabs and the "Everything" tab. -->
<CompletionHeader {label} {...totals} />
<p class="-mt-2 mb-4 flex items-center gap-2 px-1 text-xs" title={t('primes.surplusHint')}>
  <span class="font-medium {extra.ducats > 0 ? 'text-gold-300' : 'text-slate-500'}">
    {t('primes.surplus', { parts: extra.parts, ducats: formatNumber(extra.ducats) })}
  </span>
</p>
<TrackerToolbar bind:query bind:filter bind:sort {sortOptions} placeholder={t('primes.search')}>
  {#snippet controls()}
    <SegmentedControl options={craftOptions} bind:value={craft} label={t('primes.craftFilter')} />
  {/snippet}
</TrackerToolbar>
<TrackerGrid items={visible} emptyText={t('common.noMatch')} columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
  {#snippet item(prime)}<PrimeItemCard item={prime} />{/snippet}
</TrackerGrid>
