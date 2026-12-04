<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { masteryTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const all = $derived(sumCompletion(data.tabs.map(masteryTabCompletion)));
</script>

<!-- Whole Codex first, then one tile per category. -->
<div class="mb-3">
  <StatTile label={t('common.everythingTab')} {...all} href={resolve('/mastery/all')} />
</div>
<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
  {#each data.tabs as tab (tab.id)}
    <StatTile label={tab.label} {...masteryTabCompletion(tab)} href={resolve('/mastery/[category]', { category: tab.id })} />
  {/each}
</div>
