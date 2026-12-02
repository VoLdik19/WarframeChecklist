<script lang="ts">
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry, ModGroup } from '#lib/types/items.ts';
  import { completion } from '#lib/utils/progress.ts';
  import ModTile from './ModTile.svelte';

  interface Props {
    group: ModGroup;
    /** Mods of the group left after search/filter. */
    visible: ModEntry[];
  }

  let { group, visible }: Props = $props();

  const countOwned = (mods: ModEntry[]) => progress.countOf('mod', mods.map((m) => m.id));
  const stats = $derived(completion(countOwned(group.mods), group.mods.length));

  /** Sections with their visible mods; sections emptied by the filter are hidden. */
  const sections = $derived(
    group.sections
      .map((section) => ({
        ...section,
        all: group.mods.filter((m) => m.section === section.id),
        visible: visible.filter((m) => m.section === section.id)
      }))
      .filter((s) => s.visible.length > 0)
  );
</script>

<!-- scroll-mt keeps the heading below the sticky header when jumping via the group links. -->
<section class="mb-10 scroll-mt-24" id={group.id}>
  <header class="mb-4 flex flex-col gap-2 border-b border-void-700 pb-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h2 class="text-lg font-semibold text-slate-100">{group.label}</h2>
      <p class="text-xs text-slate-400">{group.description}</p>
    </div>
    <div class="w-full sm:w-56">
      <ProgressBar percent={stats.percent} label="{stats.done}/{stats.total} vlastním" />
    </div>
  </header>

  {#if group.sections.length === 0}
    <TrackerGrid items={visible} emptyText="Žádné mody neodpovídají filtru.">
      {#snippet item(mod)}<ModTile {mod} />{/snippet}
    </TrackerGrid>
  {:else if sections.length === 0}
    <p class="rounded-lg border border-dashed border-void-700 p-6 text-center text-sm text-slate-500">Žádné mody neodpovídají filtru.</p>
  {:else}
    <div class="space-y-5">
      {#each sections as section (section.id)}
        <div>
          <h3 class="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-gold-300">
            {section.label}
            <span class="font-mono text-xs font-normal text-slate-500">{countOwned(section.all)}/{section.all.length}</span>
            {#if section.hint}<span class="text-xs font-normal text-slate-500">· {section.hint}</span>{/if}
          </h3>
          <TrackerGrid items={section.visible}>
            {#snippet item(mod)}<ModTile {mod} />{/snippet}
          </TrackerGrid>
        </div>
      {/each}
    </div>
  {/if}
</section>
