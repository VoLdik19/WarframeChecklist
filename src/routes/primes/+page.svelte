<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { partTotals } from '#lib/domain/primes.ts';
  import { primeTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import { completion } from '#lib/utils/progress.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const allSets = $derived(sumCompletion(data.tabs.map(primeTabCompletion)));
  const allParts = $derived(partTotals(data.tabs.flatMap((tab) => tab.items)));
</script>

{#snippet partsLine(parts: { done: number; total: number })}
  <p class="mt-1 px-1 text-xs text-slate-500">{t('primes.parts', { done: parts.done, total: parts.total, percent: completion(parts.done, parts.total).percent })}</p>
{/snippet}

<!-- Whole collection first, then one tile per category. -->
<div class="mb-3">
  <StatTile label={t('primes.completeSets', { label: t('common.everythingTab') })} {...allSets} href={resolve('/primes/all')} />
  {@render partsLine(allParts)}
</div>
<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
  {#each data.tabs as tab (tab.id)}
    <div>
      <StatTile label={t('primes.completeSets', { label: tab.label })} {...primeTabCompletion(tab)} href={resolve('/primes/[category]', { category: tab.id })} />
      {@render partsLine(partTotals(tab.items))}
    </div>
  {/each}
</div>
