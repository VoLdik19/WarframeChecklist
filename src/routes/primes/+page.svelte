<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import StatPanel from '#lib/components/ui/StatPanel.svelte';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { partTotals } from '#lib/domain/primes.ts';
  import { primeTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import { completion } from '#lib/utils/progress.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const allSets = $derived(sumCompletion(data.tabs.map(primeTabCompletion)));
  const allParts = $derived(partTotals(data.tabs.flatMap((tab) => tab.items)));
  const partsNote = (parts: { done: number; total: number }) =>
    t('primes.parts', { done: parts.done, total: parts.total, percent: completion(parts.done, parts.total).percent });
</script>

<!-- Whole collection first (full row), then one cell per category; the footer line counts parts. -->
<StatPanel columns="sm:grid-cols-2 lg:grid-cols-3">
  <StatTile
    label={t('primes.completeSets', { label: t('common.everythingTab') })}
    {...allSets}
    note={partsNote(allParts)}
    href={resolve('/primes/all')}
    class="col-span-full"
  />
  {#each data.tabs as tab (tab.id)}
    <StatTile
      label={t('primes.completeSets', { label: tab.label })}
      {...primeTabCompletion(tab)}
      note={partsNote(partTotals(tab.items))}
      href={resolve('/primes/[category]', { category: tab.id })}
    />
  {/each}
</StatPanel>
