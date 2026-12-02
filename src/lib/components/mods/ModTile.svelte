<script lang="ts">
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry } from '#lib/types/items.ts';

  interface Props {
    mod: ModEntry;
  }

  let { mod }: Props = $props();

  const RARITY_COLOR: Record<string, string> = {
    Common: 'text-amber-600',
    Uncommon: 'text-slate-300',
    Rare: 'text-gold-300',
    Legendary: 'text-violet-300'
  };
</script>

<TrackableTile name={mod.name} image={mod.image} checked={progress.has('mod', mod.id)} onToggle={() => progress.toggle('mod', mod.id)}>
  {#snippet subtitle()}
    <span class="block text-xs {RARITY_COLOR[mod.rarity] ?? 'text-slate-400'}">{mod.rarity} · {mod.type}</span>
  {/snippet}
</TrackableTile>
