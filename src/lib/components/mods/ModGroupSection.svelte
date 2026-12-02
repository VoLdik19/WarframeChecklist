<script lang="ts">
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import TrackerGrid from '#lib/components/tracker/TrackerGrid.svelte';
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry, ModGroup } from '#lib/types/items.ts';
  import { completion } from '#lib/utils/progress.ts';

  interface Props {
    group: ModGroup;
    /** Mods of the group left after search/filter. */
    visible: ModEntry[];
  }

  let { group, visible }: Props = $props();
  const stats = $derived(completion(progress.countOf('mod', group.mods.map((m) => m.id)), group.mods.length));
  const rarityColor: Record<string, string> = {
    Common: 'text-amber-600',
    Uncommon: 'text-slate-300',
    Rare: 'text-gold-300',
    Legendary: 'text-violet-300'
  };
</script>

<section class="mb-8" id={group.id}>
  <header class="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h2 class="text-lg font-semibold text-slate-100">{group.label}</h2>
      <p class="text-xs text-slate-400">{group.description}</p>
    </div>
    <div class="w-full sm:w-56">
      <ProgressBar percent={stats.percent} label="{stats.done}/{stats.total} vlastním" />
    </div>
  </header>
  <TrackerGrid items={visible} emptyText="Žádné mody neodpovídají filtru.">
    {#snippet item(mod)}
      <TrackableTile name={mod.name} image={mod.image} checked={progress.has('mod', mod.id)} onToggle={() => progress.toggle('mod', mod.id)}>
        {#snippet subtitle()}
          <span class="block text-xs {rarityColor[mod.rarity] ?? 'text-slate-400'}">{mod.rarity} · {mod.type}</span>
        {/snippet}
      </TrackableTile>
    {/snippet}
  </TrackerGrid>
</section>
