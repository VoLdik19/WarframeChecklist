<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import { RARITIES, RARITY_COLOR } from '#lib/components/mods/rarity.ts';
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
  const complete = (group: (typeof data.groups)[number]) => group.mods.every(owns);
  /**
   * Groups you have completely collected move to the end of the list (nav links too), keeping their order;
   * with the "Missing" filter they disappear altogether.
   */
  const shownGroups = $derived(
    filter === 'missing'
      ? data.groups.filter((g) => !complete(g))
      : [...data.groups.filter((g) => !complete(g)), ...data.groups.filter(complete)]
  );
</script>

<PageHeader title={t('mods.title')} description={t('mods.description')} />
<CompletionHeader label={t('mods.owned')} done={overall.done} total={overall.total} />

<nav aria-label={t('mods.groupsLabel')} class="mb-4 flex flex-wrap gap-2 text-xs">
  {#each shownGroups as group (group.id)}
    <a href="#{group.id}" class="rounded-full bg-void-800 px-3 py-1 text-slate-300 hover:text-gold-300">{tr(group.label)}</a>
  {/each}
</nav>

<!-- Legend: tiles show the rarity only as the colour of the mod name. -->
<p class="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs" aria-label={t('mods.rarityLegend')}>
  <span class="text-slate-500">{t('mods.rarityLegend')}:</span>
  {#each RARITIES as rarity (rarity)}<span class="font-semibold {RARITY_COLOR[rarity]}">{rarity}</span>{/each}
</p>

<TrackerToolbar bind:query bind:filter placeholder={t('mods.search')} />
{#each shownGroups as group (group.id)}
  <ModGroupSection {group} visible={filterTracked(group.mods, query, filter, owns)} searching={query.trim() !== ''} />
{/each}
