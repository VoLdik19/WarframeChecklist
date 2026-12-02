<script lang="ts">
  import ModGroupSection from '#lib/components/mods/ModGroupSection.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { modsCompletion } from '#lib/domain/summary.ts';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry } from '#lib/types/items.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  const owns = (mod: ModEntry) => progress.has('mod', mod.id);
  const overall = $derived(modsCompletion(data.groups));
</script>

<PageHeader title="Speciální mody" description="Mody, které nepadají běžně – podle seznamů na Warframe wiki. Zaškrtni, co už máš." />
<CompletionHeader label="Vlastněné speciální mody" done={overall.done} total={overall.total} />

<nav aria-label="Skupiny modů" class="mb-4 flex flex-wrap gap-2 text-xs">
  {#each data.groups as group (group.id)}
    <a href="#{group.id}" class="rounded-full bg-void-800 px-3 py-1 text-slate-300 hover:text-gold-300">{group.label}</a>
  {/each}
</nav>

<TrackerToolbar bind:query bind:filter placeholder="Hledat mod…" />
{#each data.groups as group (group.id)}
  <ModGroupSection {group} visible={filterTracked(group.mods, query, filter, owns)} searching={query.trim() !== ''} />
{/each}
