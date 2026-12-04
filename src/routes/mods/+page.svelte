<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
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
  /** With the "Missing" filter, groups you have completely collected disappear (heading and nav link too). */
  const shownGroups = $derived(filter === 'missing' ? data.groups.filter((g) => !g.mods.every(owns)) : data.groups);
</script>

<PageHeader title={t('mods.title')} description={t('mods.description')} />
<CompletionHeader label={t('mods.owned')} done={overall.done} total={overall.total} />

<nav aria-label={t('mods.groupsLabel')} class="mb-4 flex flex-wrap gap-2 text-xs">
  {#each shownGroups as group (group.id)}
    <a href="#{group.id}" class="rounded-full bg-void-800 px-3 py-1 text-slate-300 hover:text-gold-300">{tr(group.label)}</a>
  {/each}
</nav>

<TrackerToolbar bind:query bind:filter placeholder={t('mods.search')} />
{#each shownGroups as group (group.id)}
  <ModGroupSection {group} visible={filterTracked(group.mods, query, filter, owns)} searching={query.trim() !== ''} />
{/each}
