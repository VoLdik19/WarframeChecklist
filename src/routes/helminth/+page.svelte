<script lang="ts">
  import AbilityChips from '#lib/components/helminth/AbilityChips.svelte';
  import HelminthRow from '#lib/components/helminth/HelminthRow.svelte';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { grantedAbilities, isSubsumed } from '#lib/domain/helminth.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked, matchesQuery } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  // Search matches the frame name or any ability it grants.
  const visible = $derived(
    filterTracked(data.frames, '', filter, isSubsumed).filter(
      (f) => matchesQuery(f.name, query) || grantedAbilities(f).some((a) => matchesQuery(a.name, query))
    )
  );
  const subsumed = $derived(data.frames.filter(isSubsumed));
  const abilities = $derived(
    subsumed
      .flatMap((f) => {
        const granted = grantedAbilities(f);
        return granted.length > 0
          ? granted.map((a) => ({ key: `${f.id}:${a.name}`, ability: a.name, frame: a.source ?? f.name }))
          : [{ key: f.id, ability: '?', frame: f.name }];
      })
      .sort((a, b) => a.ability.localeCompare(b.ability))
  );
</script>

<PageHeader title="Helminth" description="Warframy, které jsi subsumnul Helminthovi, a schopnosti, které tím získáváš." />
<CompletionHeader label="Subsumnuté warframy" done={subsumed.length} total={data.frames.length} />
<AbilityChips {abilities} />
<TrackerToolbar bind:query bind:filter placeholder="Hledat warframe nebo schopnost…" />
<TrackerGrid items={visible} columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
  {#snippet item(frame)}<HelminthRow {frame} />{/snippet}
</TrackerGrid>
