<script lang="ts">
  import { resolve } from '$app/paths';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { masteryTabCompletion } from '#lib/domain/summary.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
  {#each data.tabs as tab (tab.id)}
    <StatTile label={tab.label} {...masteryTabCompletion(tab)} href={resolve('/mastery/[category]', { category: tab.id })} />
  {/each}
</div>
