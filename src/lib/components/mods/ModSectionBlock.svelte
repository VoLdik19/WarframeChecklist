<script lang="ts">
  import { tr } from '#lib/i18n/index.svelte.ts';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import Collapsible from '#lib/components/ui/Collapsible.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry, ModSection } from '#lib/types/items.ts';
  import { BARO_GRID_COLUMNS, MOD_GRID_COLUMNS, SECTION_LIST_COLUMNS } from './grid.ts';
  import ModTile from './ModTile.svelte';

  interface Props {
    groupId: string;
    section: ModSection;
    /** All mods of the section (for the owned counter). */
    all: ModEntry[];
    /** Mods left after search/filter. */
    visible: ModEntry[];
    /** Whether this section can be collapsed on its own (Nightmare groups A/B/C). */
    collapsible: boolean;
    /** Stacked layout: the section spans the full width and its mods use the multi-column grid. */
    stacked?: boolean;
    searching: boolean;
  }

  let { groupId, section, all, visible, collapsible, stacked = false, searching }: Props = $props();
  const owned = $derived(progress.countOf('mod', all.map((m) => m.id)));
</script>

{#snippet heading()}
  <div>
    <h3 class="flex items-baseline gap-2 text-sm font-semibold text-gold-300">
      {tr(section.label)}
      <span class="font-mono text-xs font-normal text-slate-500">{owned}/{all.length}</span>
    </h3>
    {#if section.hint}<p class="text-[11px] leading-snug text-slate-500">{tr(section.hint)}</p>{/if}
  </div>
{/snippet}

{#snippet grid()}
  <TrackerGrid items={visible} columns={stacked ? (all.some((m) => m.baro) ? BARO_GRID_COLUMNS : MOD_GRID_COLUMNS) : SECTION_LIST_COLUMNS} dense>
    {#snippet item(mod)}<ModTile {mod} />{/snippet}
  </TrackerGrid>
{/snippet}

<div class="rounded-xl border border-void-700/60 bg-void-900/40 p-2.5">
  {#if collapsible}
    <Collapsible id="mods:{groupId}:{section.id}" forceOpen={searching} class="mb-2" header={heading}>
      {@render grid()}
    </Collapsible>
  {:else}
    <div class="mb-2">{@render heading()}</div>
    {@render grid()}
  {/if}
</div>
