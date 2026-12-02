<script lang="ts">
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import Collapsible from '#lib/components/ui/Collapsible.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry, ModSection } from '#lib/types/items.ts';
  import { MOD_GRID_COLUMNS } from './grid.ts';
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
    searching: boolean;
  }

  let { groupId, section, all, visible, collapsible, searching }: Props = $props();
  const owned = $derived(progress.countOf('mod', all.map((m) => m.id)));
</script>

{#snippet heading()}
  <h3 class="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-gold-300">
    {section.label}
    <span class="font-mono text-xs font-normal text-slate-500">{owned}/{all.length}</span>
    {#if section.hint}<span class="text-xs font-normal text-slate-500">· {section.hint}</span>{/if}
  </h3>
{/snippet}

{#snippet grid()}
  <TrackerGrid items={visible} columns={MOD_GRID_COLUMNS} dense>
    {#snippet item(mod)}<ModTile {mod} />{/snippet}
  </TrackerGrid>
{/snippet}

<div>
  {#if collapsible}
    <Collapsible id="mods:{groupId}:{section.id}" forceOpen={searching} class="mb-2" header={heading}>
      {@render grid()}
    </Collapsible>
  {:else}
    <div class="mb-2">{@render heading()}</div>
    {@render grid()}
  {/if}
</div>
