<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import HelminthAbilityTile from '#lib/components/helminth/HelminthAbilityTile.svelte';
  import HelminthRow from '#lib/components/helminth/HelminthRow.svelte';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { HELMINTH_OWN_ABILITIES } from '#lib/config/helminth.ts';
  import { grantedAbilities, hasOwnAbility, helminthAbilityTotals, isSubsumed } from '#lib/domain/helminth.ts';
  import type { HelminthFrame } from '#lib/types/items.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  /** Helminth's own abilities first, then one tile per subsumable warframe. */
  type Entry = { id: string; name: string; own: string; frame?: never } | { id: string; name: string; frame: HelminthFrame; own?: never };
  const entries = $derived<Entry[]>([
    ...HELMINTH_OWN_ABILITIES.map((own) => ({ id: `own:${own}`, name: `Helminth ${own}`, own })),
    ...data.frames.map((frame) => ({ id: frame.id, name: frame.name, frame }))
  ]);
  const isDone = (e: Entry) => (e.own ? hasOwnAbility(e.own) : isSubsumed(e.frame!));
  // Search matches the warframe (or "Helminth") and the ability it gives.
  const searchText = (e: Entry) => (e.own ? e.name : [e.name, ...grantedAbilities(e.frame!).map((a) => a.name)].join(' '));

  const visible = $derived(filterTracked(entries, query, filter, isDone, searchText));
  const abilities = $derived(helminthAbilityTotals(data.frames));
  const subsumed = $derived(data.frames.filter(isSubsumed).length);
</script>

<PageHeader title="Helminth" description={t('helminth.description')} />
<div class="mb-4">
  <CompletionHeader label={t('helminth.availableAbilities')} {...abilities} />
  <p class="-mt-2 px-1 text-xs text-slate-500">{t('helminth.subsumedCount', { done: subsumed, total: data.frames.length })}</p>
</div>
<TrackerToolbar bind:query bind:filter placeholder={t('helminth.search')} />
<TrackerGrid items={visible} columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  {#snippet item(entry)}
    {#if entry.own}<HelminthAbilityTile ability={entry.own} />{:else}<HelminthRow frame={entry.frame!} />{/if}
  {/snippet}
</TrackerGrid>
