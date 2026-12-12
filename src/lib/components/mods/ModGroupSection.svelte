<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import Collapsible from '#lib/components/ui/Collapsible.svelte';
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import { untrack } from 'svelte';
  import { collapsed } from '#lib/stores/collapsed.svelte.ts';
  import { focus } from '#lib/stores/focus.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry, ModGroup } from '#lib/types/items.ts';
  import { completion } from '#lib/utils/progress.ts';
  import ModSectionBlock from './ModSectionBlock.svelte';
  import { MOD_GRID_COLUMNS, sectionColumns } from './grid.ts';
  import ModTile from './ModTile.svelte';

  interface Props {
    group: ModGroup;
    /** Mods of the group left after search/filter. */
    visible: ModEntry[];
    /** A search is active – show everything regardless of collapsed state. */
    searching?: boolean;
  }

  let { group, visible, searching = false }: Props = $props();

  // Opened from a link to this group (overview "closest to done"): unfold it if it was collapsed.
  $effect(() => {
    if (location.hash !== `#${group.id}`) return;
    untrack(() => {
      if (collapsed.isCollapsed(`mods:${group.id}`)) collapsed.toggle(`mods:${group.id}`);
    });
  });

  // Opened from a link to one of its mods (Baro's card): unfold the group and the mod's section.
  $effect(() => {
    const ids = group.mods.map((m) => m.id);
    if (!focus.wants(group.id, ids)) return;
    const section = group.mods.find((m) => m.id === focus.id)?.section;
    untrack(() => {
      for (const id of [`mods:${group.id}`, ...(section ? [`mods:${group.id}:${section}`] : [])])
        if (collapsed.isCollapsed(id)) collapsed.toggle(id);
    });
  });

  const stats = $derived(completion(progress.countOf('mod', group.mods.map((m) => m.id)), group.mods.length));

  const stacked = $derived(group.sectionLayout === 'stacked');

  /** Sections with their mods; sections emptied by the filter are hidden. */
  const sections = $derived(
    group.sections
      .map((section) => ({
        section,
        all: group.mods.filter((m) => m.section === section.id),
        visible: visible.filter((m) => m.section === section.id)
      }))
      .filter((s) => s.visible.length > 0)
  );
</script>

<!-- scroll-mt keeps the heading below the sticky header when jumping via the group links. -->
<section class="mb-8 scroll-mt-24" id={group.id}>
  <Collapsible id="mods:{group.id}" forceOpen={searching} size="lg" class="mb-3 border-b border-void-700 pb-3">
    {#snippet header()}
      <h2 class="text-lg font-semibold text-slate-100">{tr(group.label)}</h2>
      <p class="text-xs text-slate-400">{tr(group.description)}</p>
    {/snippet}
    {#snippet aside()}
      <div class="w-full sm:w-56">
        <ProgressBar percent={stats.percent} label={t('common.owned', { done: stats.done, total: stats.total })} />
      </div>
    {/snippet}

    {#if group.sections.length === 0}
      <TrackerGrid items={visible} emptyText={t('mods.noMatch')} columns={MOD_GRID_COLUMNS} dense>
        {#snippet item(mod)}<ModTile {mod} />{/snippet}
      </TrackerGrid>
    {:else if sections.length === 0}
      <p class="rounded-lg border border-dashed border-void-700 p-6 text-center text-sm text-slate-500">
        {t('mods.noMatch')}
      </p>
    {:else}
      <!-- columns: each sub-group is one column; stacked: sub-groups one under another. -->
      <div class={stacked ? 'space-y-3' : `grid items-start gap-3 ${sectionColumns(sections.length)}`}>
        {#each sections as entry (entry.section.id)}
          <ModSectionBlock
            groupId={group.id}
            section={entry.section}
            all={entry.all}
            visible={entry.visible}
            collapsible={group.collapsibleSections}
            {stacked}
            {searching}
          />
        {/each}
      </div>
    {/if}
  </Collapsible>
</section>
