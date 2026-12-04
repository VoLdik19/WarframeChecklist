<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import AbilityChips from '#lib/components/helminth/AbilityChips.svelte';
  import LandingCraftCard from '#lib/components/landing-crafts/LandingCraftCard.svelte';
  import CompletionHeader from '#lib/components/tracker/CompletionHeader.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import TrackerToolbar from '#lib/components/tracker/TrackerToolbar.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { craftSearchText, isCraftComplete } from '#lib/domain/landing-crafts.ts';
  import type { CompletionFilter } from '#lib/types/ui.ts';
  import { filterTracked } from '#lib/utils/search.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let query = $state('');
  let filter = $state<CompletionFilter>('all');

  const visible = $derived(filterTracked(data.crafts, query, filter, isCraftComplete, craftSearchText));
  const built = $derived(data.crafts.filter(isCraftComplete));
  // Any unlocked Air Support can be used from any craft, so list what the finished crafts give you.
  const abilities = $derived(
    built.filter((c) => c.ability).map((c) => ({ key: c.id, ability: c.ability!.name, frame: c.name }))
  );
</script>

<PageHeader title="Landing Craft" description={t('landing.description')} />
<CompletionHeader label={t('landing.completed')} done={built.length} total={data.crafts.length} />
<AbilityChips {abilities} title={t('landing.unlockedAbilities')} />
<TrackerToolbar bind:query bind:filter placeholder={t('landing.search')} />
<TrackerGrid items={visible} emptyText={t('common.noMatch')} columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
  {#snippet item(craft)}<LandingCraftCard {craft} />{/snippet}
</TrackerGrid>
