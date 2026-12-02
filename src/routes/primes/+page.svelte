<script lang="ts">
  import { resolve } from '$app/paths';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { partTotals } from '#lib/domain/primes.ts';
  import { primeTabCompletion } from '#lib/domain/summary.ts';
  import { completion } from '#lib/utils/progress.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
  {#each data.tabs as tab (tab.id)}
    {@const sets = primeTabCompletion(tab)}
    {@const parts = partTotals(tab.items)}
    <div>
      <StatTile label="{tab.label} – kompletní sety" {...sets} href={resolve('/primes/[category]', { category: tab.id })} />
      <p class="mt-1 px-1 text-xs text-slate-500">Součástky: {parts.done}/{parts.total} ({completion(parts.done, parts.total).percent}%)</p>
    </div>
  {/each}
</div>
